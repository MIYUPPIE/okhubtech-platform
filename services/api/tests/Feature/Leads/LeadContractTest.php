<?php

namespace Tests\Feature\Leads;

use App\Leads\KitPricing;
use App\Leads\LeadContract;
use Illuminate\Validation\Rules\In;
use RuntimeException;
use Tests\TestCase;

/** The schema-to-rules translator: what it generates, and that it refuses what it does not understand. */
final class LeadContractTest extends TestCase
{
    private function contract(): LeadContract
    {
        return app(LeadContract::class);
    }

    /** @param list<mixed> $rules */
    private static function plain(array $rules): array
    {
        return array_map(fn ($r) => $r instanceof In ? (string) $r : $r, $rules);
    }

    public function test_kinds_come_from_the_contract(): void
    {
        $this->assertSame(['kit_order', 'bootcamp_application', 'school_proposal', 'cctv_quote', 'service_enquiry', 'project_enquiry'], $this->contract()->kinds());
    }

    public function test_rules_are_generated_from_the_schema(): void
    {
        $rules = $this->contract()->rules('cctv_quote');

        $this->assertSame(['required', 'string', 'min:2', 'max:120'], $rules['name']);
        $this->assertSame(['nullable', 'string', 'max:180', 'email:rfc'], $rules['email']);
        $this->assertSame(['nullable', 'string', 'min:2', 'max:5000'], $rules['message']);
        $this->assertSame(['required', 'array'], $rules['details']);
        $this->assertSame(['required', 'string', 'in:"training","purchase","installation"'], self::plain($rules['details.track']));
        $this->assertSame('required_if:details.track,purchase,installation', $rules['details.site_type'][0]);
        $this->assertSame(['nullable', 'integer', 'min:1', 'max:500'], $rules['details.people']);
        $this->assertSame(['required', 'string', 'in:"cctv_quote"'], self::plain($rules['kind']));

        $kit = $this->contract()->rules('kit_order');
        $this->assertSame(['required', 'array', 'min:1', 'max:20'], $kit['details.items']);
        $this->assertSame(['required', 'array'], $kit['details.items.*']);
        $this->assertSame(['required', 'integer', 'min:1', 'max:500'], $kit['details.items.*.qty']);

        $this->assertSame('required', $this->contract()->rules('service_enquiry')['message'][0]);
        $this->assertSame('nullable', $this->contract()->rules('school_proposal')['message'][0]);
    }

    public function test_every_kind_has_rules_and_labels(): void
    {
        foreach ($this->contract()->kinds() as $kind) {
            $rules = $this->contract()->rules($kind);
            $this->assertArrayHasKey('details', $rules, $kind);
            $this->assertNotSame($kind, $this->contract()->kindLabel($kind));
            foreach (array_keys($this->contract()->definition($kind)['properties']) as $field) {
                $this->assertArrayHasKey("details.{$field}", $rules, "{$kind}.{$field}");
            }
        }
    }

    public function test_pick_keeps_only_contract_fields_and_casts(): void
    {
        $picked = $this->contract()->pick('kit_order', [
            'name' => 'Ada', 'phone' => '080', 'status' => 'won',
            'details' => ['items' => [['slug' => 'rover-m2', 'qty' => '3', 'price' => 1]], 'total' => 9],
        ]);

        $this->assertSame(['name' => 'Ada', 'phone' => '080', 'details' => ['items' => [['slug' => 'rover-m2', 'qty' => 3]]]], $picked);
    }

    public function test_a_schema_feature_it_does_not_understand_fails_loudly(): void
    {
        $schema = json_decode((string) file_get_contents(config('okhub.leads_contract_path')), true);
        $schema['definitions']['service_enquiry']['properties']['service'] = ['type' => 'number'];
        $path = tempnam(sys_get_temp_dir(), 'lead');
        file_put_contents($path, json_encode($schema));

        try {
            $this->expectException(RuntimeException::class);
            (new LeadContract($path))->rules('service_enquiry');
        } finally {
            unlink($path);
        }
    }

    public function test_discount_tiers_match_the_site(): void
    {
        // Mirrors DISCOUNT_TIERS in lib/kits.ts; scripts/verify-leads.mjs checks the same pair from the site side.
        $this->assertSame([['min_qty' => 10, 'rate' => 0.1], ['min_qty' => 5, 'rate' => 0.05]], config('okhub.kit_discount_tiers'));
        $this->assertSame(0.0, KitPricing::discountRate(4));
        $this->assertSame(0.05, KitPricing::discountRate(5));
        $this->assertSame(0.05, KitPricing::discountRate(9));
        $this->assertSame(0.1, KitPricing::discountRate(10));
    }
}
