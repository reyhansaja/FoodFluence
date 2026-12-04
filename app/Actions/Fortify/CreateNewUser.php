<?php

namespace App\Actions\Fortify;

use App\Concerns\PasswordValidationRules;
use App\Concerns\ProfileValidationRules;
use App\Models\Creator;
use App\Models\Merchant;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Laravel\Fortify\Contracts\CreatesNewUsers;

class CreateNewUser implements CreatesNewUsers
{
    use PasswordValidationRules, ProfileValidationRules;

    /**
     * Validate and create a newly registered user beserta profil sesuai peran.
     *
     * @param  array<string, string>  $input
     */
    public function create(array $input): User
    {
        $validated = Validator::make($input, [
            ...$this->profileRules(),
            'password' => $this->passwordRules(),
            'role' => 'required|in:merchant,creator',
            'brand_name' => 'required_if:role,merchant|string|max:255',
            'category' => 'required_if:role,merchant|string|max:100',
            'area' => 'required_if:role,merchant|string|max:255',
            'username_social' => 'required_if:role,creator|string|max:255',
            'base_dp_rate' => 'nullable|numeric|min:0',
            'portfolio_url' => 'nullable|url|max:255',
            'city' => 'required_if:role,creator|string|max:255',
        ])->validate();

        return DB::transaction(function () use ($validated) {
            $user = User::create([
                'name' => $validated['name'],
                'email' => $validated['email'],
                'phone' => $validated['phone'] ?? null,
                'password' => $validated['password'],
                'role' => $validated['role'],
            ]);

            if ($validated['role'] === 'merchant') {
                Merchant::create([
                    'user_id' => $user->id,
                    'brand_name' => $validated['brand_name'],
                    'category' => $validated['category'],
                    'area' => $validated['area'],
                ]);
            } else {
                Creator::create([
                    'user_id' => $user->id,
                    'username_social' => ltrim($validated['username_social'], '@'),
                    'base_dp_rate' => $validated['base_dp_rate'] ?? 0,
                    'portofolio_url' => $validated['portfolio_url'] ?? null,
                    'city' => $validated['city'],
                ]);
            }

            return $user;
        });
    }
}
