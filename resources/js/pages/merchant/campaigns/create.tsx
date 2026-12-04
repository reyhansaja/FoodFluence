import { Head } from '@inertiajs/react';
import CampaignForm from '@/components/merchant/campaign-form';
import MerchantLayout from '@/layouts/merchant-layout';
import { CampaignFormValues } from '@/types/merchant';

type Props = {
    defaults: Partial<CampaignFormValues>;
};

export default function CreateCampaign({ defaults }: Props) {
    const initial: CampaignFormValues = {
        menu_name: '',
        description: '',
        category: '',
        product_photo: '',
        menu_price: 20000,
        hpp_cost: 8000,
        discount_percent: 10,
        min_order_amount: 30000,
        base_dp_amount: 100000,
        commission_per_scan: 3000,
        platform_fee: 0,
        coupon_quota: 50,
        starts_at: '',
        ends_at: '',
        content_deadline: '',
        content_count: 1,
        publish: true,
        ...defaults,
    };

    return (
        <MerchantLayout activeItem="/merchant/campaigns">
            <Head title="Buat Kampanye - FoodFluence" />
            <CampaignForm
                title="Buat Kampanye Baru"
                description="Lengkapi 5 tahap berikut. Sistem menghitung total escrow, BEP, dan ROI otomatis."
                initial={initial}
                submitUrl="/merchant/campaigns"
                method="post"
                cancelHref="/merchant/campaigns"
            />
        </MerchantLayout>
    );
}
