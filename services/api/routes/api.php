<?php

use App\Http\Controllers\Api\AdminContentController;
use App\Http\Controllers\Api\ContactController;
use App\Http\Controllers\Api\ContentController;
use App\Http\Controllers\Api\Efc\AdminEditionController;
use App\Http\Controllers\Api\Efc\AdminTeamController;
use App\Http\Controllers\Api\Efc\BuildController;
use App\Http\Controllers\Api\Efc\JudgeController;
use App\Http\Controllers\Api\Efc\ParticipantController;
use App\Http\Controllers\Api\Efc\PublicController;
use App\Http\Controllers\Api\NewsletterController;
use App\Http\Controllers\Api\PublicContentController;
use App\Http\Middleware\EfcAuth;
use App\Http\Middleware\EnsureContentAdmin;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function (): void {
    Route::get('/health', fn () => response()->json([
        'status' => 'ok',
        'service' => 'okhub-api',
    ]));
    Route::get('/content/home', [ContentController::class, 'home']);
    Route::get('/impact', [ContentController::class, 'impact']);

    // Editable site content, managed in the admin panel at /admin.
    Route::middleware('throttle:240,1')->group(function (): void {
        Route::get('/content', [PublicContentController::class, 'index']);
        Route::get('/content/{collection}', [PublicContentController::class, 'show'])
            ->where('collection', '[a-z0-9-]+');
    });

    Route::post('/contact', [ContactController::class, 'store'])
        ->middleware('throttle:10,1');
    Route::post('/newsletter', [NewsletterController::class, 'store'])
        ->middleware('throttle:5,1');

    Route::middleware(EnsureContentAdmin::class)
        ->prefix('admin/content')
        ->group(function (): void {
            Route::get('/{key}', [AdminContentController::class, 'show']);
            Route::put('/{key}', [AdminContentController::class, 'update']);
        });

    /*
    | Engineering Family Challenge. Design: docs/engineering-family-challenge.md
    */
    Route::prefix('efc')->group(function (): void {
        // Public
        Route::get('/editions/current', [PublicController::class, 'current']);
        Route::get('/editions/{edition}', [PublicController::class, 'show']);
        Route::get('/editions/{edition}/results', [PublicController::class, 'results']);
        // 30/min per IP: a school lab registers a whole class from one address.
        Route::post('/editions/{edition}/register', [PublicController::class, 'register'])
            ->middleware('throttle:30,1');
        Route::get('/certificates/{code}', [PublicController::class, 'certificate'])
            ->middleware('throttle:60,1');

        // Participants (students)
        Route::middleware([EfcAuth::class.':participant', 'throttle:120,1'])->group(function (): void {
            Route::get('/me', [ParticipantController::class, 'me']);
            Route::post('/me/charter', [ParticipantController::class, 'acceptCharter']);
            Route::put('/me/matching', [ParticipantController::class, 'matching']);
            Route::post('/teams', [ParticipantController::class, 'createTeam']);
            Route::post('/teams/join', [ParticipantController::class, 'joinTeam'])->middleware('throttle:30,1');
            Route::post('/team/leave', [ParticipantController::class, 'leaveTeam']);
            Route::get('/team', [ParticipantController::class, 'team']);
            Route::patch('/team', [ParticipantController::class, 'renameTeam']);
            Route::get('/team/contributions', [BuildController::class, 'contributions']);
            Route::post('/team/contributions', [BuildController::class, 'logContribution']);
            Route::post('/team/contributions/{contribution}/verify', [BuildController::class, 'verifyContribution'])->whereNumber('contribution');
            Route::put('/team/milestones/{key}', [BuildController::class, 'submitMilestone']);
            Route::put('/team/final', [BuildController::class, 'finalSubmission']);
        });

        // Judges
        Route::middleware([EfcAuth::class.':judge', 'throttle:120,1'])->prefix('judge')->group(function (): void {
            Route::get('/teams', [JudgeController::class, 'teams']);
            Route::put('/teams/{team}/score', [JudgeController::class, 'score']);
            Route::put('/teams/{team}/vivas', [JudgeController::class, 'viva']);
        });

        // Organisers
        Route::middleware(EfcAuth::class.':admin')->prefix('admin')->group(function (): void {
            Route::get('/editions', [AdminEditionController::class, 'index']);
            Route::post('/editions', [AdminEditionController::class, 'store']);
            Route::get('/editions/{edition}', [AdminEditionController::class, 'show']);
            Route::patch('/editions/{edition}', [AdminEditionController::class, 'update']);
            Route::post('/editions/{edition}/status', [AdminEditionController::class, 'transition']);
            Route::post('/editions/{edition}/challenges', [AdminEditionController::class, 'storeChallenge']);
            Route::patch('/editions/{edition}/challenges/{challenge}', [AdminEditionController::class, 'updateChallenge']);
            Route::post('/editions/{edition}/hubs', [AdminEditionController::class, 'storeHub']);
            Route::patch('/editions/{edition}/hubs/{hub}', [AdminEditionController::class, 'updateHub']);
            Route::get('/editions/{edition}/participants', [AdminEditionController::class, 'participants']);
            Route::get('/editions/{edition}/teams', [AdminEditionController::class, 'teams']);
            Route::post('/editions/{edition}/matching', [AdminEditionController::class, 'matching']);
            Route::get('/editions/{edition}/judges', [AdminEditionController::class, 'judges']);
            Route::post('/editions/{edition}/judges', [AdminEditionController::class, 'storeJudge']);
            Route::get('/editions/{edition}/standings', [AdminEditionController::class, 'standings']);
            Route::post('/editions/{edition}/publish', [AdminEditionController::class, 'publish']);
            Route::get('/editions/{edition}/stats', [AdminEditionController::class, 'stats']);

            Route::patch('/participants/{participant}/verification', [AdminTeamController::class, 'verifyParticipant']);
            Route::post('/participants/{participant}/token', [AdminTeamController::class, 'reissueParticipantToken']);
            Route::post('/judges/{judge}/token', [AdminTeamController::class, 'reissueJudgeToken']);
            Route::get('/teams/{team}', [AdminTeamController::class, 'show']);
            Route::post('/teams/{team}/replace-member', [AdminTeamController::class, 'replaceMember']);
            Route::put('/teams/{team}/milestones/{key}/review', [AdminTeamController::class, 'reviewMilestone']);
            Route::put('/teams/{team}/demo', [AdminTeamController::class, 'demo']);
            Route::put('/teams/{team}/safety', [AdminTeamController::class, 'safety']);
            Route::put('/teams/{team}/status', [AdminTeamController::class, 'status']);
            Route::put('/teams/{team}/incubation', [AdminTeamController::class, 'incubation']);
            Route::delete('/contributions/{contribution}', [AdminTeamController::class, 'deleteContribution']);
        });
    });
});
