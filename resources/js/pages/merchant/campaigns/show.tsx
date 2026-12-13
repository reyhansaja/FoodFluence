import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
    ArrowLeft,
    Pencil,
    CreditCard,
    Trash2,
    UserCircle,
    TicketCheck,
    FileText,
    Wallet,
    BarChart3,
} from 'lucide-react';
import MerchantLayout from '@/layouts/merchant-layout';
import { campaignStatusClass, rupiah } from '@/types/merchant';

type Props = {
    campaign: {
        id: number;
        menu_name: string;
        description: string | null;
        category: string | null;
        product_photo: string | null;
        slug: string;
        status: string;
        raw_status: string;
        editable: boolean;
        cancelled: boolean;
        menu_price: number;
        hpp_cost: number;
        discount_percent: number;
        min_order_amount: number;
        base_dp: number;
        commission: number;
        platform_fee: number;
        total_budget: number;
        quota: number;
        redeemed: number;
        progress: number;
        starts_at: string | null;
        ends_at: string | null;
        content_deadline: string | null;
        content_count: number;
        bep_coupons: number | null;
        projected_profit: number;
        feasibility: string | null;
        creator: {
            name: string | null;
            username: string | null;
            portfolio_url: string | null;
        } | null;
    };
    applications: {
        id: number;
        name: string | null;
        username: string | null;
        status: string;
        offered_dp: number;
        offered_commission: number;
    }[];
    performance: {
        date: string | null;
        claimed: number;
        redeemed: number;
        sales: number;
    }[];
    transactions: {
        id: number;
        external_id: string;
        type: string;
        amount: number;
        status: string;
        created_at: string | null;
    }[];
    ledger: {
        id: number;
        type: string;
        amount: number;
        status: string;
        at: string | null;
    }[];
    sales: number;
    escrow_balance: number;
    mou: {
        number: string;
        merchant: string;
        creator: string | null;
        content_count: number;
        deadline: string | null;
    };
};

