<?php

use App\Efc\RuleViolation;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        apiPrefix: 'api',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        // Public API endpoints use stateless JSON requests.
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        // The API speaks JSON only, including for errors.
        $exceptions->shouldRenderJsonWhen(fn (Request $request): bool => $request->is('api/*') || $request->expectsJson());

        $exceptions->render(fn (RuleViolation $e) => response()->json([
            'message' => $e->getMessage(),
            'rule' => $e->rule,
            'context' => $e->context ?: null,
        ], $e->status));
    })->create();
