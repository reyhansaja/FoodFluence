<?php

namespace App\Http\Responses;

use Laravel\Fortify\Contracts\RegisterResponse as RegisterResponseContract;

/**
 * Setelah registrasi, arahkan pengguna ke dashboard sesuai perannya.
 */
class RegisterResponse implements RegisterResponseContract
{
    public function toResponse($request)
    {
        $target = match ($request->user()?->role) {
            'creator' => route('creator.dashboard'),
            'merchant' => route('merchant.dashboard'),
            default => route('dashboard'),
        };

        return $request->wantsJson()
            ? response()->json(['redirect' => $target], 201)
            : redirect($target);
    }
}
