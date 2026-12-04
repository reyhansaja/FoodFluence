import { Head, Link } from '@inertiajs/react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Wallet, Video, CheckCircle2, Eye, Ticket, TrendingUp } from 'lucide-react';
import CreatorLayout from '@/layouts/creator-layout';

interface Job {
    id: number;
    menu_name: string;
    brand_name: string | null;
    city: string | null;
    status: string;
    coupons_redeemed: number;
    coupon_quota: number;
    earnings: number;
    starts_at: string | null;
}

interface Props {
    creator: { username: string; city: string; base_dp_rate: number };
    stats: {
        total_campaigns: number;
        active_campaigns: number;
        completed_campaigns: number;
        total_views: number;
        coupons_claimed: number;
        coupons_redeemed: number;
        conversion_rate: number;
        total_earnings: number;
        available_balance: number;
    };
    jobs: Job[];
    monthlyEarnings: { month: string; amount: number }[];
}

const rupiah = (value: number) => `Rp ${Number(value).toLocaleString('id-ID')}`;

export default function CreatorDashboard({ creator, stats, jobs, monthlyEarnings }: Props) {
    const maxEarning = Math.max(1, ...monthlyEarnings.map((row) => row.amount));

    return (
        <CreatorLayout activeItem="/creator/dashboard">
            <Head title="Dasbor Kreator - FoodFluence" />

            <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto">
                <header className="mb-6">
                    <h1 className="text-2xl font-bold text-[#0F172A]">Halo, @{creator.username}</h1>
                    <p className="text-sm text-[#475569] mt-1">{creator.city} · rate card {rupiah(creator.base_dp_rate)}</p>
                </header>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                    <Card className="rounded-2xl border-[#E2E8F0]">
                        <CardContent className="p-4">
                            <p className="text-[11px] uppercase text-[#64748B] font-semibold flex items-center gap-1"><Wallet className="w-3.5 h-3.5" /> Saldo tersedia</p>
                            <p className="text-xl font-bold text-[#059669] mt-1">{rupiah(stats.available_balance)}</p>
                        </CardContent>
                    </Card>
                    <Card className="rounded-2xl border-[#E2E8F0]">
                        <CardContent className="p-4">
                            <p className="text-[11px] uppercase text-[#64748B] font-semibold flex items-center gap-1"><TrendingUp className="w-3.5 h-3.5" /> Total pendapatan</p>
                            <p className="text-xl font-bold text-[#0F172A] mt-1">{rupiah(stats.total_earnings)}</p>
                        </CardContent>
                    </Card>
                    <Card className="rounded-2xl border-[#E2E8F0]">
                        <CardContent className="p-4">
                            <p className="text-[11px] uppercase text-[#64748B] font-semibold flex items-center gap-1"><Ticket className="w-3.5 h-3.5" /> Kupon dipakai</p>
                            <p className="text-xl font-bold text-[#0F172A] mt-1">{stats.coupons_redeemed}/{stats.coupons_claimed}</p>
                            <p className="text-[11px] text-[#64748B] mt-0.5">konversi {stats.conversion_rate}%</p>
                        </CardContent>
                    </Card>
                    <Card className="rounded-2xl border-[#E2E8F0]">
                        <CardContent className="p-4">
                            <p className="text-[11px] uppercase text-[#64748B] font-semibold flex items-center gap-1"><Eye className="w-3.5 h-3.5" /> Total views</p>
                            <p className="text-xl font-bold text-[#0F172A] mt-1">{stats.total_views.toLocaleString('id-ID')}</p>
                        </CardContent>
                    </Card>
                </div>

                <div className="grid grid-cols-3 gap-4 mb-8">
                    <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 text-center">
                        <p className="text-2xl font-bold text-[#0F172A]">{stats.total_campaigns}</p>
                        <p className="text-xs text-[#64748B]">Total kampanye</p>
                    </div>
                    <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 text-center">
                        <p className="text-2xl font-bold text-[#059669]">{stats.active_campaigns}</p>
                        <p className="text-xs text-[#64748B]">Berjalan</p>
                    </div>
                    <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 text-center">
                        <p className="text-2xl font-bold text-[#0F172A]">{stats.completed_campaigns}</p>
                        <p className="text-xs text-[#64748B]">Selesai</p>
                    </div>
                </div>

                <Card className="rounded-2xl border-[#E2E8F0] mb-8">
                    <CardContent className="p-5">
                        <h2 className="font-bold text-[#0F172A] mb-4">Pendapatan per bulan</h2>
                        {monthlyEarnings.length === 0 ? (
                            <p className="text-sm text-[#64748B]">Belum ada pendapatan tercatat.</p>
                        ) : (
                            <div className="flex items-end gap-4 h-40">
                                {monthlyEarnings.map((row) => (
                                    <div key={row.month} className="flex-1 flex flex-col items-center gap-2">
                                        <div
                                            className="w-full bg-[#059669] rounded-t-lg"
                                            style={{ height: `${Math.max(6, (row.amount / maxEarning) * 120)}px` }}
                                            title={rupiah(row.amount)}
                                        />
                                        <span className="text-[10px] text-[#64748B]">{row.month}</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>

                <Card className="rounded-2xl border-[#E2E8F0]">
                    <CardContent className="p-5">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="font-bold text-[#0F172A] flex items-center gap-2"><Video className="w-4 h-4" /> Riwayat pekerjaan</h2>
                            <Link href="/creator/marketplace">
                                <Button variant="outline" className="rounded-xl border-[#E2E8F0] text-sm">Cari kampanye</Button>
                            </Link>
                        </div>

                        {jobs.length === 0 ? (
                            <p className="text-sm text-[#64748B]">Belum ada kampanye yang diterima. Ajukan diri di bursa kampanye.</p>
                        ) : (
                            <div className="divide-y divide-[#E2E8F0]">
                                {jobs.map((job) => (
                                    <div key={job.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                        <div>
                                            <p className="font-semibold text-[#0F172A] text-sm flex items-center gap-2">
                                                {job.menu_name}
                                                <Badge className="bg-[#F1F5F9] text-[#475569] text-[10px] font-bold">{job.status.replace('_', ' ')}</Badge>
                                            </p>
                                            <p className="text-xs text-[#64748B]">{job.brand_name} · {job.city}</p>
                                        </div>
                                        <div className="text-right text-xs">
                                            <p className="font-semibold text-[#0F172A]">{job.coupons_redeemed}/{job.coupon_quota} kupon</p>
                                            <p className="text-[#059669] flex items-center justify-end gap-1"><CheckCircle2 className="w-3 h-3" /> {rupiah(job.earnings)}</p>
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
