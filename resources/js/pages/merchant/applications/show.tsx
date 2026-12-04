import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
    ArrowLeft,
    CheckCircle2,
    XCircle,
    ExternalLink,
    UserCircle,
    MapPin,
    History,
} from 'lucide-react';
import MerchantLayout from '@/layouts/merchant-layout';
import { rupiah } from '@/types/merchant';

type Props = {
    application: {
        id: number;
        status: string;
        pitch: string | null;
        offered_dp: number;
        offered_commission: number;
        fit_score: number | null;
        bep_coupons: number | null;
        reviewed_at: string | null;
        campaign: {
            id: number | null;
            name: string | null;
            status: string | null;
            quota: number | null;
            base_dp: number;
            commission: number;
        };
        creator: {
            name: string | null;
            username: string | null;
            city: string | null;
            portfolio_url: string | null;
            base_dp_rate: number;
        };
    };
    history: {
        id: number;
        campaign: string | null;
        status: string;
        offered_dp: number;
    }[];
};

export default function ApplicationShow({ application, history }: Props) {
    const approve = () => {
        if (
            !window.confirm(
                'Setujui pengajuan ini? Pengajuan lain pada kampanye yang sama akan ditolak.',
            )
        ) {
            return;
        }

        router.post(`/merchant/applications/${application.id}/approve`);
    };

    const reject = () => {
        if (!window.confirm('Tolak pengajuan influencer ini?')) {
            return;
        }

        router.post(`/merchant/applications/${application.id}/reject`);
    };

    return (
        <MerchantLayout activeItem="/merchant/applications">
            <Head
                title={`Pengajuan ${application.creator.name} - FoodFluence`}
            />

            <div className="mx-auto max-w-5xl p-4 sm:p-6 lg:p-8">
                <nav className="mb-6 flex items-center gap-3">
                    <Link
                        href="/merchant/applications"
                        className="rounded-xl border border-[#E2E8F0] p-2 text-[#475569] hover:bg-[#F8FAFC]"
                    >
                        <ArrowLeft className="h-5 w-5" />
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold text-[#0F172A]">
                            Detail Pengajuan Influencer
                        </h1>
                        <p className="text-sm text-[#475569]">
                            Kampanye: {application.campaign.name} ·{' '}
                            {application.campaign.status}
                        </p>
                    </div>
                </nav>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                    <div className="space-y-6 lg:col-span-2">
                        <Card className="rounded-2xl border-[#E2E8F0] bg-white shadow-sm">
                            <CardContent className="p-6">
                                <div className="flex items-start gap-4">
                                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#E2E8F0]">
                                        <UserCircle className="h-9 w-9 text-[#94A3B8]" />
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h2 className="text-xl font-bold text-[#0F172A]">
                                                {application.creator.name}
                                            </h2>
                                            <Badge
                                                className={
                                                    application.status ===
                                                    'ACCEPTED'
                                                        ? 'bg-[#ECFDF5] text-[#059669]'
                                                        : application.status ===
                                                            'REJECTED'
                                                          ? 'bg-[#FEF2F2] text-[#EF4444]'
                                                          : 'bg-[#FFFBEB] text-[#D97706]'
                                                }
                                            >
                                                {application.status}
                                            </Badge>
                                        </div>
                                        <p className="text-sm text-[#475569]">
                                            {application.creator.username}
                                        </p>
                                        <p className="mt-1 flex items-center gap-1 text-xs text-[#64748B]">
                                            <MapPin className="h-3 w-3" />{' '}
                                            {application.creator.city ?? '-'}
                                        </p>
                                        {application.creator.portfolio_url && (
                                            <a
                                                href={
                                                    application.creator
                                                        .portfolio_url
                                                }
                                                target="_blank"
                                                rel="noreferrer"
                                                className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#059669] hover:underline"
                                            >
                                                <ExternalLink className="h-3 w-3" />{' '}
                                                Buka portofolio
                                            </a>
                                        )}
                                    </div>
                                </div>

                                <div className="mt-6 rounded-xl bg-[#F8FAFC] p-4">
                                    <p className="text-xs font-semibold tracking-wider text-[#64748B] uppercase">
                                        Pitch / Proposal
                                    </p>
                                    <p className="mt-1 text-sm text-[#475569]">
                                        {application.pitch ??
                                            'Tidak ada pesan proposal.'}
                                    </p>
                                </div>

                                <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-4">
                                    <div>
                                        <p className="text-xs text-[#64748B]">
                                            Bid DP
                                        </p>
                                        <p className="font-bold text-[#0F172A]">
                                            {rupiah(application.offered_dp)}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-[#64748B]">
                                            Komisi/Scan
                                        </p>
                                        <p className="font-bold text-[#0F172A]">
                                            {rupiah(
                                                application.offered_commission,
                                            )}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-[#64748B]">
                                            AI Fit Score
                                        </p>
                                        <p className="font-bold text-[#059669]">
                                            {application.fit_score ?? '-'}%
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-[#64748B]">
                                            BEP Kupon
                                        </p>
                                        <p className="font-bold text-[#0F172A]">
                                            {application.bep_coupons ?? '-'}
                                        </p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="rounded-2xl border-[#E2E8F0] bg-white shadow-sm">
                            <CardContent className="p-6">
                                <h3 className="mb-3 flex items-center gap-2 font-bold text-[#0F172A]">
                                    <History className="h-4 w-4 text-[#059669]" />{' '}
                                    Riwayat Pengajuan Kreator
                                </h3>
                                {history.length === 0 && (
                                    <p className="text-sm text-[#64748B]">
                                        Belum ada riwayat pengajuan lain.
                                    </p>
                                )}
                                <div className="space-y-2">
                                    {history.map((row) => (
                                        <div
                                            key={row.id}
                                            className="flex items-center justify-between rounded-lg border border-[#E2E8F0] p-3 text-sm"
                                        >
                                            <span className="text-[#475569]">
                                                {row.campaign}
                                            </span>
                                            <div className="flex items-center gap-3">
                                                <span className="text-xs text-[#64748B]">
                                                    {rupiah(row.offered_dp)}
                                                </span>
                                                <Badge className="bg-[#F1F5F9] text-[#475569]">
                                                    {row.status}
                                                </Badge>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    <div className="space-y-6">
                        <Card className="rounded-2xl border-[#E2E8F0] bg-white shadow-sm">
                            <CardContent className="p-6">
                                <h3 className="mb-3 font-bold text-[#0F172A]">
                                    Keputusan
                                </h3>
                                <p className="mb-4 text-xs text-[#475569]">
                                    Menyetujui pengajuan akan menetapkan
                                    influencer pada kampanye dan mengubah status
                                    kampanye menjadi PENDING_PAYMENT.
                                </p>
                                {application.status === 'PENDING' ? (
                                    <div className="space-y-2">
                                        <Button
                                            onClick={approve}
                                            className="h-11 w-full rounded-xl bg-[#EA580C] font-semibold hover:bg-[#C2410C]"
                                        >
                                            <CheckCircle2 className="mr-2 h-4 w-4" />{' '}
                                            Setujui Pengajuan
                                        </Button>
                                        <Button
                                            onClick={reject}
                                            variant="outline"
                                            className="h-11 w-full rounded-xl border-[#EF4444]/30 text-[#EF4444] hover:bg-[#FEF2F2]"
                                        >
                                            <XCircle className="mr-2 h-4 w-4" />{' '}
                                            Tolak Pengajuan
                                        </Button>
                                    </div>
                                ) : (
                                    <div className="rounded-xl bg-[#F8FAFC] p-4 text-xs text-[#64748B]">
                                        Pengajuan sudah diproses
                                        {application.reviewed_at
                                            ? ` pada ${new Date(application.reviewed_at).toLocaleString('id-ID')}`
                                            : ''}
                                        .
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        <Card className="rounded-2xl border-[#E2E8F0] bg-white shadow-sm">
                            <CardContent className="p-6">
                                <h3 className="mb-3 font-bold text-[#0F172A]">
                                    Kampanye
                                </h3>
                                <p className="text-sm font-semibold text-[#0F172A]">
                                    {application.campaign.name}
                                </p>
                                <p className="mt-1 text-xs text-[#64748B]">
                                    Kuota {application.campaign.quota} kupon
                                </p>
                                <p className="text-xs text-[#64748B]">
                                    DP {rupiah(application.campaign.base_dp)} ·
                                    komisi{' '}
                                    {rupiah(application.campaign.commission)}
                                </p>
                                {application.campaign.id && (
                                    <Link
                                        href={`/merchant/campaigns/${application.campaign.id}`}
                                        className="mt-4 block"
                                    >
                                        <Button
                                            variant="outline"
                                            className="h-10 w-full rounded-xl"
                                        >
                                            Buka Detail Kampanye
                                        </Button>
                                    </Link>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </MerchantLayout>
    );
}
