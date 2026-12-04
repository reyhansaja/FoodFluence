import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { User, CheckCircle2, XCircle, ExternalLink, Plus } from 'lucide-react';
import MerchantLayout from '@/layouts/merchant-layout';

interface Application {
    id: number;
    campaign_id: number;
    campaign_name: string;
    campaign_status: string;
    creator_name: string;
    creator_username: string;
    creator_city: string;
    portfolio_url: string | null;
    pitch: string | null;
    proposal: string | null;
    proposed_dp: number;
    proposed_commission: number;
    creator_base_dp: number;
    estimated_delivery: string | null;
    status: string;
    applied_at: string | null;
}

interface CampaignOption {
    id: number;
    menu_name: string;
    status: string;
}

interface Paginated<T> {
    data: T[];
    links: { url: string | null; label: string; active: boolean }[];
    total: number;
}

interface Props {
    applications: Paginated<Application>;
    campaigns: CampaignOption[];
    activeCampaign: number | null;
}

const rupiah = (value: number) => `Rp ${Number(value).toLocaleString('id-ID')}`;

const statusStyle: Record<string, string> = {
    pending: 'bg-[#FFFBEB] text-[#92400E]',
    accepted: 'bg-[#ECFDF5] text-[#059669]',
    rejected: 'bg-[#FEF2F2] text-[#B91C1C]',
    withdrawn: 'bg-[#F1F5F9] text-[#475569]',
};

export default function MerchantBids({ applications, campaigns, activeCampaign }: Props) {
    const decide = (id: number, action: 'accept' | 'reject') => {
        const label = action === 'accept' ? 'Terima pengajuan ini?' : 'Tolak pengajuan ini?';
        if (confirm(label)) {
            router.post(`/merchant/applications/${id}/${action}`, {}, { preserveScroll: true });
        }
    };

    const filterByCampaign = (value: string) => {
        router.get('/merchant/campaigns/bids', value === 'all' ? {} : { campaign: value }, { preserveState: true, replace: true });
    };

    return (
        <MerchantLayout activeItem="/merchant/campaigns/bids">
            <Head title="Lowongan & Seleksi Bid - FoodFluence" />

            <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto w-full">
                <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                    <div>
                        <h1 className="text-2xl font-bold text-[#0F172A]">Pengajuan Kreator</h1>
                        <p className="text-sm text-[#475569] mt-1">{applications.total} pengajuan untuk kampanye Anda.</p>
                    </div>
                    <div className="flex gap-3">
                        <Select value={activeCampaign ? String(activeCampaign) : 'all'} onValueChange={filterByCampaign}>
                            <SelectTrigger className="w-[220px] h-11">
                                <SelectValue placeholder="Semua kampanye" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">Semua kampanye</SelectItem>
                                {campaigns.map((campaign) => (
                                    <SelectItem key={campaign.id} value={String(campaign.id)}>{campaign.menu_name}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <Link href="/merchant/ai-calculator">
                            <Button className="bg-[#059669] hover:bg-[#047857] rounded-xl h-11 px-6 shadow-sm font-semibold text-sm">
                                <Plus className="w-4 h-4 mr-2" /> Buat Kampanye
                            </Button>
                        </Link>
                    </div>
                </header>

                {applications.data.length === 0 ? (
                    <Card className="border-dashed border-[#E2E8F0] rounded-2xl p-12 text-center">
                        <p className="font-semibold text-[#0F172A]">Belum ada pengajuan masuk</p>
                        <p className="text-sm text-[#64748B] mt-1">Kreator akan muncul di sini setelah mengajukan diri.</p>
                    </Card>
                ) : (
                    <div className="space-y-5">
                        {applications.data.map((app) => (
                            <Card key={app.id} className="bg-white border-[#E2E8F0] shadow-sm rounded-2xl">
                                <CardContent className="p-6">
                                    <div className="flex gap-4 mb-5">
                                        <div className="w-14 h-14 bg-[#E2E8F0] rounded-full flex items-center justify-center flex-shrink-0">
                                            <User className="w-7 h-7 text-[#94A3B8]" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <h3 className="font-bold text-lg text-[#0F172A]">{app.creator_name}</h3>
                                                <Badge className={`${statusStyle[app.status] ?? ''} text-[10px] font-bold`}>
                                                    {app.status.toUpperCase()}
                                                </Badge>
                                            </div>
                                            <p className="text-xs text-[#475569] mt-0.5">
                                                @{app.creator_username} · {app.creator_city} · kampanye: {app.campaign_name}
                                            </p>
                                            {(app.proposal || app.pitch) && (
                                                <p className="text-[#475569] mt-2 text-sm line-clamp-3">{app.proposal ?? app.pitch}</p>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 bg-[#F8FAFC] rounded-xl mb-4">
                                        <div className="flex items-center gap-6">
                                            <div>
                                                <p className="text-xs font-semibold text-[#475569] uppercase tracking-wider">Tawaran DP</p>
                                                <p className="font-bold text-xl text-[#0F172A]">{rupiah(app.proposed_dp)}</p>
                                            </div>
                                            <div>
                                                <p className="text-xs font-semibold text-[#475569] uppercase tracking-wider">Komisi/Kupon</p>
                                                <p className="font-bold text-xl text-[#EA580C]">{rupiah(app.proposed_commission)}</p>
                                            </div>
                                        </div>
                                        <p className="text-[11px] text-[#64748B]">
                                            Estimasi unggah: {app.estimated_delivery ?? '-'}
                                        </p>
                                    </div>

                                    <div className="flex gap-3">
                                        {app.portfolio_url && (
                                            <a href={app.portfolio_url} target="_blank" rel="noreferrer" className="flex-1">
                                                <Button variant="outline" className="w-full h-10 rounded-xl border-[#E2E8F0] hover:border-[#059669] hover:bg-[#ECFDF5] text-sm font-semibold">
                                                    <ExternalLink className="w-4 h-4 mr-2" /> Portofolio
                                                </Button>
                                            </a>
                                        )}
                                        {app.status === 'pending' ? (
                                            <>
                                                <Button
                                                    variant="outline"
                                                    onClick={() => decide(app.id, 'reject')}
                                                    className="flex-1 h-10 rounded-xl border-[#FECACA] text-[#B91C1C] hover:bg-[#FEF2F2] text-sm font-semibold"
                                                >
                                                    <XCircle className="w-4 h-4 mr-2" /> Tolak
                                                </Button>
                                                <Button
                                                    onClick={() => decide(app.id, 'accept')}
                                                    className="flex-1 bg-[#EA580C] hover:bg-[#C2410C] h-10 rounded-xl font-semibold text-sm shadow-sm"
                                                >
                                                    <CheckCircle2 className="w-4 h-4 mr-2" /> Terima & Lanjut MOU
                                                </Button>
                                            </>
                                        ) : (
                                            <div className="flex-1 text-right text-xs text-[#64748B] self-center">
                                                Diputuskan pada {app.applied_at ? new Date(app.applied_at).toLocaleDateString('id-ID') : '-'}
                                            </div>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}

                <div className="flex gap-2 justify-center mt-8 flex-wrap">
                    {applications.links.map((link, index) =>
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
        </MerchantLayout>
    );
}
