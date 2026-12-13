<?php

namespace App\Http\Middleware;

use App\Models\Cashier;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureCashier
{
    /**
     * Kasir memakai sesi sendiri (kode gerai + PIN), bukan akun user.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $cashier = Cashier::find($request->session()->get('cashier_id'));

        if (! $cashier) {
            $request->session()->forget('cashier_id');

            return $request->expectsJson()
                ? response()->json(['message' => 'Sesi kasir berakhir. Silakan login ulang.'], 401)
                : redirect()->route('cashier.login');
        }

        $request->attributes->set('cashier', $cashier);

        return $next($request);
    }
}
