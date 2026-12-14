<?php

namespace App\Http\Responses;

use Laravel\Fortify\Contracts\LoginResponse as LoginResponseContract;

/**
 * Setelah login, arahkan pengguna ke dashboard sesuai perannya.
 */
class LoginResponse implements LoginResponseContract
{
    public function toResponse($request)
    {
        if ($request->wantsJson()) {
            return response()->json(['two_factor' => false]);
        }

        return redirect()->intended($this->homeFor($request->user()?->role));
    }

    private function homeFor(?string $role): string
    {
        return match ($role) {
            'admin' => route('admin.dashboard'),
            'creator' => route('creator.dashboard'),
            'merchant' => route('merchant.dashboard'),
            default => route('dashboard'),
        };
    }
}
