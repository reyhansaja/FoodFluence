import { Head } from '@inertiajs/react';
import CampaignForm from '@/components/merchant/campaign-form';
import MerchantLayout from '@/layouts/merchant-layout';
import { CampaignFormValues } from '@/types/merchant';

type Props = {
    campaign: CampaignFormValues & { id: number };
};

export default function EditCampaign({ campaign }: Props) {
    const initial: CampaignFormValues = {
        menu_name: campaign.menu_name,
        description: campaign.description ?? '',
        category: campaign.category ?? '',
        product_photo: campaign.product_photo ?? '',
        menu_price: campaign.menu_price,
        hpp_cost: campaign.hpp_cost,
        discount_percent: campaign.discount_percent,
        min_order_amount: campaign.min_order_amount,
        base_dp_amount: campaign.base_dp_amount,
        commission_per_scan: campaign.commission_per_scan,
        platform_fee: campaign.platform_fee,
        coupon_quota: campaign.coupon_quota,
        starts_at: campaign.starts_at ?? '',
        ends_at: campaign.ends_at ?? '',
        content_deadline: campaign.content_deadline ?? '',
        content_count: campaign.content_count,
        publish: false,
    };

    return (
        <MerchantLayout activeItem="/merchant/campaigns">
            <Head title="Edit Kampanye - FoodFluence" />
            <CampaignForm
                title="Edit Kampanye DRAFT"
                description="Perubahan finansial hanya diizinkan selama kampanye masih DRAFT."
                initial={initial}
                submitUrl={`/merchant/campaigns/${campaign.id}`}
                method="put"
                cancelHref={`/merchant/campaigns/${campaign.id}`}
            />
        </MerchantLayout>
    );
}
