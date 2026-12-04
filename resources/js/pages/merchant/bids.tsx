import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { User, CheckCircle2, XCircle, ExternalLink, Eye } from 'lucide-react';
import MerchantLayout from '@/layouts/merchant-layout';
import { ApplicationRow, Paginated, rupiah } from '@/types/merchant';

type Props = {
    applications: Paginated<ApplicationRow>;
    filters: { status?: string | null; campaign_id?: number | string | null };
    campaigns: { id: number; name: string }[];
};

const statusClass = (status: string): string => {
    switch (status) {
        case 'ACCEPTED':
            return 'bg-[#ECFDF5] text-[#059669]';
        case 'REJECTED':
            return 'bg-[#FEF2F2] text-[#EF4444]';
        default:
            return 'bg-[#FFFBEB] text-[#D97706]';
    }
};

export default function MerchantBids({
    applications,
    filters,
    campaigns,
}: Props) {
    const approve = (application: ApplicationRow) => {
        if (
            !window.confirm(
                `Setujui pengajuan ${application.creator.name} untuk "${application.campaign.name}"? Pengajuan lain akan otomatis ditolak.`,
            )
        ) {
            return;
        }

        router.post(
            `/merchant/applications/${application.id}/approve`,
            {},
            { preserveScroll: true },
        );
    };

    const reject = (application: ApplicationRow) => {
        if (!window.confirm(`Tolak pengajuan ${application.creator.name}?`)) {
            return;
        }

        router.post(
            `/merchant/applications/${application.id}/reject`,
            {},
            { preserveScroll: true },
        );
    };

    const filterHref = (status: string): string => {
        const params = new URLSearchParams();
        if (status) params.set('status', status);
        if (filters.campaign_id)
            params.set('campaign_id', String(filters.campaign_id));
        const query = params.toString();

        return `/merchant/applications${query ? `?${query}` : ''}`;
    };

    return (
        <MerchantLayout activeItem="/merchant/applications">
            <Head title="Pengajuan Influencer - FoodFluence" />

            <div className="mx-auto w-full max-w-6xl p-4 sm:p-6 lg:p-8">
                <header className="mb-8">
                    <h1 className="text-2xl font-bold text-[#0F172A]">
                        Pengajuan Influencer
                    </h1>
                    <p className="mt-1 text-sm text-[#475569]">
                        Tinjau profil, penawaran DP, dan komisi sebelum
                        menyetujui kerja sama.
                    </p>
                </header>

                <div className="mb-6 flex flex-wrap items-center gap-2">
                    {[
                        { value: '', label: 'Semua' },
                        { value: 'pending', label: 'Menunggu' },
                        { value: 'accepted', label: 'Disetujui' },
                        { value: 'rejected', label: 'Ditolak' },
                    ].map((tab) => (
                        <Link
                            key={tab.value || 'all'}
                            href={filterHref(tab.value)}
                            className={`rounded-lg px-4 py-2 text-sm font-semibold ${(filters.status ?? '') === tab.value ? 'bg-[#ECFDF5] text-[#059669]' : 'text-[#475569] hover:bg-[#F1F5F9]'}`}
                        >
                            {tab.label}
                        </Link>
                    ))}

                    <form method="get" className="ml-auto">
                        <select
                            name="campaign_id"
                            defaultValue={filters.campaign_id ?? ''}
                            onChange={(event) => {
                                const params = new URLSearchParams();
                                if (filters.status)
                                    params.set('status', filters.status);
                                if (event.target.value)
                                    params.set(
                                        'campaign_id',
                                        event.target.value,
                                    );
                                const query = params.toString();
                                router.get(
                                    `/merchant/applications${query ? `?${query}` : ''}`,
                                    {},
                                    { preserveState: true },
                                );
                            }}
                            className="h-10 rounded-md border border-[#E2E8F0] bg-white px-3 text-sm"
                        >
                            <option value="">Semua kampanye</option>
                            {campaigns.map((campaign) => (
                                <option key={campaign.id} value={campaign.id}>
                                    {campaign.name}
                                </option>
                            ))}
                        </select>
                    </form>
                </div>

                <div className="space-y-5">
                    {applications.data.length === 0 && (
                        <Card className="rounded-2xl border-[#E2E8F0] bg-white">
                            <CardContent className="py-16 text-center text-sm text-[#64748B]">
                                Belum ada pengajuan influencer pada filter ini.
                            </CardContent>
                        </Card>
                    )}

                    {applications.data.map((application) => (
                        <Card
                            key={application.id}
                            className="rounded-2xl border-[#E2E8F0] bg-white shadow-sm"
                        >
                            <CardContent className="p-6">
                                <div className="mb-5 flex gap-4">
                                    <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-full bg-[#E2E8F0]">
                                        <User className="h-7 w-7 text-[#94A3B8]" />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h3 className="text-lg font-bold text-[#0F172A]">
                                                {application.creator.name}
                                            </h3>
                                            <Badge
                                                className={`text-[10px] font-bold ${statusClass(application.status)}`}
                                            >
                                                {application.status}
                                            </Badge>
                                        </div>
                                        <div className="mt-1 flex flex-wrap gap-4 text-xs text-[#475569]">
                                            <span>
                                                {application.creator.username}
                                            </span>
                                            <span>
                                                {application.creator.city ??
                                                    '-'}
                                            </span>
                                            <span className="font-semibold text-[#059669]">
                                                Kampanye:{' '}
                                                {application.campaign.name}
                                            </span>
                                        </div>
                                        {application.pitch && (
                                            <p className="mt-2 line-clamp-2 text-sm text-[#475569]">
                                                {application.pitch}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="mb-4 flex flex-col justify-between gap-4 rounded-xl bg-[#F8FAFC] p-4 md:flex-row md:items-center">
                                    <div className="flex flex-wrap items-center gap-6">
                                        <div>
                                            <p className="text-xs font-semibold tracking-wider text-[#475569] uppercase">
                                                Bid Base DP
                                            </p>
                                            <p className="text-xl font-bold text-[#0F172A]">
                                                {rupiah(application.offered_dp)}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-xs font-semibold tracking-wider text-[#475569] uppercase">
                                                Komisi/Scan
                                            </p>
                                            <p className="text-xl font-bold text-[#EA580C]">
                                                {rupiah(
                                                    application.offered_commission,
                                                )}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <div className="rounded-xl border border-[#059669] bg-[#ECFDF5] px-4 py-2">
                                                <p className="text-sm font-bold text-[#059669]">
                                                    {application.fit_score ??
                                                        '-'}
                                                    % Cocok
                                                </p>
                                                <p className="text-[10px] text-[#059669]">
                                                    BEP{' '}
                                                    {application.bep_coupons ??
                                                        '-'}{' '}
                                                    Kupon
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex flex-wrap gap-3">
                                    <Link
                                        href={`/merchant/applications/${application.id}`}
                                        className="flex-1"
                                    >
                                        <Button
                                            variant="outline"
                                            className="h-10 w-full rounded-xl border-[#E2E8F0] text-sm font-semibold hover:border-[#059669] hover:bg-[#ECFDF5]"
                                        >
                                            <Eye className="mr-2 h-4 w-4" />{' '}
                                            Detail Pengajuan
                                        </Button>
                                    </Link>
                                    {application.creator.portfolio_url && (
                                        <a
                                            href={
                                                application.creator
                                                    .portfolio_url
                                            }
                                            target="_blank"
                                            rel="noreferrer"
                                            className="flex-1"
                                        >
                                            <Button
                                                variant="outline"
                                                className="h-10 w-full rounded-xl border-[#E2E8F0] text-sm font-semibold"
                                            >
                                                <ExternalLink className="mr-2 h-4 w-4" />{' '}
                                                Portofolio
                                            </Button>
                                        </a>
                                    )}
                                    {application.status === 'PENDING' && (
                                        <>
                                            <Button
                                                onClick={() =>
                                                    reject(application)
                                                }
                                                variant="outline"
                                                className="h-10 flex-1 rounded-xl border-[#EF4444]/30 text-sm font-semibold text-[#EF4444] hover:bg-[#FEF2F2]"
                                            >
                                                <XCircle className="mr-2 h-4 w-4" />{' '}
                                                Tolak
                                            </Button>
                                            <Button
                                                onClick={() =>
                                                    approve(application)
                                                }
                                                className="h-10 flex-1 rounded-xl bg-[#EA580C] text-sm font-semibold shadow-sm hover:bg-[#C2410C]"
                                            >
                                                <CheckCircle2 className="mr-2 h-4 w-4" />{' '}
                                                Setujui & Lanjut MOU
                                            </Button>
                                        </>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                {applications.last_page > 1 && (
                    <div className="mt-8 flex flex-wrap gap-2">
                        {applications.links.map((link, index) =>
                            link.url ? (
                                <Link
                                    key={index}
                                    href={link.url}
                                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${link.active ? 'border-[#059669] bg-[#059669] text-white' : 'border-[#E2E8F0] bg-white text-[#475569]'}`}
                                >
                                    <span
                                        dangerouslySetInnerHTML={{
                                            __html: link.label,
                                        }}
                                    />
                                </Link>
                            ) : null,
                        )}
                    </div>
                )}
            </div>
        </MerchantLayout>
    );
}
