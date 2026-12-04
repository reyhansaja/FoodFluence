import { Head, Link, useForm } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, MapPin, ShieldCheck, CheckCircle2 } from 'lucide-react';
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

            <div className="p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto">
                <Link href="/creator/marketplace" className="inline-flex items-center text-sm text-[#64748B] hover:text-[#059669] mb-4">
                    <ArrowLeft className="w-4 h-4 mr-1" /> Kembali ke bursa kampanye
                </Link>

                <Card className="border-[#E2E8F0] shadow-sm rounded-2xl mb-6">
                    <CardContent className="p-6">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                                <h1 className="text-2xl font-bold text-[#0F172A]">{campaign.menu_name}</h1>
                                <p className="text-sm text-[#059669] font-bold mt-0.5">{campaign.brand_name}</p>
                                <p className="text-xs text-[#475569] flex items-center gap-1 mt-1">
                                    <MapPin className="w-3.5 h-3.5 text-[#EA580C]" /> {campaign.city}
                                </p>
                            </div>
                            <Badge className="bg-[#ECFDF5] text-[#059669] text-[11px] font-bold">
                                {campaign.status.replace('_', ' ').toUpperCase()}
                            </Badge>
                        </div>

                        {campaign.description && <p className="text-sm text-[#475569] mt-4">{campaign.description}</p>}

                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-5 text-sm">
                            <div className="bg-[#F8FAFC] rounded-xl p-3">
                                <p className="text-[11px] uppercase text-[#64748B] font-semibold">Harga menu</p>
                                <p className="font-bold text-[#0F172A]">{rupiah(campaign.menu_price)}</p>
                            </div>
                            <div className="bg-[#F8FAFC] rounded-xl p-3">
                                <p className="text-[11px] uppercase text-[#64748B] font-semibold">Diskon pelanggan</p>
                                <p className="font-bold text-[#0F172A]">{campaign.discount_percent}%</p>
                            </div>
                            <div className="bg-[#F8FAFC] rounded-xl p-3">
                                <p className="text-[11px] uppercase text-[#64748B] font-semibold">Min. transaksi</p>
                                <p className="font-bold text-[#0F172A]">{rupiah(campaign.min_order_amount)}</p>
                            </div>
                            <div className="bg-[#ECFDF5] rounded-xl p-3">
                                <p className="text-[11px] uppercase text-[#059669] font-semibold">Base DP</p>
                                <p className="font-bold text-[#059669]">{rupiah(campaign.base_dp_amount)}</p>
                            </div>
                            <div className="bg-[#ECFDF5] rounded-xl p-3">
                                <p className="text-[11px] uppercase text-[#059669] font-semibold">Komisi / kupon</p>
                                <p className="font-bold text-[#059669]">{rupiah(campaign.commission_per_scan)}</p>
                            </div>
                            <div className="bg-[#F8FAFC] rounded-xl p-3">
                                <p className="text-[11px] uppercase text-[#64748B] font-semibold">Kuota kupon</p>
                                <p className="font-bold text-[#0F172A]">{campaign.coupon_quota}</p>
                            </div>
                        </div>

                        <div className="mt-4 text-xs text-[#475569] space-y-1">
                            <p><span className="font-semibold">Deliverables:</span> {campaign.deliverable_note ?? '-'}</p>
                            <p><span className="font-semibold">Periode kampanye:</span> {campaign.starts_at ?? '-'} s.d. {campaign.ends_at ?? '-'}</p>
                            <p><span className="font-semibold">Tenggat pengajuan:</span> {campaign.application_deadline ?? 'Tanpa tenggat'}</p>
                            <p><span className="font-semibold">Tenggat unggah konten:</span> {campaign.content_deadline ?? '-'}</p>
                        </div>
                    </CardContent>
                </Card>

                {myApplication ? (
                    <Card className="border-[#E2E8F0] rounded-2xl">
                        <CardContent className="p-6">
                            <h2 className="font-bold text-[#0F172A] mb-2">Pengajuan Anda</h2>
                            <p className="text-sm text-[#475569]">
                                Status: <strong className="uppercase">{myApplication.status}</strong> · DP {rupiah(myApplication.bid_base_dp)} · Komisi {rupiah(myApplication.bid_commission_per_scan)}/scan
                            </p>
                            <Link href="/creator/applications" className="inline-block mt-4">
                                <Button variant="outline" className="rounded-xl border-[#E2E8F0]">Lihat semua pengajuan</Button>
                            </Link>
                        </CardContent>
                    </Card>
                ) : !campaign.open_for_applications ? (
                    <Card className="border-[#FDE68A] bg-[#FFFBEB] rounded-2xl">
                        <CardContent className="p-6 text-sm text-[#92400E]">
                            Kampanye ini sudah tidak menerima pengajuan baru.
                        </CardContent>
                    </Card>
                ) : (
                    <Card className="border-[#E2E8F0] shadow-sm rounded-2xl">
                        <CardContent className="p-6">
                            <h2 className="font-bold text-[#0F172A] mb-4">Ajukan Diri ke Kampanye</h2>
                            <form onSubmit={submit} className="space-y-4">
                                <div>
                                    <Label className="text-xs font-semibold text-[#475569] uppercase tracking-wider">Proposal / alasan mengikuti</Label>
                                    <textarea
                                        rows={4}
                                        value={data.proposal}
                                        onChange={(e) => setData('proposal', e.target.value)}
                                        className="w-full mt-1 p-3 text-sm border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#059669]"
                                        placeholder="Jelaskan audiens Anda dan ide kontennya (min. 20 karakter)"
                                    />
                                    {errors.proposal && <p className="text-xs text-[#EF4444] mt-1">{errors.proposal}</p>}
                                </div>

                                <div className="grid sm:grid-cols-2 gap-4">
                                    <div>
                                        <Label className="text-xs font-semibold text-[#475569] uppercase tracking-wider">Tawaran Base DP (Rp)</Label>
                                        <Input
                                            type="number"
                                            value={data.bid_base_dp}
                                            onChange={(e) => setData('bid_base_dp', Number(e.target.value))}
                                            className="h-11 mt-1 font-mono font-bold"
                                        />
                                        {errors.bid_base_dp && <p className="text-xs text-[#EF4444] mt-1">{errors.bid_base_dp}</p>}
                                    </div>
                                    <div>
                                        <Label className="text-xs font-semibold text-[#475569] uppercase tracking-wider">Komisi per kupon (Rp)</Label>
                                        <Input
                                            type="number"
                                            value={data.bid_commission_per_scan}
                                            onChange={(e) => setData('bid_commission_per_scan', Number(e.target.value))}
                                            className="h-11 mt-1 font-mono font-bold"
                                        />
                                        {errors.bid_commission_per_scan && <p className="text-xs text-[#EF4444] mt-1">{errors.bid_commission_per_scan}</p>}
                                    </div>
                                    <div>
                                        <Label className="text-xs font-semibold text-[#475569] uppercase tracking-wider">Link portofolio konten</Label>
                                        <Input
                                            type="url"
                                            value={data.portfolio_url}
                                            onChange={(e) => setData('portfolio_url', e.target.value)}
                                            placeholder="https://tiktok.com/@akun"
                                            className="h-11 mt-1"
                                        />
                                        {errors.portfolio_url && <p className="text-xs text-[#EF4444] mt-1">{errors.portfolio_url}</p>}
                                    </div>
                                    <div>
                                        <Label className="text-xs font-semibold text-[#475569] uppercase tracking-wider">Estimasi unggah konten</Label>
                                        <Input
                                            type="date"
                                            value={data.estimated_delivery}
                                            onChange={(e) => setData('estimated_delivery', e.target.value)}
                                            className="h-11 mt-1"
                                        />
                                        {errors.estimated_delivery && <p className="text-xs text-[#EF4444] mt-1">{errors.estimated_delivery}</p>}
                                    </div>
                                </div>

                                <div>
                                    <Label className="text-xs font-semibold text-[#475569] uppercase tracking-wider">Catatan untuk UMKM</Label>
                                    <Input
                                        value={data.pitch_message}
                                        onChange={(e) => setData('pitch_message', e.target.value)}
                                        placeholder="Opsional, maks. 255 karakter"
                                        className="h-11 mt-1"
                                    />
                                    {errors.pitch_message && <p className="text-xs text-[#EF4444] mt-1">{errors.pitch_message}</p>}
                                </div>

                                <Button
                                    type="submit"
                                    disabled={processing}
                                    className="w-full bg-[#EA580C] hover:bg-[#C2410C] h-12 rounded-xl font-bold text-sm"
                                >
                                    {processing ? 'Mengirim pengajuan...' : 'Kirim Pengajuan'}
                                </Button>

                                <p className="text-[11px] text-[#64748B] flex items-center gap-2">
                                    <ShieldCheck className="w-4 h-4 text-[#059669]" />
                                    MOU digital dan pendanaan escrow diproses setelah pengajuan diterima UMKM.
                                </p>
                            </form>
                        </CardContent>
                    </Card>
                )}
            </div>
        </CreatorLayout>
    );
}
