<?php

declare(strict_types=1);

namespace App\Models\Efc;

use App\Efc\TeamStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

final class Hub extends Model
{
    protected $table = 'efc_hubs';

    protected $guarded = ['id'];

    protected $casts = [
        'edition_id' => 'integer',
        'team_capacity' => 'integer'];

    public function teams(): HasMany
    {
        return $this->hasMany(Team::class);
    }

    public function activeTeamCount(): int
    {
        return $this->teams()->whereIn('status', [TeamStatus::Forming->value, TeamStatus::Confirmed->value])->count();
    }

    public function remainingCapacity(): int
    {
        return max(0, $this->team_capacity - $this->activeTeamCount());
    }
}
