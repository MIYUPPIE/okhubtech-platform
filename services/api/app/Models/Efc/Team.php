<?php

declare(strict_types=1);

namespace App\Models\Efc;

use App\Efc\TeamStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

final class Team extends Model
{
    protected $table = 'efc_teams';

    protected $guarded = ['id'];

    protected $casts = [
        'edition_id' => 'integer',
        'challenge_id' => 'integer',
        'hub_id' => 'integer',
        'contact_participant_id' => 'integer',
        'status' => TeamStatus::class,
        'final_submitted_at' => 'datetime',
        'working_demo' => 'boolean',
        'safety_cleared' => 'boolean',
        'incubation_selected' => 'boolean',
        'bom_cost_ngn' => 'integer',
        'local_content_percent' => 'integer',
    ];

    public function edition(): BelongsTo
    {
        return $this->belongsTo(Edition::class);
    }

    public function challenge(): BelongsTo
    {
        return $this->belongsTo(Challenge::class);
    }

    public function hub(): BelongsTo
    {
        return $this->belongsTo(Hub::class);
    }

    public function members(): HasMany
    {
        return $this->hasMany(Participant::class)->orderBy('id');
    }

    public function contributions(): HasMany
    {
        return $this->hasMany(Contribution::class)->orderBy('id');
    }

    public function milestoneSubmissions(): HasMany
    {
        return $this->hasMany(MilestoneSubmission::class);
    }

    public function scores(): HasMany
    {
        return $this->hasMany(Score::class);
    }

    public function vivas(): HasMany
    {
        return $this->hasMany(Viva::class);
    }

    public function milestonesComplete(): bool
    {
        $required = $this->edition->milestoneKeys();
        $accepted = $this->milestoneSubmissions()
            ->where('review_status', 'accepted')
            ->pluck('milestone_key')
            ->all();

        return array_diff($required, $accepted) === [];
    }
}
