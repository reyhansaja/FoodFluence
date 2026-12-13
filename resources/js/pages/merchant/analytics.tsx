import { Head, router } from '@inertiajs/react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ExternalLink, CheckCircle2, XCircle } from 'lucide-react';
import MerchantLayout from '@/layouts/merchant-layout';

interface Report {
    id: number;
    campaign_name: string | null;
    creator_name: string | null;
    platform: string;
    content_url: string;
    views: number;
    likes: number;
    comments: number;
    shares: number;
    verification_status: string;
    reported_at: string | null;
}

const badgeStyle: Record<string, string> = {
    pending: 'bg-[#FFFBEB] text-[#92400E]',
    verified: 'bg-[#ECFDF5] text-[#059669]',
    rejected: 'bg-[#FEF2F2] text-[#B91C1C]',
};

export default function MerchantAnalytics({ reports }: { reports: Report[] }) {
    const decide = (id: number, decision: 'verified' | 'rejected') => {
        router.post(
            `/merchant/analytics/${id}/verify`,
            { decision },
            { preserveScroll: true },
        );
    };

    return (
        <MerchantLayout activeItem="/merchant/analytics">
            <Head title="Verifikasi Analitik Kreator - FoodFluence" />

            <div className="mx-auto max-w-4xl p-4 sm:p-6 lg:p-8">
                <header className="mb-6">
                    <h1 className="text-2xl font-bold text-[#0F172A]">
                        Verifikasi Performa Konten
                    </h1>
                    <p className="mt-1 text-sm text-[#475569]">
                        Data views/likes/comments/shares dilaporkan kreator.
                        Verifikasi agar analytics dianggap sah.
                    </p>
                </header>

                {reports.length === 0 ? (
                    <Card className="rounded-2xl border-dashed border-[#E2E8F0] p-12 text-center">
                        <p className="font-semibold text-[#0F172A]">
                            Belum ada laporan
                        </p>
                        <p className="mt-1 text-sm text-[#64748B]">
                            Laporan muncul setelah kreator mengirim data
                            performa konten.
                        </p>
                    </Card>
                ) : (
                    <div className="space-y-4">
                        {reports.map((report) => (
                            <Card
                                key={report.id}
                                className="rounded-2xl border-[#E2E8F0]"
                            >
                                <CardContent className="p-5">
                                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                                        <div>
                                            <p className="flex items-center gap-2 text-sm font-bold text-[#0F172A]">
                                                {report.campaign_name}
                                                <Badge
                                                    className={`${badgeStyle[report.verification_status] ?? ''} text-[10px] font-bold`}
                                                >
                                                    {report.verification_status.toUpperCase()}
                                                </Badge>
                                            </p>
                                            <p className="mt-0.5 text-xs text-[#64748B]">
                                                @{report.creator_name} ·{' '}
                                                {report.platform} ·{' '}
                                                {report.reported_at
                                                    ? new Date(
                                                          report.reported_at,
                                                      ).toLocaleDateString(
                                                          'id-ID',
                                                      )
                                                    : '-'}
                                            </p>
                                            <p className="mt-2 text-xs text-[#475569]">
                                                {report.views.toLocaleString(
                                                    'id-ID',
                                                )}{' '}
                                                views · {report.likes} likes ·{' '}
                                                {report.comments} komentar ·{' '}
                                                {report.shares} share
                                            </p>
                                        </div>
                                        <a
                                            href={report.content_url}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="flex items-center gap-1 self-start text-xs text-[#059669]"
                                        >
                                            <ExternalLink className="h-3.5 w-3.5" />{' '}
                                            Buka konten
                                        </a>
                                    </div>

                                    {report.verification_status ===
                                        'pending' && (
                                        <div className="mt-4 flex gap-2">
                                            <Button
                                                onClick={() =>
                                                    decide(
                                                        report.id,
                                                        'verified',
                                                    )
                                                }
                                                className="h-9 rounded-xl bg-[#059669] text-sm font-semibold hover:bg-[#047857]"
                                            >
                                                <CheckCircle2 className="mr-1.5 h-4 w-4" />{' '}
                                                Verifikasi
                                            </Button>
                                            <Button
                                                variant="outline"
                                                onClick={() =>
                                                    decide(
                                                        report.id,
                                                        'rejected',
                                                    )
                                                }
                                                className="h-9 rounded-xl border-[#FECACA] text-sm font-semibold text-[#B91C1C] hover:bg-[#FEF2F2]"
                                            >
                                                <XCircle className="mr-1.5 h-4 w-4" />{' '}
                                                Tolak
                                            </Button>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}
            </div>
        </MerchantLayout>
    );
}
