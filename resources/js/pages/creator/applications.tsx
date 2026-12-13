import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft } from 'lucide-react';
import CreatorLayout from '@/layouts/creator-layout';

interface Application {
    id: number;
    campaign_id: number;
    campaign_name: string;
    brand_name: string;
    city: string;
    proposed_dp: number;
    proposed_commission: number;
    status: string;
    created_at: string | null;
}

interface Paginated<T> {
    data: T[];
    links: { url: string | null; label: string; active: boolean }[];
    total: number;
}

const rupiah = (value: number) => `Rp ${Number(value).toLocaleString('id-ID')}`;

const statusStyle: Record<string, string> = {
    pending: 'bg-[#FFFBEB] text-[#92400E]',
    accepted: 'bg-[#ECFDF5] text-[#059669]',
    rejected: 'bg-[#FEF2F2] text-[#B91C1C]',
    withdrawn: 'bg-[#F1F5F9] text-[#475569]',
};

export default function CreatorApplications({
    applications,
}: {
    applications: Paginated<Application>;
}) {
    const withdraw = (id: number) => {
        if (confirm('Batalkan pengajuan ini?')) {
            router.post(
                `/creator/applications/${id}/withdraw`,
                {},
                { preserveScroll: true },
            );
        }
    };

    return (
        <CreatorLayout activeItem="/creator/marketplace">
            <Head title="Pengajuan Saya - FoodFluence" />

            <div className="mx-auto w-full max-w-5xl p-4 sm:p-6 lg:p-8">
                <Link
                    href="/creator/marketplace"
                    className="mb-4 inline-flex items-center text-sm text-[#64748B] hover:text-[#059669]"
                >
                    <ArrowLeft className="mr-1 h-4 w-4" /> Kembali ke bursa
                    kampanye
                </Link>

                <h1 className="mb-1 text-2xl font-bold text-[#0F172A]">
                    Pengajuan Saya
                </h1>
                <p className="mb-6 text-sm text-[#475569]">
                    {applications.total} pengajuan tercatat.
                </p>

                {applications.data.length === 0 ? (
                    <Card className="rounded-2xl border-dashed border-[#E2E8F0] p-12 text-center">
                        <p className="font-semibold text-[#0F172A]">
                            Belum ada pengajuan
                        </p>
                        <p className="mt-1 text-sm text-[#64748B]">
                            Buka bursa kampanye dan ajukan diri ke kampanye yang
                            cocok.
                        </p>
                    </Card>
                ) : (
                    <div className="space-y-4">
                        {applications.data.map((app) => (
                            <Card
                                key={app.id}
                                className="rounded-2xl border-[#E2E8F0] shadow-sm"
                            >
                                <CardContent className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
                                    <div>
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h2 className="font-bold text-[#0F172A]">
                                                {app.campaign_name}
                                            </h2>
                                            <Badge
                                                className={`${statusStyle[app.status] ?? 'bg-[#F1F5F9] text-[#475569]'} text-[10px] font-bold`}
                                            >
                                                {app.status.toUpperCase()}
                                            </Badge>
                                        </div>
                                        <p className="mt-0.5 text-xs font-bold text-[#059669]">
                                            {app.brand_name} · {app.city}
                                        </p>
                                        <p className="mt-1 text-xs text-[#475569]">
                                            DP {rupiah(app.proposed_dp)} ·
                                            Komisi{' '}
                                            {rupiah(app.proposed_commission)}
                                            /scan
                                        </p>
                                    </div>
                                    <div className="flex gap-2">
                                        <Link
                                            href={`/creator/marketplace/${app.campaign_id}`}
                                        >
                                            <Button
                                                variant="outline"
                                                className="h-10 rounded-xl border-[#E2E8F0] text-sm"
                                            >
                                                Detail
                                            </Button>
                                        </Link>
                                        {app.status === 'pending' && (
                                            <Button
                                                variant="outline"
                                                onClick={() => withdraw(app.id)}
                                                className="h-10 rounded-xl border-[#FECACA] text-sm text-[#B91C1C] hover:bg-[#FEF2F2]"
                                            >
                                                Batalkan
                                            </Button>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}

                <div className="mt-8 flex flex-wrap justify-center gap-2">
                    {applications.links.map((link, index) =>
                        link.url ? (
                            <Link
                                key={index}
                                href={link.url}
                                className={`rounded-lg border px-3.5 py-2 text-sm ${link.active ? 'border-[#059669] bg-[#059669] text-white' : 'border-[#E2E8F0] bg-white text-[#475569]'}`}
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
            </div>
        </CreatorLayout>
    );
}
