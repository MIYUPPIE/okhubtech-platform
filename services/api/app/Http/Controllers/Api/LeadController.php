<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api;

use App\Content\ContentRepository;
use App\Leads\KitPricing;
use App\Leads\LeadContract;
use App\Mail\LeadReceived;
use App\Models\Lead;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator as LaravelValidator;
use Throwable;

/**
 * POST /api/v1/leads: an order or enquiry from the site.
 *
 * Fields per kind come from the lead contract (contracts/leads/), so the
 * site and the API cannot disagree on them. A kit order is priced here from
 * the published catalogue; whatever price the browser sent is dropped.
 * The visitor gets a reference (OKH-261223-K4F9) to quote on WhatsApp.
 */
final class LeadController
{
    public function __construct(
        private readonly LeadContract $contract,
        private readonly KitPricing $pricing,
        private readonly ContentRepository $content,
    ) {}

    public function store(Request $request): JsonResponse
    {
        // Settle the kind first: every other rule depends on it.
        $kind = Validator::make($request->only('kind'), [
            'kind' => ['required', 'string', Rule::in($this->contract->kinds())],
        ])->validate()['kind'];

        // Honeypot: hidden from people, filled in by bots. Answer like a real
        // lead so the trap stays hidden, but store and send nothing.
        if (filled($request->input('website'))) {
            Log::info('lead.honeypot', ['kind' => $kind, 'ip' => $request->ip()]);

            return response()->json(['ref' => Lead::newRef(), 'kind' => $kind], 201);
        }

        $validator = Validator::make(
            $request->all(),
            $this->contract->rules($kind),
            $this->contract->messages(),
            $this->contract->attributes($kind),
        );
        if ($kind === 'kit_order') {
            $validator->after(function (LaravelValidator $v): void {
                if ($v->errors()->isNotEmpty()) {
                    return;
                }
                foreach ($this->pricing->problems($v->getData()['details']['items']) as $field => $problem) {
                    $v->errors()->add($field, $problem);
                }
            });
        }
        if ($kind === 'project_enquiry') {
            // Projects are added in the admin, so the schema can only check the
            // slug's shape; the project itself must be published right now.
            $validator->after(function (LaravelValidator $v): void {
                if ($v->errors()->isNotEmpty()) {
                    return;
                }
                $slug = $v->getData()['details']['project'];
                $published = array_column($this->content->publicPayload('portfolio')['items'] ?? [], 'slug');
                if (! in_array($slug, $published, true)) {
                    $v->errors()->add('details.project', 'That project is not on the portfolio.');
                }
            });
        }
        $data = $this->contract->pick($kind, $validator->validate());
        unset($data['website']);

        if ($kind === 'kit_order') {
            $data['details'] = [...$data['details'], ...$this->pricing->price($data['details']['items'])];
        }

        $lead = Lead::query()->create([...$data, 'status' => 'new']);
        Log::info('lead.stored', ['ref' => $lead->ref, 'kind' => $lead->kind, 'source_page' => $lead->source_page]);
        $this->notifyTeam($lead);

        return response()->json(['ref' => $lead->ref, 'kind' => $lead->kind], 201);
    }

    /** The lead is already saved; a mail failure must not lose it or fail the request. */
    private function notifyTeam(Lead $lead): void
    {
        $to = config('okhub.leads_email');
        if (blank($to)) {
            return;
        }
        try {
            Mail::to($to)->send(new LeadReceived($lead));
            Log::info('lead.notified', ['ref' => $lead->ref]);
        } catch (Throwable $e) {
            Log::error('lead.notify_failed', ['ref' => $lead->ref, 'error' => $e->getMessage()]);
        }
    }
}
