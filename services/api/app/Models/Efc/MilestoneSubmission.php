<?php

declare(strict_types=1);

namespace App\Models\Efc;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

final class MilestoneSubmission extends Model
{
    protected $table = 'efc_milestone_submissions';

    protected $guarded = ['id'];

    protected $casts = [
        'team_id' => 'integer',
        'submitted_by_participant_id' => 'integer',
        'submitted_at' => 'datetime', 'reviewed_at' => 'datetime'];

    public function team(): BelongsTo
    {
        return $this->belongsTo(Team::class);
    }
}
