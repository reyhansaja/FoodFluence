<?php

namespace App\Http\Requests\Merchant;

use App\Services\CampaignService;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class CampaignRequest extends FormRequest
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
            'menu_name' => ['required', 'string', 'max:150'],
            'description' => ['nullable', 'string', 'max:2000'],
            'category' => ['nullable', 'string', 'max:100'],
            'product_photo' => ['nullable', 'string', 'max:255'],
            'menu_price' => ['required', 'numeric', 'min:1'],
            'hpp_cost' => ['required', 'numeric', 'min:0', 'lt:menu_price'],
            'discount_percent' => ['required', 'numeric', 'min:0', 'max:100'],
            'min_order_amount' => ['nullable', 'numeric', 'min:0'],
            'base_dp_amount' => ['required', 'numeric', 'min:0'],
            'commission_per_scan' => ['required', 'numeric', 'min:0'],
            'platform_fee' => ['nullable', 'numeric', 'min:0'],
            'coupon_quota' => ['required', 'integer', 'min:1', 'max:100000'],
            'starts_at' => ['required', 'date'],
            'ends_at' => ['required', 'date', 'after_or_equal:starts_at'],
            'content_deadline' => ['required', 'date', 'after_or_equal:starts_at', 'before_or_equal:ends_at'],
            'content_count' => ['required', 'integer', 'min:1', 'max:50'],
            'publish' => ['nullable', 'boolean'],
        ];
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'platform_fee' => $this->input('platform_fee', 0),
            'min_order_amount' => $this->input('min_order_amount', 0),
            'content_count' => $this->input('content_count', 1),
            'publish' => $this->boolean('publish'),
        ]);
    }

    /**
     * @return array<int, callable>
     */
    public function after(): array
    {
        return [
            function (Validator $validator): void {
                if ($validator->errors()->isNotEmpty()) {
                    return;
                }

                $calc = app(CampaignService::class)->calculate($this->validated());

                if ($calc['profit_per_coupon'] <= 0) {
                    $validator->errors()->add('hpp_cost', 'HPP harus lebih kecil dari harga jual setelah diskon agar kampanye tidak boncos.');
                }
            },
        ];
    }
}
