export type Paginated<T> = {
    data: T[];
    links: { url: string | null; label: string; active: boolean }[];
    current_page: number;
    last_page: number;
    from: number | null;
    to: number | null;
    total: number;
};

export type MerchantCampaignRow = {
    id: number;
    menu_name: string;
    slug: string;
    claimable: boolean;
    category: string | null;
    status: string;
    raw_status: string;
    cancelled: boolean;
    editable: boolean;
    quota: number;
    redeemed: number;
    progress: number;
    total_budget: number;
    base_dp: number;
    commission: number;
    sales: number;
    starts_at: string | null;
    ends_at: string | null;
    creator: { id: number; name: string; username: string } | null;
};

export type CampaignFormValues = {
    menu_name: string;
    description: string;
    category: string;
    product_photo: string;
    menu_price: number;
    hpp_cost: number;
    discount_percent: number;
    min_order_amount: number;
    base_dp_amount: number;
    commission_per_scan: number;
    platform_fee: number;
    coupon_quota: number;
    starts_at: string;
    ends_at: string;
    content_deadline: string;
    content_count: number;
    publish: boolean;
};

export type ApplicationRow = {
    id: number;
    campaign: { id: number | null; name: string | null };
    creator: {
        id: number | null;
        name: string | null;
        username: string | null;
        city: string | null;
        portfolio_url: string | null;
    };
    offered_dp: number;
    offered_commission: number;
    pitch: string | null;
    fit_score: number | null;
    bep_coupons: number | null;
    status: string;
    reviewed_at: string | null;
};

export type TransactionRow = {
    id: number;
    external_id: string;
    type: string;
    campaign: string | null;
    amount: number;
    status: string;
    payment_method: string | null;
    invoice_url: string | null;
    created_at: string | null;
};

export type LedgerRow = {
    id: number;
    campaign: string | null;
    type: string;
    amount: number;
    status: string;
    reference: string | null;
    created_at: string | null;
};

export type BankAccountRow = {
    id: number;
    bank_name: string;
    bank_code: string;
    account_holder_name: string;
    masked_account_number: string;
    is_verified: boolean;
    is_primary: boolean;
};

export const rupiah = (value: number): string =>
    new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(value);

export const campaignStatusClass = (status: string): string => {
    switch (status) {
        case 'ACTIVE':
            return 'bg-[#ECFDF5] text-[#059669] border-[#059669]/20';
        case 'PENDING_PAYMENT':
            return 'bg-[#FFFBEB] text-[#D97706] border-[#D97706]/20';
        case 'PENDING_APPROVAL':
            return 'bg-[#EFF6FF] text-[#2563EB] border-[#2563EB]/20';
        case 'COMPLETED':
            return 'bg-[#F1F5F9] text-[#475569] border-[#E2E8F0]';
        case 'CANCELLED':
            return 'bg-[#FEF2F2] text-[#EF4444] border-[#EF4444]/20';
        default:
            return 'bg-[#F8FAFC] text-[#64748B] border-[#E2E8F0]';
    }
};
