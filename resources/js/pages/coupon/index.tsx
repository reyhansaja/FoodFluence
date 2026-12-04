import { Head, Link } from '@inertiajs/react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MapPin, Ticket } from 'lucide-react';

interface CampaignPromo {
    id: number;
    slug: string;
    menu_name: string;
    brand_name: string | null;
    city: string | null;
    category: string | null;
    menu_price: number;
    discount_percent: number;
    min_order_amount: number;
    coupon_quota: number;
    coupons_redeemed: number;
    ends_at: string | null;
    status: string;
}

interface Paginated<T> {
    data: T[];
    links: { url: string | null; label: string; active: boolean }[];
    total: number;
}

const rupiah = (value: number) => `Rp ${Number(value).toLocaleString('id-ID')}`;

export default function CouponIndex({ campaigns, activeCouponCount }: { campaigns: Paginated<CampaignPromo>; activeCouponCount: number }) {
    return (
        <div className="min-h-screen bg-[#F8FAFC]">
            <Head title="Promo Kuliner - FoodFluence" />

            <div className="max-w-5xl mx-auto p-4 sm:p-8">
                <header className="mb-8">
                    <h1 className="text-2xl font-bold text-[#0F172A]">Promo Kuliner Sekitar Anda</h1>
                    <p className="text-sm text-[#475569] mt-1">
                        {campaigns.total} promo aktif
                        {activeCouponCount > 0 && ` · ${activeCouponCount} kupon aktif di perangkat ini`}
                    </p>
                </header>

                {campaigns.data.length === 0 ? (
                    <Card className="border-dashed border-[#E2E8F0] rounded-2xl p-12 text-center">
                        <p className="font-semibold text-[#0F172A]">Belum ada promo aktif</p>
                        <p className="text-sm text-[#64748B] mt-1">Promo muncul setelah UMKM menyetujui kreator dan mendanai kampanye.</p>
                    </Card>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {campaigns.data.map((campaign) => (
                            <Card key={campaign.id} className="rounded-2xl border-[#E2E8F0] shadow-sm overflow-hidden flex flex-col justify-between">
                                <div>
                                    <div className="aspect-video bg-gradient-to-br from-[#059669] to-[#047857] p-5 flex flex-col justify-end text-white">
                                        <Badge className="bg-white/20 text-white border-0 w-fit text-[10px] font-bold mb-2">
                                            Diskon {campaign.discount_percent}%
                                        </Badge>
                                        <p className="font-bold">{campaign.menu_name}</p>
                                        <p className="text-xs text-white/80">{campaign.brand_name}</p>
                                    </div>
                                    <CardContent className="p-4 text-xs text-[#475569] space-y-1">
                                        <p className="flex items-center gap-1">
                                            <MapPin className="w-3.5 h-3.5 text-[#EA580C]" /> {campaign.city}
                                        </p>
                                        <p>Harga normal {rupiah(campaign.menu_price)}</p>
                                        <p>Min. transaksi {rupiah(campaign.min_order_amount)}</p>
                                        <p>Sisa kuota {Math.max(0, campaign.coupon_quota - campaign.coupons_redeemed)}</p>
                                    </CardContent>
                                </div>
                                <div className="p-4 pt-0">
                                    <Link href={`/c/${campaign.slug}`}>
                                        <Button className="w-full rounded-xl h-10 bg-[#EA580C] hover:bg-[#C2410C] font-bold text-sm">
                                            <Ticket className="w-4 h-4 mr-2" /> Lihat Promo
                                        </Button>
                                    </Link>
                                </div>
                            </Card>
                        ))}
                    </div>
                )}

                <div className="flex gap-2 justify-center mt-8 flex-wrap">
                    {campaigns.links.map((link, index) =>
                        link.url ? (
                            <Link
                                key={index}
                                href={link.url}
                                className={`px-3.5 py-2 rounded-lg text-sm border ${link.active ? 'bg-[#059669] text-white border-[#059669]' : 'bg-white text-[#475569] border-[#E2E8F0]'}`}
                            >
                                <span dangerouslySetInnerHTML={{ __html: link.label }} />
                            </Link>
                        ) : null,
                    )}
                </div>
            </div>
        </div>
    );
}