export default function CampaignShow({
    campaign,
    applications,
    performance,
    transactions,
    ledger,
    sales,
    escrow_balance,
    mou,
}: Props) {
    const cancelCampaign = () => {
        if (
            !window.confirm(
                'Batalkan kampanye ini? Pengajuan pending akan ditolak.',
            )
        ) {
            return;
        }

        router.delete(`/merchant/campaigns/${campaign.id}`);
    };

    return (
        <MerchantLayout activeItem="/merchant/campaigns">
            <Head title={`${campaign.menu_name} - FoodFluence`} />

            <div className="mx-auto max-w-6xl p-4 sm:p-6 lg:p-8">
                <nav className="mb-6 flex items-center gap-3">
                    <Link
                        href="/merchant/campaigns"
                        className="rounded-xl border border-[#E2E8F0] p-2 text-[#475569] hover:bg-[#F8FAFC]"
                    >
                        <ArrowLeft className="h-5 w-5" />
                    </Link>
                    <div className="flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                            <h1 className="text-2xl font-bold text-[#0F172A]">
                                {campaign.menu_name}
                            </h1>
                            <Badge
                                className={`border text-xs font-bold ${campaignStatusClass(campaign.status)}`}
                            >
                                {campaign.status}
                            </Badge>
                        </div>
                        <p className="text-sm text-[#475569]">
                            {campaign.category ?? 'Tanpa kategori'} ·{' '}
                            {campaign.description ?? 'Tanpa deskripsi'}
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {campaign.editable && (
                            <Link
                                href={`/merchant/campaigns/${campaign.id}/edit`}
                            >
                                <Button
                                    variant="outline"
                                    className="h-10 rounded-xl"
                                >
                                    <Pencil className="mr-2 h-4 w-4" /> Edit
                                </Button>
                            </Link>
                        )}
                        {campaign.status === 'PENDING_PAYMENT' && (
                            <Link
                                href={`/merchant/campaigns/${campaign.id}/checkout`}
                            >
                                <Button className="h-10 rounded-xl bg-[#059669] hover:bg-[#047857]">
                                    <CreditCard className="mr-2 h-4 w-4" />{' '}
                                    Bayar Deposit
                                </Button>
                            </Link>
                        )}
                        {!campaign.cancelled &&
                            !['ACTIVE', 'COMPLETED'].includes(
                                campaign.status,
                            ) && (
                                <Button
                                    variant="outline"
                                    onClick={cancelCampaign}
                                    className="h-10 rounded-xl border-[#EF4444]/30 text-[#EF4444] hover:bg-[#FEF2F2]"
                                >
                                    <Trash2 className="mr-2 h-4 w-4" /> Batalkan
                                </Button>
                            )}
                    </div>
                </nav>

                <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {[
                        {
                            label: 'Total Escrow',
                            value: rupiah(campaign.total_budget),
                            icon: Wallet,
                        },
                        {
                            label: 'Saldo Kampanye',
                            value: rupiah(escrow_balance),
                            icon: Wallet,
                        },
                        {
                            label: 'Omzet Terlacak',
                            value: rupiah(sales),
                            icon: BarChart3,
                        },
                        {
                            label: 'Kupon',
                            value: `${campaign.redeemed}/${campaign.quota}`,
                            icon: TicketCheck,
                        },
                    ].map((item) => (
                        <Card
                            key={item.label}
                            className="rounded-2xl border-[#E2E8F0] bg-white"
                        >
                            <CardContent className="p-5">
                                <item.icon className="mb-3 h-5 w-5 text-[#059669]" />
                                <p className="text-xs font-semibold tracking-wider text-[#64748B] uppercase">
                                    {item.label}
                                </p>
                                <p className="text-xl font-bold text-[#0F172A] tabular-nums">
                                    {item.value}
                                </p>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                    <div className="space-y-6 lg:col-span-2">
                        <Card className="rounded-2xl border-[#E2E8F0] bg-white shadow-sm">
                            <CardContent className="p-6">
                                <h2 className="mb-4 font-bold text-[#0F172A]">
                                    Rincian Finansial
                                </h2>
                                <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                                    {[
                                        [
                                            'Harga Jual',
                                            rupiah(campaign.menu_price),
                                        ],
                                        ['HPP', rupiah(campaign.hpp_cost)],
                                        [
                                            'Diskon',
                                            `${campaign.discount_percent}%`,
                                        ],
                                        [
                                            'Minimal Transaksi',
                                            rupiah(campaign.min_order_amount),
                                        ],
                                        ['Base DP', rupiah(campaign.base_dp)],
                                        [
                                            'Komisi/Kupon',
                                            rupiah(campaign.commission),
                                        ],
                                        [
                                            'Platform Fee',
                                            rupiah(campaign.platform_fee),
                                        ],
                                        [
                                            'Total Escrow',
                                            rupiah(campaign.total_budget),
                                        ],
                                        [
                                            'BEP Kupon',
                                            campaign.bep_coupons
                                                ? `${campaign.bep_coupons} kupon`
                                                : '-',
                                        ],
                                        [
                                            'Proyeksi Profit',
                                            rupiah(campaign.projected_profit),
                                        ],
                                    ].map(([label, value]) => (
                                        <div
                                            key={label}
                                            className="flex justify-between border-b border-[#F1F5F9] pb-2"
                                        >
                                            <dt className="text-[#64748B]">
                                                {label}
                                            </dt>
                                            <dd className="font-semibold text-[#0F172A]">
                                                {value}
                                            </dd>
                                        </div>
                                    ))}
                                </dl>
                                <div className="mt-4 flex justify-between text-xs text-[#64748B]">
                                    <span>
                                        Periode: {campaign.starts_at} s/d{' '}
                                        {campaign.ends_at}
                                    </span>
                                    <span>
                                        Tenggat konten:{' '}
                                        {campaign.content_deadline} (
                                        {campaign.content_count} konten)
                                    </span>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="rounded-2xl border-[#E2E8F0] bg-white shadow-sm">
                            <CardContent className="p-6">
                                <div className="mb-4 flex items-center justify-between">
                                    <h2 className="font-bold text-[#0F172A]">
                                        Pengajuan Influencer
                                    </h2>
                                    <Link
                                        href={`/merchant/campaigns/${campaign.id}/applications`}
                                        className="text-xs font-semibold text-[#059669] hover:underline"
                                    >
                                        Lihat semua
                                    </Link>
                                </div>
                                <div className="space-y-3">
                                    {applications.length === 0 && (
                                        <p className="text-sm text-[#64748B]">
                                            Belum ada pengajuan.
                                        </p>
                                    )}
                                    {applications.map((application) => (
                                        <Link
                                            key={application.id}
                                            href={`/merchant/applications/${application.id}`}
                                            className="flex items-center justify-between rounded-xl border border-[#E2E8F0] p-3 hover:bg-[#F8FAFC]"
                                        >
                                            <div className="flex items-center gap-3">
                                                <UserCircle className="h-8 w-8 text-[#94A3B8]" />
                                                <div>
                                                    <p className="text-sm font-semibold text-[#0F172A]">
                                                        {application.name}
                                                    </p>
                                                    <p className="text-[11px] text-[#64748B]">
                                                        {application.username} ·
                                                        DP{' '}
                                                        {rupiah(
                                                            application.offered_dp,
                                                        )}{' '}
                                                        ·{' '}
                                                        {rupiah(
                                                            application.offered_commission,
                                                        )}
                                                        /scan
                                                    </p>
                                                </div>
                                            </div>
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
                                        </Link>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="rounded-2xl border-[#E2E8F0] bg-white shadow-sm">
                            <CardContent className="p-6">
                                <h2 className="mb-4 font-bold text-[#0F172A]">
                                    Performa Harian
                                </h2>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-sm">
                                        <thead>
                                            <tr className="border-b border-[#E2E8F0] text-[10px] font-bold tracking-wider text-[#64748B] uppercase">
                                                <th className="py-2">
                                                    Tanggal
                                                </th>
                                                <th className="py-2">Klaim</th>
                                                <th className="py-2">Redeem</th>
                                                <th className="py-2">
                                                    Penjualan
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-[#F1F5F9]">
                                            {performance.length === 0 && (
                                                <tr>
                                                    <td
                                                        colSpan={4}
                                                        className="py-6 text-center text-xs text-[#64748B]"
                                                    >
                                                        Belum ada data performa.
                                                    </td>
                                                </tr>
                                            )}
                                            {performance.map((row) => (
                                                <tr key={row.date}>
                                                    <td className="py-2 text-[#475569]">
                                                        {row.date}
                                                    </td>
                                                    <td className="py-2 text-[#475569]">
                                                        {row.claimed}
                                                    </td>
                                                    <td className="py-2 text-[#475569]">
                                                        {row.redeemed}
                                                    </td>
                                                    <td className="py-2 font-semibold text-[#0F172A]">
                                                        {rupiah(row.sales)}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    <div className="space-y-6">
                        <Card className="rounded-2xl border-[#E2E8F0] bg-white shadow-sm">
                            <CardContent className="p-6">
                                <h2 className="mb-3 flex items-center gap-2 font-bold text-[#0F172A]">
                                    <FileText className="h-4 w-4 text-[#059669]" />{' '}
                                    Dokumen MOU
                                </h2>
                                <div className="space-y-2 rounded-xl bg-[#F8FAFC] p-4 text-xs text-[#475569]">
                                    <p>
                                        <strong className="text-[#0F172A]">
                                            Nomor:
                                        </strong>{' '}
                                        {mou.number}
                                    </p>
                                    <p>
                                        <strong className="text-[#0F172A]">
                                            Merchant:
                                        </strong>{' '}
                                        {mou.merchant}
                                    </p>
                                    <p>
                                        <strong className="text-[#0F172A]">
                                            Influencer:
                                        </strong>{' '}
                                        {mou.creator ?? 'Belum dipilih'}
                                    </p>
                                    <p>
                                        <strong className="text-[#0F172A]">
                                            Kewajiban:
                                        </strong>{' '}
                                        {mou.content_count} konten, tenggat{' '}
                                        {mou.deadline ?? '-'}
                                    </p>
                                    <p>
                                        Skema: DP {rupiah(campaign.base_dp)} +
                                        komisi {rupiah(campaign.commission)}
                                        /kupon, auto-refund sisa saldo.
                                    </p>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="rounded-2xl border-[#E2E8F0] bg-white shadow-sm">
                            <CardContent className="p-6">
                                <h2 className="mb-3 font-bold text-[#0F172A]">
                                    Transaksi Pembayaran
                                </h2>
                                <div className="space-y-2">
                                    {transactions.length === 0 && (
                                        <p className="text-xs text-[#64748B]">
                                            Belum ada transaksi.
                                        </p>
                                    )}
                                    {transactions.map((transaction) => (
                                        <div
                                            key={transaction.id}
                                            className="rounded-lg border border-[#E2E8F0] p-3 text-xs"
                                        >
                                            <div className="flex justify-between">
                                                <span className="font-mono text-[#0F172A]">
                                                    {transaction.external_id}
                                                </span>
                                                <span className="font-bold">
                                                    {transaction.status}
                                                </span>
                                            </div>
                                            <div className="mt-1 flex justify-between text-[#64748B]">
                                                <span>{transaction.type}</span>
                                                <span>
                                                    {rupiah(transaction.amount)}
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="rounded-2xl border-[#E2E8F0] bg-white shadow-sm">
                            <CardContent className="p-6">
                                <h2 className="mb-3 font-bold text-[#0F172A]">
                                    Wallet Ledger
                                </h2>
                                <div className="space-y-2">
                                    {ledger.length === 0 && (
                                        <p className="text-xs text-[#64748B]">
                                            Belum ada mutasi saldo.
                                        </p>
                                    )}
                                    {ledger.map((entry) => (
                                        <div
                                            key={entry.id}
                                            className="flex justify-between border-b border-[#F1F5F9] pb-2 text-xs"
                                        >
                                            <div>
                                                <p className="font-semibold text-[#0F172A]">
                                                    {entry.type}
                                                </p>
                                                <p className="text-[#64748B]">
                                                    {entry.status}
                                                </p>
                                            </div>
                                            <span
                                                className={
                                                    entry.amount < 0
                                                        ? 'font-bold text-[#EF4444]'
                                                        : 'font-bold text-[#059669]'
                                                }
                                            >
                                                {entry.amount < 0 ? '-' : '+'}
                                                {rupiah(Math.abs(entry.amount))}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </MerchantLayout>
    );
}
