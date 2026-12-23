<?php

namespace App\Providers;

use App\Content\ContentRegistry;
use App\Leads\LeadContract;
use App\Models\User;
use Illuminate\Auth\Events\Login;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->singleton(ContentRegistry::class, fn (): ContentRegistry => ContentRegistry::default());
        $this->app->singleton(LeadContract::class, fn (): LeadContract => new LeadContract);
    }

    public function boot(): void
    {
        // Shown on the Team page, so a forgotten account is easy to spot.
        Event::listen(Login::class, function (Login $event): void {
            if ($event->user instanceof User) {
                $event->user->forceFill(['last_login_at' => now()])->saveQuietly();
            }
        });
    }
}
