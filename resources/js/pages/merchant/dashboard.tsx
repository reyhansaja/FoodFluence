import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Plus,
    Wallet,
    TicketCheck,
    TrendingUp,
    Zap,
    ArrowRight,
    Filter,
    BarChart3,
    Activity,
} from 'lucide-react';
import MerchantLayout from '@/layouts/merchant-layout';
import { campaignStatusClass, rupiah } from '@/types/merchant';
import { FormEvent, useState } from 'react';

type Stats = {
    total_sales: number;
    total_campaigns: number;
    active_campaigns: number;
    coupons_redeemed: number;
    total_spend: number;
    total_refund: number;
    total_commission: number;
    total_profit: number;
    roi_percent: number;
    escrow_balance: number;
    pending_payment: number;
};

type Props = {
    merchant: { brand_name: string; category: string; area: string };
    stats: Stats;
    series: { date: string; sales: number; redeemed: number }[];
    coupon_analytics: { claimed: number; redeemed: number };
    campaign_performance: {
        id: number;
        name: string;
        status: string;
        redeemed: number;
        quota: number;
        sales: number;
        spend: number;
        profit: number;
        roi_percent: number;
    }[];
    activities: {
        id: number;
        type: string;
        description: string;
        at: string | null;
    }[];
    campaigns: { id: number; name: string; status: string }[];
    filters: {
        starts_at?: string | null;
        ends_at?: string | null;
        campaign_id?: number | string | null;
        status?: string | null;
    };
};

const statCards = [
    {
        key: 'total_sales',
        label: 'Total Penjualan',
        icon: TrendingUp,
        tone: 'bg-[#ECFDF5] text-[#059669]',
        format: 'currency',
    },
    {
        key: 'total_campaigns',
        label: 'Total Kampanye',
        icon: Zap,
        tone: 'bg-[#F1F5F9] text-[#475569]',
        format: 'number',
    },
    {
        key: 'active_campaigns',
        label: 'Kampanye Aktif',
        icon: Zap,
        tone: 'bg-[#FFFBEB] text-[#D97706]',
        format: 'number',
    },
    {
        key: 'coupons_redeemed',
        label: 'Kupon Redeemed',
        icon: TicketCheck,
        tone: 'bg-[#EFF6FF] text-[#2563EB]',
        format: 'number',
    },
    {
        key: 'total_spend',
        label: 'Total Pengeluaran',
        icon: Wallet,
        tone: 'bg-[#F8FAFC] text-[#0F172A]',
        format: 'currency',
    },
    {
        key: 'total_profit',
        label: 'Total Profit Estimasi',
        icon: TrendingUp,
        tone: 'bg-[#ECFDF5] text-[#059669]',
        format: 'currency',
    },
    {
        key: 'roi_percent',
        label: 'ROI',
        icon: BarChart3,
        tone: 'bg-[#FFF7ED] text-[#EA580C]',
        format: 'percent',
    },
    {
        key: 'escrow_balance',
        label: 'Saldo Escrow',
        icon: Wallet,
        tone: 'bg-[#EFF6FF] text-[#2563EB]',
        format: 'currency',
    },
] as const;

