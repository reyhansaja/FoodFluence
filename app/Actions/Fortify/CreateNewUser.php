<?php

namespace App\Actions\Fortify;

use App\Concerns\PasswordValidationRules;
use App\Concerns\ProfileValidationRules;
use App\Models\Creator;
use App\Models\Merchant;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Laravel\Fortify\Contracts\CreatesNewUsers;

class CreateNewUser implements CreatesNewUsers
{
    use PasswordValidationRules, ProfileValidationRules;

    /**
     * Validate and create a newly registered user beserta profil sesuai peran.
     *
     * @param  array<string, mixed>  $input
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
            'province' => 'nullable|string|max:255',
            'district' => 'nullable|string|max:255',
            'village' => 'nullable|string|max:255',
            'address' => 'nullable|string|max:500',
            'postal_code' => 'nullable|string|max:10',
            'latitude' => 'nullable|numeric|between:-90,90',
            'longitude' => 'nullable|numeric|between:-180,180',
            'photos' => 'nullable|array|max:3',
            'photos.*' => 'image|mimes:jpeg,jpg,png,webp|max:2048',
        ])->validate();

        $photos = is_array($input['photos'] ?? null) ? $input['photos'] : [];

        $photoPaths = [];

        foreach ($photos as $photo) {
            if ($photo instanceof UploadedFile) {
                $photoPaths[] = $photo->store('profiles/photos', 'public');
            }
        }

        $sharedProfile = [
            'province' => $validated['province'] ?? null,
            'city' => $validated['city'] ?? null,
            'district' => $validated['district'] ?? null,
            'village' => $validated['village'] ?? null,
            'address' => $validated['address'] ?? null,
            'postal_code' => $validated['postal_code'] ?? null,
            'latitude' => $validated['latitude'] ?? null,
            'longitude' => $validated['longitude'] ?? null,
            'photos' => $photoPaths !== [] ? $photoPaths : null,
        ];

        return DB::transaction(function () use ($validated, $sharedProfile) {
            $user = User::create([
                'name' => $validated['name'],
                'email' => $validated['email'],
                'phone' => $validated['phone'] ?? null,
                'password' => $validated['password'],
                'role' => $validated['role'],
                'approval_status' => 'pending',
            ]);

            if ($validated['role'] === 'merchant') {
                Merchant::create([
                    'user_id' => $user->id,
                    'brand_name' => $validated['brand_name'],
                    'category' => $validated['category'],
                    'area' => $validated['area'],
                    ...$sharedProfile,
                ]);
            } else {
                Creator::create([
                    'user_id' => $user->id,
                    'username_social' => ltrim($validated['username_social'], '@'),
                    'base_dp_rate' => $validated['base_dp_rate'] ?? 0,
                    'portofolio_url' => $validated['portfolio_url'] ?? null,
                    ...$sharedProfile,
                ]);
            }

            return $user;
        });
    }
}
