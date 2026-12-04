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

export default function CreatorApplications({ applications }: { applications: Paginated<Application> }) {
    const withdraw = (id: number) => {
        if (confirm('Batalkan pengajuan ini?')) {
            router.post(`/creator/applications/${id}/withdraw`, {}, { preserveScroll: true });
        }
    };

    return (
        <CreatorLayout activeItem="/creator/marketplace">
            <Head title="Pengajuan Saya - FoodFluence" />

            <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto w-full">
                <Link href="/creator/marketplace" className="inline-flex items-center text-sm text-[#64748B] hover:text-[#059669] mb-4">
                    <ArrowLeft className="w-4 h-4 mr-1" /> Kembali ke bursa kampanye
                </Link>

                <h1 className="text-2xl font-bold text-[#0F172A] mb-1">Pengajuan Saya</h1>
                <p className="text-sm text-[#475569] mb-6">{applications.total} pengajuan tercatat.</p>

                {applications.data.length === 0 ? (
                    <Card className="border-dashed border-[#E2E8F0] rounded-2xl p-12 text-center">
                        <p className="font-semibold text-[#0F172A]">Belum ada pengajuan</p>
                        <p className="text-sm text-[#64748B] mt-1">Buka bursa kampanye dan ajukan diri ke kampanye yang cocok.</p>
                    </Card>
                ) : (
                    <div className="space-y-4">
                        {applications.data.map((app) => (
                            <Card key={app.id} className="border-[#E2E8F0] shadow-sm rounded-2xl">
                                <CardContent className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                    <div>
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <h2 className="font-bold text-[#0F172A]">{app.campaign_name}</h2>
                                            <Badge className={`${statusStyle[app.status] ?? 'bg-[#F1F5F9] text-[#475569]'} text-[10px] font-bold`}>
                                                {app.status.toUpperCase()}
                                            </Badge>
                                        </div>
                                        <p className="text-xs text-[#059669] font-bold mt-0.5">{app.brand_name} · {app.city}</p>
                                        <p className="text-xs text-[#475569] mt-1">
                                            DP {rupiah(app.proposed_dp)} · Komisi {rupiah(app.proposed_commission)}/scan
                                        </p>
                                    </div>
                                    <div className="flex gap-2">
                                        <Link href={`/creator/marketplace/${app.campaign_id}`}>
                                            <Button variant="outline" className="rounded-xl h-10 border-[#E2E8F0] text-sm">Detail</Button>
                                        </Link>
                                        {app.status === 'pending' && (
                                            <Button
                                                variant="outline"
                                                onClick={() => withdraw(app.id)}
                                                className="rounded-xl h-10 border-[#FECACA] text-[#B91C1C] hover:bg-[#FEF2F2] text-sm"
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
        </CreatorLayout>
    );
}
