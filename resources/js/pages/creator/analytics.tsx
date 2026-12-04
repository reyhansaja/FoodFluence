import { Head, useForm } from '@inertiajs/react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ExternalLink } from 'lucide-react';
import CreatorLayout from '@/layouts/creator-layout';
import { useState } from 'react';

interface CampaignOption {
    id: number;
    menu_name: string;
    brand_name: string | null;
    status: string;
    coupons_redeemed: number;
    coupon_quota: number;
}

interface Report {
    id: number;
    campaign_id: number;
    campaign_name: string | null;
    platform: string;
    content_url: string;
    views: number;
    likes: number;
    comments: number;
    shares: number;
    verification_status: string;
    reported_at: string | null;
}

interface Props {
    campaigns: CampaignOption[];
    reports: Report[];
    summary: {
        views: number;
        likes: number;
        comments: number;
        shares: number;
        coupons_claimed: number;
        coupons_redeemed: number;
        conversion_rate: number;
    };
    monthlyEarnings: { month: string; amount: number }[];
}

const badgeStyle: Record<string, string> = {
    pending: 'bg-[#FFFBEB] text-[#92400E]',
    verified: 'bg-[#ECFDF5] text-[#059669]',
    rejected: 'bg-[#FEF2F2] text-[#B91C1C]',
};

