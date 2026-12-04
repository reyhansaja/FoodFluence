import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
    Plus,
    UserCircle,
    ShieldCheck,
    TicketCheck,
    Copy,
    Check,
    Pencil,
    Eye,
    Trash2,
    CreditCard,
    Search,
} from 'lucide-react';
import MerchantLayout from '@/layouts/merchant-layout';
import {
    campaignStatusClass,
    Paginated,
    MerchantCampaignRow,
    rupiah,
} from '@/types/merchant';
import { FormEvent, useState } from 'react';

type Props = {
    campaigns: Paginated<MerchantCampaignRow>;
    filters: { status?: string | null; search?: string | null };
    counts: {
        all: number;
        draft: number;
        bidding: number;
        running: number;
        completed: number;
    };
};

const tabs = [
    { id: '', label: 'Semua', key: 'all' },
    { id: 'DRAFT', label: 'Draft', key: 'draft' },
    { id: 'PENDING_APPROVAL', label: 'Bursa Lowongan', key: 'bidding' },
    { id: 'ACTIVE', label: 'Sedang Berjalan', key: 'running' },
    { id: 'COMPLETED', label: 'Selesai', key: 'completed' },
] as const;

export default function MerchantCampaigns({
    campaigns,
    filters,
    counts,
}: Props) {
    const [copiedSlug, setCopiedSlug] = useState<string | null>(null);
    const [search, setSearch] = useState(filters.search ?? '');

    const handleCopy = (slug: string) => {
        void navigator.clipboard.writeText(
            `${window.location.origin}/c/${slug}`,
        );
        setCopiedSlug(slug);
        setTimeout(() => setCopiedSlug(null), 2500);
    };

    const submitSearch = (event: FormEvent) => {
        event.preventDefault();
        router.get(
            '/merchant/campaigns',
            { search, status: filters.status ?? '' },
            { preserveState: true },
        );
    };

    const cancelCampaign = (campaign: MerchantCampaignRow) => {
        if (
            !window.confirm(
                `Batalkan kampanye "${campaign.menu_name}"? Pengajuan yang masih pending akan ditolak.`,
            )
        ) {
            return;
        }

        router.delete(`/merchant/campaigns/${campaign.id}`, {
            preserveScroll: true,
        });
    };

    return (
        <MerchantLayout activeItem="/merchant/campaigns">
            <Head title="Kampanye - FoodFluence" />

            <div className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
                <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-[#0F172A]">
                            Kampanye Promosi
                        </h1>
                        <p className="mt-1 text-sm text-[#475569]">
                            Kelola kampanye, status pembayaran, dan performa
                            kupon kasir.
                        </p>
                    </div>
                    <Link href="/merchant/campaigns/create">
                        <Button className="h-11 rounded-xl bg-[#EA580C] px-6 text-sm font-semibold shadow-sm hover:bg-[#C2410C]">
                            <Plus className="mr-2 h-4 w-4" /> Buat Kampanye Baru
                        </Button>
                    </Link>
                </header>

                <div className="mb-6 flex flex-col gap-4 border-b border-[#E2E8F0] pb-2 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex gap-2 overflow-x-auto">
                        {tabs.map((tab) => {
                            const active = (filters.status ?? '') === tab.id;
                            const count = counts[tab.key];

                            return (
                                <Link
                                    key={tab.id || 'all'}
                                    href={`/merchant/campaigns${tab.id ? `?status=${tab.id}` : ''}`}
                                    className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-all ${active ? 'bg-[#ECFDF5] text-[#059669]' : 'text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]'}`}
                                >
                                    {tab.label}
                                    <span
                                        className={`rounded-full px-2 py-0.5 text-xs ${active ? 'bg-[#059669] text-white' : 'bg-[#E2E8F0] text-[#64748B]'}`}
                                    >
                                        {count}
                                    </span>
                                </Link>
                            );
                        })}
                    </div>
                    <form onSubmit={submitSearch} className="flex gap-2">
                        <Input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari nama kampanye..."
                            className="h-10 w-full lg:w-64"
                        />
                        <Button
                            type="submit"
                            variant="outline"
                            className="h-10 rounded-xl"
                        >
                            <Search className="h-4 w-4" />
                        </Button>
                    </form>
                </div>

                <div className="space-y-6">
                    {campaigns.data.length === 0 && (
                        <Card className="rounded-2xl border-[#E2E8F0] bg-white">
                            <CardContent className="py-16 text-center">
                                <p className="font-semibold text-[#0F172A]">
                                    Belum ada kampanye pada filter ini.
                                </p>
                                <p className="mt-1 text-sm text-[#64748B]">
                                    Buat kampanye baru atau ubah filter status.
                                </p>
                            </CardContent>
                        </Card>
                    )}

                    {campaigns.data.map((campaign) => (
                        <Card
                            key={campaign.id}
                            className="overflow-hidden rounded-2xl border-[#E2E8F0] shadow-sm transition-shadow hover:shadow-md"
                        >
                            <CardContent className="p-6">
                                <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                                    <div className="space-y-1">
                                        <div className="flex flex-wrap items-center gap-3">
                                            <Link
                                                href={`/merchant/campaigns/${campaign.id}`}
                                                className="text-lg font-bold text-[#0F172A] hover:underline"
                                            >
                                                {campaign.menu_name}
                                            </Link>
                                            <Badge
                                                className={`border text-xs font-bold ${campaignStatusClass(campaign.status)}`}
                                            >
                                                {campaign.status}
                                            </Badge>
                                        </div>
                                        <p className="text-xs text-[#475569]">
                                            {campaign.category ??
                                                'Tanpa kategori'}{' '}
                                            · {campaign.starts_at ?? '-'} s/d{' '}
                                            {campaign.ends_at ?? '-'}
                                        </p>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-2">
                                        {campaign.slug &&
                                            campaign.claimable && (
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() =>
                                                        handleCopy(
                                                            campaign.slug,
                                                        )
                                                    }
                                                    className="h-9 rounded-xl border-[#E2E8F0] text-xs font-semibold"
                                                >
                                                    {copiedSlug ===
                                                    campaign.slug ? (
                                                        <>
                                                            <Check className="mr-1 h-3.5 w-3.5 text-[#059669]" />{' '}
                                                            Tersalin
                                                        </>
                                                    ) : (
                                                        <>
                                                            <Copy className="mr-1 h-3.5 w-3.5" />{' '}
                                                            Salin Kupon
                                                        </>
                                                    )}
                                                </Button>
                                            )}
                                        {campaign.slug &&
                                            !campaign.claimable && (
                                                <span
                                                    title="Tautan kupon baru aktif setelah deposit dibayar (status ACTIVE)."
                                                    className="cursor-not-allowed rounded-xl border border-dashed border-[#E2E8F0] px-3 py-2 text-xs font-semibold text-[#94A3B8]"
                                                >
                                                    Kupon belum aktif
                                                </span>
                                            )}
                                        <Link
                                            href={`/merchant/campaigns/${campaign.id}/applications`}
                                        >
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="h-9 rounded-xl text-xs font-semibold text-[#475569]"
                                            >
                                                <UserCircle className="mr-1 h-3.5 w-3.5" />{' '}
                                                Pelamar
                                            </Button>
                                        </Link>
                                        <Link
                                            href={`/merchant/campaigns/${campaign.id}`}
                                        >
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="h-9 rounded-xl border-[#E2E8F0] text-xs font-semibold"
                                            >
                                                <Eye className="mr-1 h-3.5 w-3.5" />{' '}
                                                Detail
                                            </Button>
                                        </Link>
                                        {campaign.editable && (
                                            <Link
                                                href={`/merchant/campaigns/${campaign.id}/edit`}
                                            >
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    className="h-9 rounded-xl border-[#E2E8F0] text-xs font-semibold"
                                                >
                                                    <Pencil className="mr-1 h-3.5 w-3.5" />{' '}
                                                    Edit
                                                </Button>
                                            </Link>
                                        )}
                                        {campaign.status ===
                                            'PENDING_PAYMENT' && (
                                            <Link
                                                href={`/merchant/campaigns/${campaign.id}/checkout`}
                                            >
                                                <Button
                                                    size="sm"
                                                    className="h-9 rounded-xl bg-[#059669] text-xs font-semibold hover:bg-[#047857]"
                                                >
                                                    <CreditCard className="mr-1 h-3.5 w-3.5" />{' '}
                                                    Bayar Deposit
                                                </Button>
                                            </Link>
                                        )}
                                        {!campaign.cancelled &&
                                            !['ACTIVE', 'COMPLETED'].includes(
                                                campaign.status,
                                            ) && (
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() =>
                                                        cancelCampaign(campaign)
                                                    }
                                                    className="h-9 rounded-xl text-xs font-semibold text-[#EF4444] hover:bg-[#FEF2F2]"
                                                >
                                                    <Trash2 className="mr-1 h-3.5 w-3.5" />{' '}
                                                    Batalkan
                                                </Button>
                                            )}
                                    </div>
                                </div>

                                <div className="mb-6 grid grid-cols-1 gap-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 md:grid-cols-4">
                                    <div>
                                        <span className="mb-1 block text-[11px] font-semibold tracking-wider text-[#64748B] uppercase">
                                            Influencer
                                        </span>
                                        {campaign.creator ? (
                                            <div className="flex items-center gap-2">
                                                <UserCircle className="h-6 w-6 text-[#94A3B8]" />
                                                <div>
                                                    <p className="text-sm leading-tight font-bold text-[#0F172A]">
                                                        {campaign.creator.name}
                                                    </p>
                                                    <p className="text-[11px] text-[#64748B]">
                                                        {
                                                            campaign.creator
                                                                .username
                                                        }
                                                    </p>
                                                </div>
                                            </div>
                                        ) : (
                                            <Link
                                                href={`/merchant/campaigns/${campaign.id}/applications`}
                                                className="text-sm font-semibold text-[#EA580C] hover:underline"
                                            >
                                                Lihat pengajuan kreator
                                            </Link>
                                        )}
                                    </div>
                                    <div>
                                        <span className="mb-1 block text-[11px] font-semibold tracking-wider text-[#64748B] uppercase">
                                            Kupon Kasir
                                        </span>
                                        <div className="flex items-center gap-2">
                                            <TicketCheck className="h-5 w-5 text-[#059669]" />
                                            <span className="text-lg font-bold text-[#0F172A] tabular-nums">
                                                {campaign.redeemed} /{' '}
                                                {campaign.quota}
                                            </span>
                                            <span className="text-xs font-bold text-[#059669]">
                                                ({campaign.progress}%)
                                            </span>
                                        </div>
                                    </div>
                                    <div>
                                        <span className="mb-1 block text-[11px] font-semibold tracking-wider text-[#64748B] uppercase">
                                            Omzet Terlacak
                                        </span>
                                        <p className="text-lg font-bold text-[#0F172A] tabular-nums">
                                            {rupiah(campaign.sales)}
                                        </p>
                                    </div>
                                    <div>
                                        <span className="mb-1 block text-[11px] font-semibold tracking-wider text-[#64748B] uppercase">
                                            Anggaran Escrow
                                        </span>
                                        <p className="text-sm font-bold text-[#0F172A]">
                                            {rupiah(campaign.total_budget)}
                                        </p>
                                        <p className="text-[11px] text-[#475569]">
                                            DP {rupiah(campaign.base_dp)} ·
                                            Komisi {rupiah(campaign.commission)}
                                            /scan
                                        </p>
                                    </div>
                                </div>

                                <div className="space-y-1.5">
                                    <div className="flex justify-between text-xs font-semibold text-[#475569]">
                                        <span>Progres Kuota Kupon</span>
                                        <span>
                                            Sisa{' '}
                                            {campaign.quota - campaign.redeemed}{' '}
                                            kupon
                                        </span>
                                    </div>
                                    <div className="h-2 overflow-hidden rounded-full bg-[#E2E8F0]">
                                        <div
                                            className="h-full rounded-full bg-[#059669] transition-all duration-500"
                                            style={{
                                                width: `${campaign.progress}%`,
                                            }}
                                        />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                {campaigns.last_page > 1 && (
                    <div className="mt-8 flex flex-wrap gap-2">
                        {campaigns.links.map((link, index) =>
                            link.url ? (
                                <Link
                                    key={index}
                                    href={link.url}
                                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${link.active ? 'border-[#059669] bg-[#059669] text-white' : 'border-[#E2E8F0] bg-white text-[#475569] hover:bg-[#F8FAFC]'}`}
                                >
                                    <span
                                        dangerouslySetInnerHTML={{
                                            __html: link.label,
                                        }}
                                    />
                                </Link>
                            ) : (
                                <span
                                    key={index}
                                    className="rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-xs text-[#94A3B8]"
                                    dangerouslySetInnerHTML={{
                                        __html: link.label,
                                    }}
                                />
                            ),
                        )}
                    </div>
                )}

                <div className="mt-8 flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white p-4 text-xs text-[#475569]">
                    <ShieldCheck className="h-4 w-4 text-[#059669]" />
                    Dana escrow hanya dicairkan setelah pembayaran terverifikasi
                    webhook Midtrans. Status kampanye tidak berubah dari respons
                    frontend.
                </div>
            </div>
        </MerchantLayout>
    );
}
