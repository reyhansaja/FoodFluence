<?php

namespace App\Http\Controllers\Merchant;

use App\Http\Controllers\Controller;
use App\Http\Requests\Merchant\AddressRequest;
use App\Http\Requests\Merchant\BankAccountRequest;
use App\Http\Requests\Merchant\ProfileRequest;
use App\Models\MerchantActivityLog;
use App\Models\MerchantBankAccount;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SettingsController extends Controller
{
    public function edit(Request $request): Response
    {
        $merchant = $this->merchant($request);

        $cashier = $merchant->cashiers()->first();

        return Inertia::render('merchant/settings', [
            'profile' => [
                'owner_name' => $merchant->owner_name,
                'brand_name' => $merchant->brand_name,
                'email' => $merchant->email,
                'phone' => $merchant->phone,
                'category' => $merchant->category,
                'area' => $merchant->area,
                'description' => $merchant->description,
                'logo_path' => $merchant->logo_path,
            ],
            'address' => [
                'province' => $merchant->province,
                'city' => $merchant->city,
                'district' => $merchant->district,
                'address' => $merchant->address,
                'postal_code' => $merchant->postal_code,
                'latitude' => $merchant->latitude,
                'longitude' => $merchant->longitude,
            ],
            'bankAccounts' => $merchant->bankAccounts()->latest()->get()->map(fn (MerchantBankAccount $account): array => [
                'id' => $account->id,
                'bank_name' => $account->bank_name,
                'bank_code' => $account->bank_code,
                'account_holder_name' => $account->account_holder_name,
                'masked_account_number' => $account->masked_account_number,
                'is_verified' => $account->is_verified,
                'is_primary' => $account->is_primary,
            ])->all(),
            'cashier' => $cashier === null ? null : [
                'outlet_code' => $cashier->outlet_code,
                'pin_code' => $cashier->pin_code,
            ],
        ]);
    }

    public function updateProfile(ProfileRequest $request): RedirectResponse
    {
        $merchant = $this->merchant($request);
        $merchant->update($request->validated());

        MerchantActivityLog::record(
            $merchant->id,
            'profile_updated',
            'Profil bisnis diperbarui.',
            $merchant->id,
        );

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Profil bisnis diperbarui.']);

        return back();
    }

    public function updateAddress(AddressRequest $request): RedirectResponse
    {
        $merchant = $this->merchant($request);
        $merchant->update($request->validated());

        MerchantActivityLog::record(
            $merchant->id,
            'address_updated',
            'Alamat bisnis diperbarui.',
            $merchant->id,
        );

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Alamat bisnis diperbarui.']);

        return back();
    }

    public function storeBankAccount(BankAccountRequest $request): RedirectResponse
    {
        $merchant = $this->merchant($request);
        $data = $request->validated();
        unset($data['current_password']);

        if ((bool) ($data['is_primary'] ?? false)) {
            $merchant->bankAccounts()->update(['is_primary' => false]);
        }

        $account = $merchant->bankAccounts()->create([
            ...$data,
            'is_verified' => false,
        ]);

        MerchantActivityLog::record(
            $merchant->id,
            'bank_account_created',
            'Rekening bank ditambahkan: '.$account->bank_name.' '.$account->masked_account_number.'.',
            $account->id,
        );

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Rekening bank ditambahkan dan menunggu verifikasi.']);

        return back();
    }

    public function updateBankAccount(BankAccountRequest $request, MerchantBankAccount $bankAccount): RedirectResponse
    {
        $merchant = $this->merchant($request);
        abort_unless($bankAccount->merchant_id === $merchant->id, 404);

        $data = $request->validated();
        unset($data['current_password']);

        if ((bool) ($data['is_primary'] ?? false)) {
            $merchant->bankAccounts()->whereKeyNot($bankAccount->id)->update(['is_primary' => false]);
        }

        if ($bankAccount->account_number !== $data['account_number']) {
            $data['is_verified'] = false;
        }

        $bankAccount->update($data);

        MerchantActivityLog::record(
            $merchant->id,
            'bank_account_updated',
            'Rekening bank diperbarui: '.$bankAccount->bank_name.' '.$bankAccount->masked_account_number.'.',
            $bankAccount->id,
        );

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Rekening bank diperbarui.']);

        return back();
    }
}
