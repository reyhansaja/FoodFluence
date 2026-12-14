import { Form, Head } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
    FileText,
    TrendingUp,
    Users,
    Building2,
    DollarSign,
    Calendar,
    Download,
} from 'lucide-react';
import AdminLayout from '@/layouts/admin-layout';

type DailyStat = {
    date: string;
    new_users: number;
    new_campaigns: number;
    redemptions: number;
    revenue: number;
};

type Props = {
    stats: {
        total_users: number;
        total_merchants: number;
        total_creators: number;
        total_campaigns: number;
        active_campaigns: number;
        total_coupons: number;
        total_revenue: number;
        total_commissions: number;
    };
    daily_stats: DailyStat[];
    filters: { period: string };
};

export default function AdminReports({ stats, daily_stats, filters }: Props) {
    return (
        <AdminLayout activeItem="/admin/reports">
            <Head title="Laporan & Audit - Panel Admin" />

            <div className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
                <header className="mb-6 flex flex-col justify-between gap-4 sm:mb-8 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">Laporan & Audit Sistem</h1>
                        <p className="mt-1 text-sm text-[#475569]">
                            Analisis pertumbuhan platform, pendapatan, dan aktivitas transaksi
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                        <Form method="get" className="flex items-center gap-2">
                            <select
                                name="period"
                                defaultValue={filters.period}
                                onChange={(e) => e.currentTarget.form?.requestSubmit()}
                                className="h-10 rounded-xl border border-[#E2E8F0] bg-white px-3 text-sm font-medium text-[#475569]"
                            >
                                <option value="7">7 Hari Terakhir</option>
                                <option value="30">30 Hari Terakhir</option>
                                <option value="90">90 Hari Terakhir</option>
                            </select>
                        </Form>
                        <Button
                            onClick={() => window.print()}
                            variant="outline"
                            className="h-10 rounded-xl border-[#E2E8F0]"
                        >
                            <Download className="mr-2 h-4 w-4" /> Ekspor Laporan
                        </Button>
                    </div>
                </header>

                {/* Financial Overview Cards */}
                <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <Card className="rounded-2xl border-[#E2E8F0] bg-white shadow-sm">
                        <CardContent className="p-5">
                            <div className="flex items-center gap-4">
                                <div className="rounded-xl bg-[#ECFDF5] p-3 text-[#059669]">
                                    <DollarSign className="h-6 w-6" />
                                </div>
                                <div>
                                    <p className="text-sm font-semibold text-[#475569] uppercase tracking-wider">
                                        Total Pendapatan
                                    </p>
                                    <h3 className="text-2xl font-bold text-[#0F172A] tabular-nums">
                                        Rp {stats.total_revenue.toLocaleString('id-ID')}
                                    </h3>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="rounded-2xl border-[#E2E8F0] bg-white shadow-sm">
                        <CardContent className="p-5">
                            <div className="flex items-center gap-4">
                                <div className="rounded-xl bg-[#FEF3C7] p-3 text-[#D97706]">
                                    <TrendingUp className="h-6 w-6" />
                                </div>
                                <div>
                                    <p className="text-sm font-semibold text-[#475569] uppercase tracking-wider">
                                        Total Komisi Platform
                                    </p>
                                    <h3 className="text-2xl font-bold text-[#0F172A] tabular-nums">
                                        Rp {stats.total_commissions.toLocaleString('id-ID')}
                                    </h3>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="rounded-2xl border-[#E2E8F0] bg-white shadow-sm">
                        <CardContent className="p-5">
                            <div className="flex items-center gap-4">
                                <div className="rounded-xl bg-[#F5F3FF] p-3 text-[#7C3AED]">
                                    <FileText className="h-6 w-6" />
                                </div>
                                <div>
                                    <p className="text-sm font-semibold text-[#475569] uppercase tracking-wider">
                                        Total Campaign
                                    </p>
                                    <h3 className="text-2xl font-bold text-[#0F172A] tabular-nums">
                                        {stats.total_campaigns} <span className="text-xs font-normal text-[#64748B]">({stats.active_campaigns} aktif)</span>
                                    </h3>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="rounded-2xl border-[#E2E8F0] bg-white shadow-sm">
                        <CardContent className="p-5">
                            <div className="flex items-center gap-4">
                                <div className="rounded-xl bg-[#F1F5F9] p-3 text-[#475569]">
                                    <Users className="h-6 w-6" />
                                </div>
                                <div>
                                    <p className="text-sm font-semibold text-[#475569] uppercase tracking-wider">
                                        Total Pengguna
                                    </p>
                                    <h3 className="text-2xl font-bold text-[#0F172A] tabular-nums">
                                        {stats.total_users} <span className="text-xs font-normal text-[#64748B]">({stats.total_merchants} M, {stats.total_creators} C)</span>
                                    </h3>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Daily Activity Table / Audit Trail */}
                <Card className="rounded-2xl border-[#E2E8F0] bg-white shadow-sm">
                    <CardHeader className="border-b border-[#E2E8F0] pb-4">
                        <CardTitle className="flex items-center gap-2 text-base">
                            <Calendar className="h-5 w-5 text-[#059669]" />
                            Log Aktivitas & Pertumbuhan Harian ({filters.period} Hari Terakhir)
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[720px] text-left">
                                <thead>
                                    <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[10px] font-bold tracking-widest text-[#64748B] uppercase">
                                        <th className="px-6 py-4">Tanggal</th>
                                        <th className="px-6 py-4">Pengguna Baru</th>
                                        <th className="px-6 py-4">Campaign Baru</th>
                                        <th className="px-6 py-4">Klaim Kupon</th>
                                        <th className="px-6 py-4">Pendapatan Harian</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#E2E8F0]">
                                    {daily_stats.length === 0 ? (
                                        <tr>
                                            <td colSpan={5} className="px-6 py-10 text-center text-sm text-[#64748B]">
                                                Tidak ada aktivitas pada periode ini.
                                            </td>
                                        </tr>
                                    ) : daily_stats.map((day) => (
                                        <tr key={day.date} className="transition-colors hover:bg-[#F8FAFC]/60">
                                            <td className="px-6 py-4 font-semibold text-[#0F172A]">
                                                {new Date(day.date).toLocaleDateString('id-ID', {
                                                    weekday: 'long',
                                                    day: 'numeric',
                                                    month: 'short',
                                                    year: 'numeric',
                                                })}
                                            </td>
                                            <td className="px-6 py-4">
                                                <Badge className="bg-[#F1F5F9] text-[#475569] border-[#E2E8F0]">
                                                    +{day.new_users} user
                                                </Badge>
                                            </td>
                                            <td className="px-6 py-4 text-sm text-[#475569]">
                                                +{day.new_campaigns} campaign
                                            </td>
                                            <td className="px-6 py-4 text-sm text-[#475569]">
                                                {day.redemptions} klaim
                                            </td>
                                            <td className="px-6 py-4 font-semibold text-[#059669]">
                                                Rp {day.revenue.toLocaleString('id-ID')}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AdminLayout>
    );
}