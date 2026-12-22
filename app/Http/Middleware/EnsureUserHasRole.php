<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureUserHasRole
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     * @param  string  ...$roles
     */
    public function handle(Request $request, Closure $next, ...$roles): Response
    {
        $user = $request->user();

        if (!$user) {
            return response()->json([
                'message' => 'Unauthenticated.'
            ], 401);
        }

        // If 'admin' is in allowed roles and user is admin, allow
        if (in_array('admin', $roles) && $user->role === 'admin') {
            return $next($request);
        }

        // Check if user's direct role is in allowed roles
        if (in_array($user->role, $roles)) {
            return $next($request);
        }

        // If 'donor' is allowed and user is a recipient willing to donate
        if (in_array('donor', $roles) && $user->role === 'recipient' && $user->willing_to_donate) {
            return $next($request);
        }

        return response()->json([
            'message' => 'Forbidden. You do not have permission to access this resource.'
        ], 403);
    }
}
