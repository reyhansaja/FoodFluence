<?php

namespace App\Http\Requests\Merchant;

use Illuminate\Foundation\Http\FormRequest;

class RefundRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->merchant !== null;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'campaign_id' => ['required', 'integer', 'exists:campaigns,id'],
            'bank_account_id' => ['required', 'integer', 'exists:merchant_bank_accounts,id'],
            'amount' => ['required', 'numeric', 'min:1'],
            'current_password' => ['required', 'current_password'],
        ];
    }
}
