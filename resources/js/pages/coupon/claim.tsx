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
    inactiveMessage?: string | null;
}

const rupiah = (value: number) => `Rp ${Number(value).toLocaleString('id-ID')}`;

function Countdown({ expiresAt }: { expiresAt: string | null }) {
    const [secondsLeft, setSecondsLeft] = useState<number>(() =>
        expiresAt
            ? Math.max(
                  0,
                  Math.floor(
                      (new Date(expiresAt).getTime() - Date.now()) / 1000,
                  ),
              )
            : 0,
    );

    useEffect(() => {
        const id = setInterval(
            () => setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0)),
            1000,
        );
        return () => clearInterval(id);
    }, []);

    const h = Math.floor(secondsLeft / 3600)
        .toString()
        .padStart(2, '0');
    const m = Math.floor((secondsLeft % 3600) / 60)
        .toString()
        .padStart(2, '0');
    const s = (secondsLeft % 60).toString().padStart(2, '0');

    return <span className="font-mono font-bold">{`${h}:${m}:${s}`}</span>;
}

export default function ClaimCoupon({
    campaign,
    coupon,
    invalidToken,
    inactiveMessage,
}: Props) {
    const { post, processing, errors } = useForm<
        Record<string, string | number>
    >({});

    if (invalidToken) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] p-4">
                <Head title="Kupon Tidak Ditemukan - FoodFluence" />
                <Card className="w-full max-w-sm rounded-3xl border-[#E2E8F0] p-8 text-center">
                    <AlertCircle className="mx-auto mb-3 h-12 w-12 text-[#F59E0B]" />
                    <h1 className="font-bold text-[#0F172A]">
                        Kupon tidak ditemukan
                    </h1>
                    <p className="mt-1 text-sm text-[#64748B]">
                        Tautan kupon salah atau sudah tidak berlaku.
                    </p>
                    <Link href="/coupons" className="mt-5 inline-block">
                        <Button className="rounded-xl bg-[#059669] hover:bg-[#047857]">
                            Lihat promo lain
                        </Button>
                    </Link>
                </Card>
            </div>
        );
    }

    if (!campaign) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] p-4">
                <Head title="Promo Tidak Tersedia - FoodFluence" />
                <Card className="w-full max-w-sm rounded-3xl border-[#E2E8F0] p-8 text-center">
                    <AlertCircle className="mx-auto mb-3 h-12 w-12 text-[#F59E0B]" />
                    <h1 className="font-bold text-[#0F172A]">
                        Promo belum bisa diklaim
                    </h1>
                    <p className="mt-1 text-sm text-[#64748B]">
                        {inactiveMessage ??
                            'Tautan promo ini belum aktif atau sudah berakhir.'}
                    </p>
                    <Link href="/coupons" className="mt-5 inline-block">
                        <Button className="rounded-xl bg-[#059669] hover:bg-[#047857]">
                            Lihat promo lain
                        </Button>
                    </Link>
                </Card>
            </div>
        );
    }

    const discountAmount =
        campaign.menu_price * (campaign.discount_percent / 100);

    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAFC] p-4">
            <Head
                title={
                    coupon
                        ? 'Kupon Anda - FoodFluence'
                        : 'Klaim Kupon - FoodFluence'
                }
            />

            <div className="w-full max-w-sm">
                <Card className="overflow-hidden rounded-3xl border border-[#E2E8F0] bg-white shadow-xl">
                    <div className="flex h-40 flex-col justify-between bg-gradient-to-br from-[#059669] to-[#047857] p-6 text-white">
                        <Badge className="w-fit border-0 bg-white/20 text-[11px] font-bold text-white">
                            {coupon ? 'Kupon Diskon' : 'Promo Kuliner'}
                        </Badge>
                        <div>
                            <p className="text-xs font-semibold tracking-wider text-white/80 uppercase">
                                {campaign.brand_name}
                            </p>
                            <p className="text-xl font-bold">
                                {campaign.menu_name}
                            </p>
                        </div>
                    </div>

                    <CardContent className="space-y-4 p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-[11px] font-semibold text-[#64748B] uppercase">
                                    Diskon
                                </p>
                                <p className="text-3xl font-bold text-[#EA580C]">
                                    {campaign.discount_percent}%
                                </p>
                                <p className="text-xs text-[#64748B]">
                                    hemat ± {rupiah(discountAmount)}
                                </p>
                            </div>
                            <div className="space-y-1 text-right text-xs text-[#475569]">
                                <p className="flex items-center justify-end gap-1">
                                    <MapPin className="h-3.5 w-3.5 text-[#EA580C]" />{' '}
                                    {campaign.city}
                                </p>
                                <p className="flex items-center justify-end gap-1">
                                    <Store className="h-3.5 w-3.5 text-[#64748B]" />{' '}
                                    {campaign.category?.replace('_', ' ')}
                                </p>
                            </div>
                        </div>

                        <div className="space-y-1 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs text-[#475569]">
                            <p>
                                <span className="font-semibold">
                                    Min. transaksi:
                                </span>{' '}
                                {rupiah(campaign.min_order_amount)}
                            </p>
                            <p>
                                <span className="font-semibold">
                                    Kuota tersisa:
                                </span>{' '}
                                {Math.max(
                                    0,
                                    campaign.coupon_quota -
                                        campaign.coupons_redeemed,
                                )}
                            </p>
                            <p>
                                <span className="font-semibold">
                                    Berlaku s.d.:
                                </span>{' '}
                                {campaign.ends_at ?? '-'}
                            </p>
                        </div>

                        {errors.campaign && (
                            <div className="flex gap-2 rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-3 text-xs text-[#B91C1C]">
                                <AlertCircle className="h-4 w-4 shrink-0" />
                                <span>{errors.campaign}</span>
                            </div>
                        )}

                        {coupon ? (
                            <>
                                <div className="border-t border-dashed border-[#E2E8F0] pt-4 text-center">
                                    {coupon.status === 'redeemed' ? (
                                        <p className="text-sm font-bold text-[#059669]">
                                            Kupon sudah digunakan
                                            {coupon.redeemed_at
                                                ? ` pada ${new Date(coupon.redeemed_at).toLocaleString('id-ID')}`
                                                : ''}
                                            .
                                        </p>
                                    ) : coupon.status === 'expired' ? (
                                        <p className="text-sm font-bold text-[#B91C1C]">
                                            Kupon sudah kedaluwarsa.
                                        </p>
                                    ) : (
                                        <>
                                            <img
                                                src={`/coupon/${encodeURIComponent(coupon.token)}/qr.svg`}
                                                alt="QR Kupon"
                                                className="mx-auto h-52 w-52"
                                            />
                                            <p className="mt-3 text-xs text-[#64748B]">
                                                Kode manual
                                            </p>
                                            <p className="font-mono text-lg font-bold tracking-widest text-[#0F172A]">
                                                {coupon.code}
                                            </p>
                                            <p className="mt-2 flex items-center justify-center gap-1 text-xs text-[#475569]">
                                                <Timer className="h-3.5 w-3.5 text-[#EA580C]" />
                                                Berlaku{' '}
                                                <Countdown
                                                    expiresAt={
                                                        coupon.expires_at
                                                    }
                                                />
                                            </p>
                                        </>
                                    )}
                                </div>
                                <p className="text-center text-[11px] text-[#64748B]">
                                    Tunjukkan QR ini ke kasir sebelum masa
                                    berlaku habis. Kupon hanya bisa dipakai satu
                                    kali.
                                </p>
                            </>
                        ) : (
                            <Button
                                onClick={() =>
                                    post(`/c/${campaign.slug}/claim`)
                                }
                                disabled={processing}
                                className="h-12 w-full rounded-xl bg-[#EA580C] text-sm font-bold hover:bg-[#C2410C]"
                            >
                                <Ticket className="mr-2 h-4 w-4" />
                                {processing ? 'Memproses...' : 'Klaim Kupon'}
                            </Button>
                        )}
                    </CardContent>
                </Card>

                <div className="mt-4 text-center">
                    <Link
                        href="/coupons"
                        className="text-xs text-[#64748B] hover:text-[#059669]"
                    >
                        Lihat semua promo
                    </Link>
                </div>
            </div>
        </div>
    );
}