export default function MerchantDashboard({
    merchant,
    stats,
    series,
    coupon_analytics,
    campaign_performance,
    activities,
    campaigns,
    filters,
}: Props) {
    const [form, setForm] = useState({
        starts_at: filters.starts_at ?? '',
        ends_at: filters.ends_at ?? '',
        campaign_id: filters.campaign_id ? String(filters.campaign_id) : '',
        status: filters.status ?? '',
    });

    const maxSales = Math.max(1, ...series.map((row) => row.sales));

    const submit = (event: FormEvent) => {
        event.preventDefault();
        router.get('/merchant/dashboard', form, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    return (
        <MerchantLayout activeItem="/merchant/dashboard">
            <Head title="Ringkasan Dasbor - FoodFluence" />

            <div className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
                <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                        <div className="mb-1 flex items-center gap-2">
                            <h1 className="text-2xl font-bold text-[#0F172A]">
                                {merchant.brand_name}
                            </h1>
                            <span className="rounded-full border border-[#059669]/20 bg-[#ECFDF5] px-2 py-0.5 text-[10px] font-bold tracking-wider text-[#059669] uppercase">
                                {merchant.category}
                            </span>
                        </div>
                        <p className="text-sm text-[#475569]">
                            {merchant.area} · Ringkasan performa kampanye dan
                            transaksi merchant Anda.
                        </p>
                    </div>
                    <Link href="/merchant/campaigns/create">
                        <Button className="h-11 rounded-xl bg-[#EA580C] px-6 shadow-sm hover:bg-[#C2410C]">
                            <Plus className="mr-2 h-4 w-4" /> Buat Kampanye Baru
                        </Button>
                    </Link>
                </header>

                <form
                    onSubmit={submit}
                    className="mb-8 grid grid-cols-1 gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-sm md:grid-cols-5"
                >
                    <div>
                        <Label
                            htmlFor="starts_at"
                            className="text-[11px] font-semibold tracking-wider text-[#475569] uppercase"
                        >
                            Dari Tanggal
                        </Label>
                        <Input
                            id="starts_at"
                            type="date"
                            value={form.starts_at}
                            onChange={(e) =>
                                setForm({ ...form, starts_at: e.target.value })
                            }
                            className="mt-1 h-10"
                        />
                    </div>
                    <div>
                        <Label
                            htmlFor="ends_at"
                            className="text-[11px] font-semibold tracking-wider text-[#475569] uppercase"
                        >
                            Sampai Tanggal
                        </Label>
                        <Input
                            id="ends_at"
                            type="date"
                            value={form.ends_at}
                            onChange={(e) =>
                                setForm({ ...form, ends_at: e.target.value })
                            }
                            className="mt-1 h-10"
                        />
                    </div>
                    <div>
                        <Label
                            htmlFor="campaign_id"
                            className="text-[11px] font-semibold tracking-wider text-[#475569] uppercase"
                        >
                            Kampanye
                        </Label>
                        <select
                            id="campaign_id"
                            value={form.campaign_id}
                            onChange={(e) =>
                                setForm({
                                    ...form,
                                    campaign_id: e.target.value,
                                })
                            }
                            className="mt-1 h-10 w-full rounded-md border border-[#E2E8F0] bg-white px-3 text-sm"
                        >
                            <option value="">Semua kampanye</option>
                            {campaigns.map((campaign) => (
                                <option key={campaign.id} value={campaign.id}>
                                    {campaign.name}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <Label
                            htmlFor="status"
                            className="text-[11px] font-semibold tracking-wider text-[#475569] uppercase"
                        >
                            Status
                        </Label>
                        <select
                            id="status"
                            value={form.status}
                            onChange={(e) =>
                                setForm({ ...form, status: e.target.value })
                            }
                            className="mt-1 h-10 w-full rounded-md border border-[#E2E8F0] bg-white px-3 text-sm"
                        >
                            <option value="">Semua status</option>
                            <option value="DRAFT">DRAFT</option>
                            <option value="PENDING_APPROVAL">
                                PENDING_APPROVAL
                            </option>
                            <option value="PENDING_PAYMENT">
                                PENDING_PAYMENT
                            </option>
                            <option value="ACTIVE">ACTIVE</option>
                            <option value="COMPLETED">COMPLETED</option>
                            <option value="CANCELLED">CANCELLED</option>
                        </select>
                    </div>
                    <div className="flex items-end gap-2">
                        <Button
                            type="submit"
                            className="h-10 flex-1 rounded-xl bg-[#059669] font-semibold hover:bg-[#047857]"
                        >
                            <Filter className="mr-2 h-4 w-4" /> Terapkan
                        </Button>
                        <Link href="/merchant/dashboard">
                            <Button
                                type="button"
                                variant="outline"
                                className="h-10 rounded-xl"
                            >
                                Reset
                            </Button>
                        </Link>
                    </div>
                </form>

                <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {statCards.map((card) => {
                        const Icon = card.icon;
                        const value = stats[card.key];
                        const display =
                            card.format === 'currency'
                                ? rupiah(Number(value))
                                : card.format === 'percent'
                                  ? `${Number(value).toFixed(1)}%`
                                  : String(value);

                        return (
                            <Card
                                key={card.key}
                                className="rounded-2xl border-[#E2E8F0] bg-white shadow-sm"
                            >
                                <CardContent className="p-5">
                                    <div
                                        className={`mb-4 inline-flex rounded-lg p-2 ${card.tone}`}
                                    >
                                        <Icon className="h-5 w-5" />
                                    </div>
                                    <p className="mb-1 text-xs font-semibold tracking-wider text-[#475569] uppercase">
                                        {card.label}
                                    </p>
                                    <h3 className="text-2xl font-bold text-[#0F172A] tabular-nums">
                                        {display}
                                    </h3>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>

                <div className="mb-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
                    <Card className="rounded-2xl border-[#E2E8F0] bg-white shadow-sm lg:col-span-2">
                        <CardContent className="p-6">
                            <div className="mb-6 flex items-center justify-between">
                                <h2 className="font-bold text-[#0F172A]">
                                    Sales Overview
                                </h2>
                                <span className="text-xs text-[#64748B]">
                                    {series.length} hari terakhir
                                </span>
                            </div>
                            {series.length === 0 ? (
                                <p className="py-16 text-center text-sm text-[#64748B]">
                                    Belum ada data penjualan.
                                </p>
                            ) : (
                                <div className="flex h-52 items-end gap-1 overflow-hidden">
                                    {series.map((row) => (
                                        <div
                                            key={row.date}
                                            className="group relative flex h-full flex-1 items-end"
                                            title={`${row.date}: ${rupiah(row.sales)} (${row.redeemed} kupon)`}
                                        >
                                            <div
                                                className="w-full rounded-t bg-[#059669]/80 transition-all group-hover:bg-[#059669]"
                                                style={{
                                                    height: `${Math.max(3, (row.sales / maxSales) * 100)}%`,
                                                }}
                                            />
                                        </div>
                                    ))}
                                </div>
                            )}
                            <div className="mt-3 flex justify-between text-[10px] text-[#94A3B8]">
                                <span>{series[0]?.date}</span>
                                <span>{series[series.length - 1]?.date}</span>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="rounded-2xl border-[#E2E8F0] bg-white shadow-sm">
                        <CardContent className="p-6">
                            <h2 className="mb-6 font-bold text-[#0F172A]">
                                Coupon Analytics
                            </h2>
                            <div className="space-y-5">
                                <div>
                                    <div className="mb-1 flex justify-between text-xs font-semibold text-[#475569]">
                                        <span>Kupon Diklaim</span>
                                        <span>{coupon_analytics.claimed}</span>
                                    </div>
                                    <div className="h-2.5 overflow-hidden rounded-full bg-[#E2E8F0]">
                                        <div
                                            className="h-full rounded-full bg-[#2563EB]"
                                            style={{
                                                width:
                                                    coupon_analytics.claimed > 0
                                                        ? '100%'
                                                        : '0%',
                                            }}
                                        />
                                    </div>
                                </div>
                                <div>
                                    <div className="mb-1 flex justify-between text-xs font-semibold text-[#475569]">
                                        <span>Kupon Digunakan</span>
                                        <span>{coupon_analytics.redeemed}</span>
                                    </div>
                                    <div className="h-2.5 overflow-hidden rounded-full bg-[#E2E8F0]">
                                        <div
                                            className="h-full rounded-full bg-[#059669]"
                                            style={{
                                                width:
                                                    coupon_analytics.claimed ===
                                                    0
                                                        ? '0%'
                                                        : `${Math.min(100, (coupon_analytics.redeemed / coupon_analytics.claimed) * 100)}%`,
                                            }}
                                        />
                                    </div>
                                </div>
                            </div>
                            <div className="mt-6 rounded-xl bg-[#F8FAFC] p-4 text-xs text-[#475569]">
                                Konversi klaim → kunjungan kasir:{' '}
                                <strong className="text-[#0F172A]">
                                    {coupon_analytics.claimed === 0
                                        ? 0
                                        : Math.round(
                                              (coupon_analytics.redeemed /
                                                  coupon_analytics.claimed) *
                                                  100,
                                          )}
                                    %
                                </strong>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                    <div className="space-y-6 lg:col-span-2">
                        <Card className="overflow-hidden rounded-2xl border-[#E2E8F0] bg-white shadow-sm">
                            <div className="flex items-center justify-between border-b border-[#E2E8F0] p-6">
                                <h2 className="font-bold text-[#0F172A]">
                                    Campaign Performance & ROI
                                </h2>
                                <Link href="/merchant/campaigns">
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        className="font-semibold text-[#059669] hover:bg-[#ECFDF5]"
                                    >
                                        Lihat Semua
                                    </Button>
                                </Link>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[10px] font-bold tracking-widest text-[#64748B] uppercase">
                                            <th className="px-6 py-4">
                                                Kampanye
                                            </th>
                                            <th className="px-6 py-4">Kupon</th>
                                            <th className="px-6 py-4">
                                                Penjualan
                                            </th>
                                            <th className="px-6 py-4">Biaya</th>
                                            <th className="px-6 py-4">ROI</th>
                                            <th className="px-6 py-4">
                                                Status
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-[#E2E8F0]">
                                        {campaign_performance.length === 0 && (
                                            <tr>
                                                <td
                                                    colSpan={6}
                                                    className="px-6 py-10 text-center text-sm text-[#64748B]"
                                                >
                                                    Belum ada kampanye. Buat
                                                    kampanye pertama Anda.
                                                </td>
                                            </tr>
                                        )}
                                        {campaign_performance.map(
                                            (campaign) => (
                                                <tr
                                                    key={campaign.id}
                                                    className="transition-colors hover:bg-[#F8FAFC]/60"
                                                >
                                                    <td className="px-6 py-4 text-sm font-semibold text-[#0F172A]">
                                                        {campaign.name}
                                                    </td>
                                                    <td className="px-6 py-4 text-sm text-[#475569] tabular-nums">
                                                        {campaign.redeemed}/
                                                        {campaign.quota}
                                                    </td>
                                                    <td className="px-6 py-4 text-sm text-[#475569] tabular-nums">
                                                        {rupiah(campaign.sales)}
                                                    </td>
                                                    <td className="px-6 py-4 text-sm text-[#475569] tabular-nums">
                                                        {rupiah(campaign.spend)}
                                                    </td>
                                                    <td
                                                        className={`px-6 py-4 text-sm font-bold tabular-nums ${campaign.roi_percent >= 0 ? 'text-[#059669]' : 'text-[#EF4444]'}`}
                                                    >
                                                        {campaign.roi_percent.toFixed(
                                                            1,
                                                        )}
                                                        %
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <Badge
                                                            className={`text-[10px] font-bold ${campaignStatusClass(campaign.status)}`}
                                                        >
                                                            {campaign.status}
                                                        </Badge>
                                                    </td>
                                                </tr>
                                            ),
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </Card>

                        <Card className="rounded-2xl border-[#E2E8F0] bg-white shadow-sm">
                            <CardContent className="p-6">
                                <h2 className="mb-4 flex items-center gap-2 font-bold text-[#0F172A]">
                                    <Activity className="h-4 w-4 text-[#059669]" />{' '}
                                    Aktivitas Terbaru
                                </h2>
                                <div className="space-y-4">
                                    {activities.length === 0 && (
                                        <p className="text-sm text-[#64748B]">
                                            Belum ada aktivitas.
                                        </p>
                                    )}
                                    {activities.map((activity) => (
                                        <div
                                            key={activity.id}
                                            className="flex items-start gap-3 border-l-2 border-[#E2E8F0] pl-4"
                                        >
                                            <div>
                                                <p className="text-sm text-[#0F172A]">
                                                    {activity.description}
                                                </p>
                                                <p className="mt-0.5 text-[11px] text-[#64748B]">
                                                    {activity.at
                                                        ? new Date(
                                                              activity.at,
                                                          ).toLocaleString(
                                                              'id-ID',
                                                          )
                                                        : '-'}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    <div className="space-y-6">
                        <div className="relative overflow-hidden rounded-2xl bg-[#059669] p-6 text-white shadow-lg">
                            <div className="relative z-10">
                                <h3 className="mb-2 text-lg leading-tight font-bold">
                                    Optimalkan Margin dengan AI
                                </h3>
                                <p className="mb-4 text-sm text-white/80">
                                    Hitung BEP dan ROI sebelum membuka lowongan
                                    kampanye.
                                </p>
                                <Link
                                    href="/merchant/ai-calculator"
                                    className="block"
                                >
                                    <Button className="h-10 w-full rounded-xl border-0 bg-white font-bold text-[#059669] shadow-sm hover:bg-[#F8FAFC]">
                                        Coba Kalkulator ROI
                                    </Button>
                                </Link>
                            </div>
                            <div className="absolute -right-8 -bottom-8 h-32 w-32 rounded-full bg-white/10" />
                        </div>

                        <Card className="rounded-2xl border-[#E2E8F0] bg-white shadow-sm">
                            <CardContent className="p-6">
                                <h3 className="mb-3 font-bold text-[#0F172A]">
                                    Pintasan
                                </h3>
                                <div className="space-y-2">
                                    <Link
                                        href="/merchant/applications"
                                        className="flex items-center justify-between rounded-xl border border-[#E2E8F0] px-4 py-3 text-sm font-semibold text-[#475569] transition hover:border-[#059669] hover:bg-[#ECFDF5] hover:text-[#059669]"
                                    >
                                        Seleksi pengajuan influencer{' '}
                                        <ArrowRight className="h-4 w-4" />
                                    </Link>
                                    <Link
                                        href="/merchant/finance"
                                        className="flex items-center justify-between rounded-xl border border-[#E2E8F0] px-4 py-3 text-sm font-semibold text-[#475569] transition hover:border-[#2563EB] hover:bg-[#EFF6FF] hover:text-[#2563EB]"
                                    >
                                        Riwayat transaksi & refund{' '}
                                        <ArrowRight className="h-4 w-4" />
                                    </Link>
                                    <Link
                                        href="/merchant/settings"
                                        className="flex items-center justify-between rounded-xl border border-[#E2E8F0] px-4 py-3 text-sm font-semibold text-[#475569] transition hover:border-[#EA580C] hover:bg-[#FFF7ED] hover:text-[#EA580C]"
                                    >
                                        Profil & rekening bank{' '}
                                        <ArrowRight className="h-4 w-4" />
                                    </Link>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </MerchantLayout>
    );
}
