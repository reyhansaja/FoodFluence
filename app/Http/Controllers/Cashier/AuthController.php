<?php

namespace App\Http\Controllers\Cashier;

use App\Http\Controllers\Controller;
use App\Models\Cashier;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class AuthController extends Controller
{
    public function show(): Response|RedirectResponse
    {
        if (session('cashier_id')) {
            return redirect()->route('cashier.scanner');
        }

        return Inertia::render('cashier/login');
    }

    public function login(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'outlet_code' => 'required|string|max:50',
            'pin' => 'required|digits:6',
        ]);

        $cashier = Cashier::where('outlet_code', $validated['outlet_code'])->first();

        if (! $cashier || ! hash_equals((string) $cashier->pin_code, (string) $validated['pin'])) {
            throw ValidationException::withMessages([
                'pin' => 'Kode gerai atau PIN salah.',
            ]);
        }

        $request->session()->regenerate();
        $request->session()->put('cashier_id', $cashier->id);

        return redirect()->route('cashier.scanner');
    }

    public function logout(Request $request): RedirectResponse
    {
        $request->session()->forget('cashier_id');
        $request->session()->regenerate();

        return redirect()->route('cashier.login');
    }
}
