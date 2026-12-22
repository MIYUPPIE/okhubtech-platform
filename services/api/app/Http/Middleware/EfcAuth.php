<?php

declare(strict_types=1);

namespace App\Http\Middleware;

use App\Efc\Tokens;
use App\Models\Efc\Judge;
use App\Models\Efc\Participant;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Bearer-token access for the three EFC audiences:
 *   efc.auth:admin        EFC_ADMIN_TOKEN (organisers)
 *   efc.auth:participant  token issued at registration
 *   efc.auth:judge        token issued when an organiser adds a judge
 */
final class EfcAuth
{
    public function handle(Request $request, Closure $next, string $role): Response
    {
        $token = (string) $request->bearerToken();
        if ($token === '') {
            return $this->deny();
        }

        if ($role === 'admin') {
            $configured = (string) config('efc.admin_token');
            if ($configured === '' || ! hash_equals($configured, $token)) {
                return $this->deny();
            }

            return $next($request);
        }

        $model = match ($role) {
            'participant' => Participant::class,
            'judge' => Judge::class,
            default => null,
        };
        $actor = $model ? $model::query()->where('token_hash', Tokens::hash($token))->first() : null;
        if ($actor === null) {
            return $this->deny();
        }

        $request->attributes->set("efc_{$role}", $actor);

        return $next($request);
    }

    private function deny(): Response
    {
        return response()->json(['message' => 'Unauthenticated.'], 401);
    }
}