export default function CreatorAnalytics({ campaigns, reports, summary }: Props) {
    const [campaignId, setCampaignId] = useState<string>(campaigns[0] ? String(campaigns[0].id) : '');

    const { data, setData, post, processing, errors, reset } = useForm({
        campaign_id: campaigns[0]?.id ?? 0,
        platform: 'tiktok',
        content_url: '',
        views: 0,
        likes: 0,
        comments: 0,
        shares: 0,
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/creator/analytics', { preserveScroll: true, onSuccess: () => reset('content_url', 'views', 'likes', 'comments', 'shares') });
    };

    const maxCoupon = Math.max(1, summary.coupons_claimed, summary.coupons_redeemed);

    return (
        <CreatorLayout activeItem="/creator/analytics">
            <Head title="Analitik Konversi - FoodFluence" />

            <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto space-y-6">
                <header>
                    <h1 className="text-2xl font-bold text-[#0F172A]">Analitik Konten & Konversi</h1>
                    <p className="text-sm text-[#475569] mt-1">
                        Conversion rate = kupon dipakai / kupon diklaim. Data performa dilaporkan kreator dan diverifikasi UMKM.
                    </p>
                </header>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    {[
                        ['Views', summary.views],
                        ['Likes', summary.likes],
                        ['Comments', summary.comments],
                        ['Shares', summary.shares],
                    ].map(([label, value]) => (
                        <Card key={label as string} className="rounded-2xl border-[#E2E8F0]">
                            <CardContent className="p-4">
                                <p className="text-[11px] uppercase text-[#64748B] font-semibold">{label}</p>
                                <p className="text-xl font-bold text-[#0F172A] mt-1">{Number(value).toLocaleString('id-ID')}</p>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                <Card className="rounded-2xl border-[#E2E8F0]">
                    <CardContent className="p-5">
                        <h2 className="font-bold text-[#0F172A] mb-4">Kupon diklaim vs dipakai</h2>
                        <div className="space-y-3">
                            {[
                                ['Diklaim', summary.coupons_claimed, '#94A3B8'],
                                ['Dipakai', summary.coupons_redeemed, '#059669'],
                            ].map(([label, value, color]) => (
                                <div key={label as string}>
                                    <div className="flex justify-between text-xs text-[#475569] mb-1">
                                        <span>{label}</span>
                                        <span className="font-semibold">{value as number}</span>
                                    </div>
                                    <div className="h-3 bg-[#F1F5F9] rounded-full overflow-hidden">
                                        <div className="h-full rounded-full" style={{ width: `${(Number(value) / maxCoupon) * 100}%`, backgroundColor: color as string }} />
                                    </div>
                                </div>
                            ))}
                        </div>
                        <p className="text-xs text-[#64748B] mt-4">Conversion rate saat ini: <strong className="text-[#059669]">{summary.conversion_rate}%</strong></p>
                    </CardContent>
                </Card>

                <Card className="rounded-2xl border-[#E2E8F0]">
                    <CardContent className="p-5">
                        <h2 className="font-bold text-[#0F172A] mb-4">Laporkan performa konten</h2>
                        {campaigns.length === 0 ? (
                            <p className="text-sm text-[#64748B]">Belum ada kampanye aktif untuk dilaporkan.</p>
                        ) : (
                            <form onSubmit={submit} className="space-y-4">
                                <div className="grid sm:grid-cols-2 gap-4">
                                    <div>
                                        <Label className="text-xs font-semibold text-[#475569] uppercase">Kampanye</Label>
                                        <Select
                                            value={campaignId}
                                            onValueChange={(value) => {
                                                setCampaignId(value);
                                                setData('campaign_id', Number(value));
                                            }}
                                        >
                                            <SelectTrigger className="mt-1 h-11">
                                                <SelectValue placeholder="Pilih kampanye" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {campaigns.map((campaign) => (
                                                    <SelectItem key={campaign.id} value={String(campaign.id)}>{campaign.menu_name}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        {errors.campaign_id && <p className="text-xs text-[#EF4444] mt-1">{errors.campaign_id}</p>}
                                    </div>
                                    <div>
                                        <Label className="text-xs font-semibold text-[#475569] uppercase">Platform</Label>
                                        <Select value={data.platform} onValueChange={(value) => setData('platform', value)}>
                                            <SelectTrigger className="mt-1 h-11">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="tiktok">TikTok</SelectItem>
                                                <SelectItem value="instagram">Instagram</SelectItem>
                                                <SelectItem value="youtube">YouTube</SelectItem>
                                                <SelectItem value="lainnya">Lainnya</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>

                                <div>
                                    <Label className="text-xs font-semibold text-[#475569] uppercase">URL konten</Label>
                                    <Input
                                        value={data.content_url}
                                        onChange={(e) => setData('content_url', e.target.value)}
                                        placeholder="https://tiktok.com/@akun/video/..."
                                        className="h-11 mt-1"
                                    />
                                    {errors.content_url && <p className="text-xs text-[#EF4444] mt-1">{errors.content_url}</p>}
                                </div>

                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                    {(['views', 'likes', 'comments', 'shares'] as const).map((field) => (
                                        <div key={field}>
                                            <Label className="text-xs font-semibold text-[#475569] uppercase">{field}</Label>
                                            <Input
                                                type="number"
                                                min={0}
                                                value={data[field]}
                                                onChange={(e) => setData(field, Number(e.target.value))}
                                                className="h-11 mt-1 font-mono"
                                            />
                                            {errors[field] && <p className="text-xs text-[#EF4444] mt-1">{errors[field]}</p>}
                                        </div>
                                    ))}
                                </div>

                                <Button type="submit" disabled={processing} className="bg-[#059669] hover:bg-[#047857] rounded-xl h-11 px-6 font-bold">
                                    {processing ? 'Mengirim...' : 'Kirim laporan'}
                                </Button>
                            </form>
                        )}
                    </CardContent>
                </Card>

                <Card className="rounded-2xl border-[#E2E8F0]">
                    <CardContent className="p-5">
                        <h2 className="font-bold text-[#0F172A] mb-4">Riwayat laporan</h2>
                        {reports.length === 0 ? (
                            <p className="text-sm text-[#64748B]">Belum ada laporan performa.</p>
                        ) : (
                            <div className="divide-y divide-[#E2E8F0]">
                                {reports.map((report) => (
                                    <div key={report.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                        <div>
                                            <p className="text-sm font-semibold text-[#0F172A]">
                                                {report.campaign_name} · <span className="text-[#64748B] font-normal">{report.platform}</span>
                                            </p>
                                            <p className="text-xs text-[#64748B]">
                                                {report.views.toLocaleString('id-ID')} views · {report.likes} likes · {report.comments} komentar · {report.shares} share
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <a href={report.content_url} target="_blank" rel="noreferrer" className="text-[#059669] text-xs flex items-center gap-1">
                                                <ExternalLink className="w-3.5 h-3.5" /> konten
                                            </a>
                                            <Badge className={`${badgeStyle[report.verification_status] ?? 'bg-[#F1F5F9] text-[#475569]'} text-[10px] font-bold`}>
                                                {report.verification_status.toUpperCase()}
                                            </Badge>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </CreatorLayout>
    );
}
