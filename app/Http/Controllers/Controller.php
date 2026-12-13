<?php

namespace App\Http\Controllers;

use App\Models\Merchant;
use Illuminate\Http\Request;

abstract class Controller
{
    protected function merchant(Request $request): Merchant
    {
        $merchant = $request->user()?->merchant;

        abort_unless($merchant instanceof Merchant, 403, 'Akun ini tidak memiliki akses merchant.');

        return $merchant;
    }
}
