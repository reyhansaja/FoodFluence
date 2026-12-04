import { Head, Link, useForm } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MapPin, Timer, Ticket, AlertCircle, Store } from 'lucide-react';
import { useEffect, useState } from 'react';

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

interface ClaimedCoupon {
    token: string;
    code: string;
    status: string;
    expires_at: string | null;
    redeemed_at: string | null;
}

interface Props {
    campaign: CampaignPromo | null;
    coupon: ClaimedCoupon | null;
    invalidToken?: boolean;
}

const rupiah = (value: number) => `Rp ${Number(value).toLocaleString('id-ID')}`;

function Countdown({ expiresAt }: { expiresAt: string | null }) {
    const [secondsLeft, setSecondsLeft] = useState<number>(() =>
        expiresAt ? Math.max(0, Math.floor((new Date(expiresAt).getTime() - Date.now()) / 1000)) : 0,
    );

    useEffect(() => {
        const id = setInterval(() => setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0)), 1000);
        return () => clearInterval(id);
    }, []);

    const h = Math.floor(secondsLeft / 3600).toString().padStart(2, '0');
    const m = Math.floor((secondsLeft % 3600) / 60).toString().padStart(2, '0');
    const s = (secondsLeft % 60).toString().padStart(2, '0');

    return <span className="font-mono font-bold">{`${h}:${m}:${s}`}</span>;
}

export default function ClaimCoupon({ campaign, coupon, invalidToken }: Props) {
    const { post, processing, errors } = useForm<Record<string, string | number>>({});

    if (invalidToken) {
        return (
            <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4">
                <Head title="Kupon Tidak Ditemukan - FoodFluence" />
                <Card className="max-w-sm w-full rounded-3xl border-[#E2E8F0] p-8 text-center">
                    <AlertCircle className="w-12 h-12 text-[#F59E0B] mx-auto mb-3" />
                    <h1 className="font-bold text-[#0F172A]">Kupon tidak ditemukan</h1>
                    <p className="text-sm text-[#64748B] mt-1">Tautan kupon salah atau sudah tidak berlaku.</p>
                    <Link href="/coupons" className="inline-block mt-5">
                        <Button className="bg-[#059669] hover:bg-[#047857] rounded-xl">Lihat promo lain</Button>
                    </Link>
                </Card>
            </div>
        );
    }

    if (!campaign) {
        return <div className="min-h-screen bg-[#F8FAFC]" />;
    }

    const discountAmount = campaign.menu_price * (campaign.discount_percent / 100);

    return (
        <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center p-4">
            <Head title={coupon ? 'Kupon Anda - FoodFluence' : 'Klaim Kupon - FoodFluence'} />

            <div className="w-full max-w-sm">
                <Card className="rounded-3xl overflow-hidden border border-[#E2E8F0] shadow-xl bg-white">
                    <div className="h-40 bg-gradient-to-br from-[#059669] to-[#047857] p-6 flex flex-col justify-between text-white">
                        <Badge className="bg-white/20 text-white border-0 w-fit text-[11px] font-bold">
                            {coupon ? 'Kupon Diskon' : 'Promo Kuliner'}
                        </Badge>
                        <div>
                            <p className="text-xs uppercase tracking-wider text-white/80 font-semibold">{campaign.brand_name}</p>
                            <p className="text-xl font-bold">{campaign.menu_name}</p>
                        </div>
                    </div>

                    <CardContent className="p-6 space-y-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-[11px] uppercase text-[#64748B] font-semibold">Diskon</p>
                                <p className="text-3xl font-bold text-[#EA580C]">{campaign.discount_percent}%</p>
                                <p className="text-xs text-[#64748B]">hemat ± {rupiah(discountAmount)}</p>
                            </div>
                            <div className="text-right text-xs text-[#475569] space-y-1">
                                <p className="flex items-center gap-1 justify-end">
                                    <MapPin className="w-3.5 h-3.5 text-[#EA580C]" /> {campaign.city}
                                </p>
                                <p className="flex items-center gap-1 justify-end">
                                    <Store className="w-3.5 h-3.5 text-[#64748B]" /> {campaign.category?.replace('_', ' ')}
                                </p>
                            </div>
                        </div>

                        <div className="bg-[#F8FAFC] rounded-xl p-3 text-xs text-[#475569] space-y-1 border border-[#E2E8F0]">
                            <p><span className="font-semibold">Min. transaksi:</span> {rupiah(campaign.min_order_amount)}</p>
                            <p><span className="font-semibold">Kuota tersisa:</span> {Math.max(0, campaign.coupon_quota - campaign.coupons_redeemed)}</p>
                            <p><span className="font-semibold">Berlaku s.d.:</span> {campaign.ends_at ?? '-'}</p>
                        </div>

                        {errors.campaign && (
                            <div className="p-3 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#B91C1C] flex gap-2">
                                <AlertCircle className="w-4 h-4 shrink-0" />
                                <span>{errors.campaign}</span>
                            </div>
                        )}

                        {coupon ? (
                            <>
                                <div className="text-center border-t border-dashed border-[#E2E8F0] pt-4">
                                    {coupon.status === 'redeemed' ? (
                                        <p className="text-sm font-bold text-[#059669]">
                                            Kupon sudah digunakan{coupon.redeemed_at ? ` pada ${new Date(coupon.redeemed_at).toLocaleString('id-ID')}` : ''}.
                                        </p>
                                    ) : coupon.status === 'expired' ? (
                                        <p className="text-sm font-bold text-[#B91C1C]">Kupon sudah kedaluwarsa.</p>
                                    ) : (
                                        <>
                                            <img
                                                src={`/coupon/${encodeURIComponent(coupon.token)}/qr.svg`}
                                                alt="QR Kupon"
                                                className="w-52 h-52 mx-auto"
                                            />
                                            <p className="mt-3 text-xs text-[#64748B]">Kode manual</p>
                                            <p className="font-mono font-bold text-lg tracking-widest text-[#0F172A]">{coupon.code}</p>
                                            <p className="mt-2 text-xs text-[#475569] flex items-center justify-center gap-1">
                                                <Timer className="w-3.5 h-3.5 text-[#EA580C]" />
                                                Berlaku <Countdown expiresAt={coupon.expires_at} />
                                            </p>
                                        </>
                                    )}
                                </div>
                                <p className="text-[11px] text-[#64748B] text-center">
                                    Tunjukkan QR ini ke kasir sebelum masa berlaku habis. Kupon hanya bisa dipakai satu kali.
                                </p>
                            </>
                        ) : (
                            <Button
                                onClick={() => post(`/c/${campaign.slug}/claim`)}
                                disabled={processing}
                                className="w-full bg-[#EA580C] hover:bg-[#C2410C] h-12 rounded-xl font-bold text-sm"
                            >
                                <Ticket className="w-4 h-4 mr-2" />
                                {processing ? 'Memproses...' : 'Klaim Kupon'}
                            </Button>
                        )}
                    </CardContent>
                </Card>

                <div className="text-center mt-4">
                    <Link href="/coupons" className="text-xs text-[#64748B] hover:text-[#059669]">
                        Lihat semua promo
                    </Link>
                </div>
            </div>
        </div>
    );
}
