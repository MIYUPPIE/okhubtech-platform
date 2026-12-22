<?php

declare(strict_types=1);

namespace App\Models\Efc;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

final class Score extends Model
{
    protected $table = 'efc_scores';

    protected $guarded = ['id'];

    protected $casts = [
        'judge_id' => 'integer',
        'team_id' => 'integer',
        'functionality' => 'float', 'innovation' => 'float', 'technical_quality' => 'float', 'collaboration' => 'float', 'affordability' => 'float', 'scalability' => 'float', 'safety_concern' => 'boolean'];

    public function judge(): BelongsTo
    {
        return $this->belongsTo(Judge::class);
    }

    public function team(): BelongsTo
    {
        return $this->belongsTo(Team::class);
    }
}
