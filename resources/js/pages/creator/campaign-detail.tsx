import { Head, Link, useForm } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, MapPin, ShieldCheck } from 'lucide-react';
import CreatorLayout from '@/layouts/creator-layout';

interface CampaignDetail {
    id: number;
    menu_name: string;
    description: string | null;
    deliverable_note: string | null;
    brand_name: string;
    city: string;
    category: string;
    menu_price: number;
    discount_percent: number;
    min_order_amount: number;
    base_dp_amount: number;
    commission_per_scan: number;
    coupon_quota: number;
    application_deadline: string | null;
    content_deadline: string | null;
    starts_at: string | null;
    ends_at: string | null;
    status: string;
    open_for_applications: boolean;
}

interface Props {
    campaign: CampaignDetail;
    myApplication: {
        id: number;
        status: string;
        bid_base_dp: number;
        bid_commission_per_scan: number;
        proposal: string | null;
    } | null;
}

const rupiah = (value: number) => `Rp ${Number(value).toLocaleString('id-ID')}`;

export default function CampaignDetailPage({ campaign, myApplication }: Props) {
    const { data, setData, post, processing, errors } = useForm({
        proposal: '',
        bid_base_dp: campaign.base_dp_amount,
        bid_commission_per_scan: campaign.commission_per_scan,
        portfolio_url: '',
        estimated_delivery: '',
        pitch_message: '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(`/creator/marketplace/${campaign.id}/apply`);
    };

    return (
        <CreatorLayout activeItem="/creator/marketplace">
            <Head title={`${campaign.menu_name} - FoodFluence`} />

            <div className="mx-auto max-w-4xl p-4 sm:p-6 lg:p-8">
                <Link
                    href="/creator/marketplace"
                    className="mb-4 inline-flex items-center text-sm text-[#64748B] hover:text-[#059669]"
                >
                    <ArrowLeft className="mr-1 h-4 w-4" /> Kembali ke bursa
                    kampanye
                </Link>

                <Card className="mb-6 rounded-2xl border-[#E2E8F0] shadow-sm">
                    <CardContent className="p-6">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                                <h1 className="text-2xl font-bold text-[#0F172A]">
                                    {campaign.menu_name}
                                </h1>
                                <p className="mt-0.5 text-sm font-bold text-[#059669]">
                                    {campaign.brand_name}
                                </p>
                                <p className="mt-1 flex items-center gap-1 text-xs text-[#475569]">
                                    <MapPin className="h-3.5 w-3.5 text-[#EA580C]" />{' '}
                                    {campaign.city}
                                </p>
                            </div>
                            <Badge className="bg-[#ECFDF5] text-[11px] font-bold text-[#059669]">
                                {campaign.status
                                    .replace('_', ' ')
                                    .toUpperCase()}
                            </Badge>
                        </div>

                        {campaign.description && (
                            <p className="mt-4 text-sm text-[#475569]">
                                {campaign.description}
                            </p>
                        )}

                        <div className="mt-5 grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
                            <div className="rounded-xl bg-[#F8FAFC] p-3">
                                <p className="text-[11px] font-semibold text-[#64748B] uppercase">
                                    Harga menu
                                </p>
                                <p className="font-bold text-[#0F172A]">
                                    {rupiah(campaign.menu_price)}
                                </p>
                            </div>
                            <div className="rounded-xl bg-[#F8FAFC] p-3">
                                <p className="text-[11px] font-semibold text-[#64748B] uppercase">
                                    Diskon pelanggan
                                </p>
                                <p className="font-bold text-[#0F172A]">
                                    {campaign.discount_percent}%
                                </p>
                            </div>
                            <div className="rounded-xl bg-[#F8FAFC] p-3">
                                <p className="text-[11px] font-semibold text-[#64748B] uppercase">
                                    Min. transaksi
                                </p>
                                <p className="font-bold text-[#0F172A]">
                                    {rupiah(campaign.min_order_amount)}
                                </p>
                            </div>
                            <div className="rounded-xl bg-[#ECFDF5] p-3">
                                <p className="text-[11px] font-semibold text-[#059669] uppercase">
                                    Base DP
                                </p>
                                <p className="font-bold text-[#059669]">
                                    {rupiah(campaign.base_dp_amount)}
                                </p>
                            </div>
                            <div className="rounded-xl bg-[#ECFDF5] p-3">
                                <p className="text-[11px] font-semibold text-[#059669] uppercase">
                                    Komisi / kupon
                                </p>
                                <p className="font-bold text-[#059669]">
                                    {rupiah(campaign.commission_per_scan)}
                                </p>
                            </div>
                            <div className="rounded-xl bg-[#F8FAFC] p-3">
                                <p className="text-[11px] font-semibold text-[#64748B] uppercase">
                                    Kuota kupon
                                </p>
                                <p className="font-bold text-[#0F172A]">
                                    {campaign.coupon_quota}
                                </p>
                            </div>
                        </div>

                        <div className="mt-4 space-y-1 text-xs text-[#475569]">
                            <p>
                                <span className="font-semibold">
                                    Deliverables:
                                </span>{' '}
                                {campaign.deliverable_note ?? '-'}
                            </p>
                            <p>
                                <span className="font-semibold">
                                    Periode kampanye:
                                </span>{' '}
                                {campaign.starts_at ?? '-'} s.d.{' '}
                                {campaign.ends_at ?? '-'}
                            </p>
                            <p>
                                <span className="font-semibold">
                                    Tenggat pengajuan:
                                </span>{' '}
                                {campaign.application_deadline ??
                                    'Tanpa tenggat'}
                            </p>
                            <p>
                                <span className="font-semibold">
                                    Tenggat unggah konten:
                                </span>{' '}
                                {campaign.content_deadline ?? '-'}
                            </p>
                        </div>
                    </CardContent>
                </Card>

                {myApplication ? (
                    <Card className="rounded-2xl border-[#E2E8F0]">
                        <CardContent className="p-6">
                            <h2 className="mb-2 font-bold text-[#0F172A]">
                                Pengajuan Anda
                            </h2>
                            <p className="text-sm text-[#475569]">
                                Status:{' '}
                                <strong className="uppercase">
                                    {myApplication.status}
                                </strong>{' '}
                                · DP {rupiah(myApplication.bid_base_dp)} ·
                                Komisi{' '}
                                {rupiah(myApplication.bid_commission_per_scan)}
                                /scan
                            </p>
                            <Link
                                href="/creator/applications"
                                className="mt-4 inline-block"
                            >
                                <Button
                                    variant="outline"
                                    className="rounded-xl border-[#E2E8F0]"
                                >
                                    Lihat semua pengajuan
                                </Button>
                            </Link>
                        </CardContent>
                    </Card>
                ) : !campaign.open_for_applications ? (
                    <Card className="rounded-2xl border-[#FDE68A] bg-[#FFFBEB]">
                        <CardContent className="p-6 text-sm text-[#92400E]">
                            Kampanye ini sudah tidak menerima pengajuan baru.
                        </CardContent>
                    </Card>
                ) : (
                    <Card className="rounded-2xl border-[#E2E8F0] shadow-sm">
                        <CardContent className="p-6">
                            <h2 className="mb-4 font-bold text-[#0F172A]">
                                Ajukan Diri ke Kampanye
                            </h2>
                            <form onSubmit={submit} className="space-y-4">
                                <div>
                                    <Label className="text-xs font-semibold tracking-wider text-[#475569] uppercase">
                                        Proposal / alasan mengikuti
                                    </Label>
                                    <textarea
                                        rows={4}
                                        value={data.proposal}
                                        onChange={(e) =>
                                            setData('proposal', e.target.value)
                                        }
                                        className="mt-1 w-full rounded-xl border border-[#E2E8F0] p-3 text-sm focus:ring-2 focus:ring-[#059669] focus:outline-none"
                                        placeholder="Jelaskan audiens Anda dan ide kontennya (min. 20 karakter)"
                                    />
                                    {errors.proposal && (
                                        <p className="mt-1 text-xs text-[#EF4444]">
                                            {errors.proposal}
                                        </p>
                                    )}
                                </div>

                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div>
                                        <Label className="text-xs font-semibold tracking-wider text-[#475569] uppercase">
                                            Tawaran Base DP (Rp)
                                        </Label>
                                        <Input
                                            type="number"
                                            value={data.bid_base_dp}
                                            onChange={(e) =>
                                                setData(
                                                    'bid_base_dp',
                                                    Number(e.target.value),
                                                )
                                            }
                                            className="mt-1 h-11 font-mono font-bold"
                                        />
                                        {errors.bid_base_dp && (
                                            <p className="mt-1 text-xs text-[#EF4444]">
                                                {errors.bid_base_dp}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <Label className="text-xs font-semibold tracking-wider text-[#475569] uppercase">
                                            Komisi per kupon (Rp)
                                        </Label>
                                        <Input
                                            type="number"
                                            value={data.bid_commission_per_scan}
                                            onChange={(e) =>
                                                setData(
                                                    'bid_commission_per_scan',
                                                    Number(e.target.value),
                                                )
                                            }
                                            className="mt-1 h-11 font-mono font-bold"
                                        />
                                        {errors.bid_commission_per_scan && (
                                            <p className="mt-1 text-xs text-[#EF4444]">
                                                {errors.bid_commission_per_scan}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <Label className="text-xs font-semibold tracking-wider text-[#475569] uppercase">
                                            Link portofolio konten
                                        </Label>
                                        <Input
                                            type="url"
                                            value={data.portfolio_url}
                                            onChange={(e) =>
                                                setData(
                                                    'portfolio_url',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="https://tiktok.com/@akun"
                                            className="mt-1 h-11"
                                        />
                                        {errors.portfolio_url && (
                                            <p className="mt-1 text-xs text-[#EF4444]">
                                                {errors.portfolio_url}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <Label className="text-xs font-semibold tracking-wider text-[#475569] uppercase">
                                            Estimasi unggah konten
                                        </Label>
                                        <Input
                                            type="date"
                                            value={data.estimated_delivery}
                                            onChange={(e) =>
                                                setData(
                                                    'estimated_delivery',
                                                    e.target.value,
                                                )
                                            }
                                            className="mt-1 h-11"
                                        />
                                        {errors.estimated_delivery && (
                                            <p className="mt-1 text-xs text-[#EF4444]">
                                                {errors.estimated_delivery}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div>
                                    <Label className="text-xs font-semibold tracking-wider text-[#475569] uppercase">
                                        Catatan untuk UMKM
                                    </Label>
                                    <Input
                                        value={data.pitch_message}
                                        onChange={(e) =>
                                            setData(
                                                'pitch_message',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="Opsional, maks. 255 karakter"
                                        className="mt-1 h-11"
                                    />
                                    {errors.pitch_message && (
                                        <p className="mt-1 text-xs text-[#EF4444]">
                                            {errors.pitch_message}
                                        </p>
                                    )}
                                </div>

                                <Button
                                    type="submit"
                                    disabled={processing}
                                    className="h-12 w-full rounded-xl bg-[#EA580C] text-sm font-bold hover:bg-[#C2410C]"
                                >
                                    {processing
                                        ? 'Mengirim pengajuan...'
                                        : 'Kirim Pengajuan'}
                                </Button>

                                <p className="flex items-center gap-2 text-[11px] text-[#64748B]">
                                    <ShieldCheck className="h-4 w-4 text-[#059669]" />
                                    MOU digital dan pendanaan escrow diproses
                                    setelah pengajuan diterima UMKM.
                                </p>
                            </form>
                        </CardContent>
                    </Card>
                )}
            </div>
        </CreatorLayout>
    );
}
