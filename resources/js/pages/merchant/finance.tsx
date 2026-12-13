import { Head, Link, router, useForm } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Wallet,
    Lock,
    ArrowUpRight,
    RefreshCw,
    CreditCard,
    Download,
    ShieldCheck,
    Filter,
} from 'lucide-react';
import MerchantLayout from '@/layouts/merchant-layout';
import {
    BankAccountRow,
    LedgerRow,
    Paginated,
    rupiah,
    TransactionRow,
} from '@/types/merchant';
import { FormEvent, useState } from 'react';

type Props = {
    summary: {
        total_deposit: number;
        escrow_balance: number;
        total_used: number;
        total_refund: number;
        pending_payment: number;
    };
    transactions: Paginated<TransactionRow>;
    ledger: LedgerRow[];
    pendingCampaigns: { id: number; name: string; amount: number }[];
    refundableCampaigns: { id: number; name: string; refundable: number }[];
    bankAccounts: BankAccountRow[];
    filters: {
        status?: string | null;
        type?: string | null;
        starts_at?: string | null;
        ends_at?: string | null;
    };
    xenditConfigured: boolean;
};

const statusClass = (status: string): string => {
    switch (status) {
        case 'SUCCESS':
        case 'REFUNDED':
            return 'bg-[#ECFDF5] text-[#059669]';
        case 'PENDING':
        case 'REFUND_PENDING':
            return 'bg-[#FFFBEB] text-[#D97706]';
        case 'FAILED':
        case 'EXPIRED':
        case 'CANCELLED':
            return 'bg-[#FEF2F2] text-[#EF4444]';
        default:
            return 'bg-[#F1F5F9] text-[#475569]';
    }
};

export default function MerchantFinance({
    summary,
    transactions,
    ledger,
    pendingCampaigns,
    refundableCampaigns,
    bankAccounts,
    filters,
    xenditConfigured,
}: Props) {
    const [filterForm, setFilterForm] = useState({
        status: filters.status ?? '',
        type: filters.type ?? '',
        starts_at: filters.starts_at ?? '',
        ends_at: filters.ends_at ?? '',
    });

    const refundForm = useForm({
        campaign_id: refundableCampaigns[0]?.id
            ? String(refundableCampaigns[0].id)
            : '',
        bank_account_id: bankAccounts.find((account) => account.is_verified)?.id
            ? String(bankAccounts.find((account) => account.is_verified)?.id)
            : '',
        amount: refundableCampaigns[0]?.refundable
            ? String(refundableCampaigns[0].refundable)
            : '',
        current_password: '',
    });

    const applyFilter = (event: FormEvent) => {
        event.preventDefault();
        router.get('/merchant/finance', filterForm, { preserveState: true });
    };

    const submitRefund = (event: FormEvent) => {
        event.preventDefault();
        refundForm.post('/merchant/finance/refunds', { preserveScroll: true });
    };

    return (
        <MerchantLayout activeItem="/merchant/finance">
            <Head title="Escrow & Keuangan - FoodFluence" />

            <div className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
                <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-[#0F172A]">
                            Escrow & Keuangan
                        </h1>
                        <p className="mt-1 text-sm text-[#475569]">
                            Deposit Xendit, saldo escrow internal, riwayat
                            transaksi, dan refund via Xendit Payout.
                        </p>
                    </div>
                    <Badge
                        className={
                            xenditConfigured
                                ? 'bg-[#ECFDF5] text-[#059669]'
                                : 'bg-[#FFFBEB] text-[#D97706]'
                        }
                    >
                        {xenditConfigured
                            ? 'Xendit terkonfigurasi'
                            : 'Xendit belum dikonfigurasi'}
                    </Badge>
                </header>

                <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
                    {[
                        {
                            label: 'Total Deposit',
                            value: summary.total_deposit,
                            icon: Wallet,
                            tone: 'bg-[#ECFDF5] text-[#059669]',
                        },
                        {
                            label: 'Escrow Balance',
                            value: summary.escrow_balance,
                            icon: Lock,
                            tone: 'bg-[#EFF6FF] text-[#2563EB]',
                        },
                        {
                            label: 'Total Used',
                            value: summary.total_used,
                            icon: ArrowUpRight,
                            tone: 'bg-[#FFFBEB] text-[#D97706]',
                        },
                        {
                            label: 'Total Refund',
                            value: summary.total_refund,
                            icon: RefreshCw,
                            tone: 'bg-[#F1F5F9] text-[#475569]',
                        },
                        {
                            label: 'Pending Payment',
                            value: summary.pending_payment,
                            icon: CreditCard,
                            tone: 'bg-[#FEF2F2] text-[#EF4444]',
                        },
                    ].map((item) => (
                        <Card
                            key={item.label}
                            className="rounded-2xl border-[#E2E8F0] bg-white shadow-sm"
                        >
                            <CardContent className="p-5">
                                <div
                                    className={`mb-3 inline-flex rounded-lg p-2 ${item.tone}`}
                                >
                                    <item.icon className="h-5 w-5" />
                                </div>
                                <p className="text-xs font-semibold tracking-wider text-[#64748B] uppercase">
                                    {item.label}
                                </p>
                                <p className="text-xl font-bold text-[#0F172A] tabular-nums">
                                    {rupiah(item.value)}
                                </p>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                {pendingCampaigns.length > 0 && (
                    <Card className="mb-8 rounded-2xl border-[#D97706]/30 bg-[#FFFBEB] shadow-sm">
                        <CardContent className="p-6">
                            <h2 className="mb-3 font-bold text-[#0F172A]">
                                Menunggu Pembayaran Deposit
                            </h2>
                            <div className="space-y-2">
                                {pendingCampaigns.map((campaign) => (
                                    <div
                                        key={campaign.id}
                                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white p-3"
                                    >
                                        <div>
                                            <p className="text-sm font-semibold text-[#0F172A]">
                                                {campaign.name}
                                            </p>
                                            <p className="text-xs text-[#64748B]">
                                                Total tagihan{' '}
                                                {rupiah(campaign.amount)}
                                            </p>
                                        </div>
                                        <Link
                                            href={`/merchant/campaigns/${campaign.id}/checkout`}
                                        >
                                            <Button className="h-9 rounded-xl bg-[#059669] text-xs font-semibold hover:bg-[#047857]">
                                                <CreditCard className="mr-1 h-3.5 w-3.5" />{' '}
                                                Bayar Deposit
                                            </Button>
                                        </Link>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                )}

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                    <div className="space-y-6 lg:col-span-2">
                        <Card className="overflow-hidden rounded-2xl border-[#E2E8F0] bg-white shadow-sm">
                            <div className="border-b border-[#E2E8F0] p-6">
                                <h2 className="mb-4 font-bold text-[#0F172A]">
                                    Riwayat Transaksi
                                </h2>
                                <form
                                    onSubmit={applyFilter}
                                    className="grid grid-cols-1 gap-3 sm:grid-cols-5"
                                >
                                    <select
                                        value={filterForm.type}
                                        onChange={(event) =>
                                            setFilterForm({
                                                ...filterForm,
                                                type: event.target.value,
                                            })
                                        }
                                        className="h-10 rounded-md border border-[#E2E8F0] px-3 text-sm"
                                    >
                                        <option value="">Semua tipe</option>
                                        <option value="deposit">Deposit</option>
                                        <option value="refund">Refund</option>
                                        <option value="adjustment">
                                            Adjustment
                                        </option>
                                    </select>
                                    <select
                                        value={filterForm.status}
                                        onChange={(event) =>
                                            setFilterForm({
                                                ...filterForm,
                                                status: event.target.value,
                                            })
                                        }
                                        className="h-10 rounded-md border border-[#E2E8F0] px-3 text-sm"
                                    >
                                        <option value="">Semua status</option>
                                        <option value="pending">Pending</option>
                                        <option value="success">Success</option>
                                        <option value="failed">Failed</option>
                                        <option value="expired">Expired</option>
                                        <option value="cancelled">
                                            Cancelled
                                        </option>
                                        <option value="refund_pending">
                                            Refund pending
                                        </option>
                                        <option value="refunded">
                                            Refunded
                                        </option>
                                    </select>
                                    <Input
                                        type="date"
                                        value={filterForm.starts_at}
                                        onChange={(event) =>
                                            setFilterForm({
                                                ...filterForm,
                                                starts_at: event.target.value,
                                            })
                                        }
                                        className="h-10"
                                    />
                                    <Input
                                        type="date"
                                        value={filterForm.ends_at}
                                        onChange={(event) =>
                                            setFilterForm({
                                                ...filterForm,
                                                ends_at: event.target.value,
                                            })
                                        }
                                        className="h-10"
                                    />
                                    <Button
                                        type="submit"
                                        className="h-10 rounded-xl bg-[#059669] text-sm font-semibold hover:bg-[#047857]"
                                    >
                                        <Filter className="mr-2 h-4 w-4" />{' '}
                                        Filter
                                    </Button>
                                </form>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[10px] font-bold tracking-wider text-[#64748B] uppercase">
                                            <th className="px-6 py-3">
                                                Order ID
                                            </th>
                                            <th className="px-6 py-3">
                                                Kampanye
                                            </th>
                                            <th className="px-6 py-3">Tipe</th>
                                            <th className="px-6 py-3">
                                                Nominal
                                            </th>
                                            <th className="px-6 py-3">
                                                Metode
                                            </th>
                                            <th className="px-6 py-3">
                                                Status
                                            </th>
                                            <th className="px-6 py-3">
                                                Tanggal
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-[#F1F5F9] text-sm">
                                        {transactions.data.length === 0 && (
                                            <tr>
                                                <td
                                                    colSpan={7}
                                                    className="px-6 py-10 text-center text-[#64748B]"
                                                >
                                                    Belum ada transaksi.
                                                </td>
                                            </tr>
                                        )}
                                        {transactions.data.map(
                                            (transaction) => (
                                                <tr
                                                    key={transaction.id}
                                                    className="hover:bg-[#F8FAFC]/60"
                                                >
                                                    <td className="px-6 py-3 font-mono text-xs text-[#0F172A]">
                                                        {
                                                            transaction.external_id
                                                        }
                                                    </td>
                                                    <td className="px-6 py-3 text-xs text-[#475569]">
                                                        {transaction.campaign ??
                                                            '-'}
                                                    </td>
                                                    <td className="px-6 py-3 text-xs font-semibold text-[#0F172A]">
                                                        {transaction.type}
                                                    </td>
                                                    <td className="px-6 py-3 font-semibold text-[#0F172A] tabular-nums">
                                                        {rupiah(
                                                            transaction.amount,
                                                        )}
                                                    </td>
                                                    <td className="px-6 py-3 text-xs text-[#64748B]">
                                                        {transaction.payment_method ??
                                                            '-'}
                                                    </td>
                                                    <td className="px-6 py-3">
                                                        <Badge
                                                            className={`text-[10px] font-bold ${statusClass(transaction.status)}`}
                                                        >
                                                            {transaction.status}
                                                        </Badge>
                                                    </td>
                                                    <td className="px-6 py-3 text-xs text-[#64748B]">
                                                        {transaction.created_at
                                                            ? new Date(
                                                                  transaction.created_at,
                                                              ).toLocaleDateString(
                                                                  'id-ID',
                                                              )
                                                            : '-'}
                                                    </td>
                                                </tr>
                                            ),
                                        )}
                                    </tbody>
                                </table>
                            </div>
                            {transactions.last_page > 1 && (
                                <div className="flex flex-wrap gap-2 border-t border-[#E2E8F0] p-4">
                                    {transactions.links.map((link, index) =>
                                        link.url ? (
                                            <Link
                                                key={index}
                                                href={link.url}
                                                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${link.active ? 'border-[#059669] bg-[#059669] text-white' : 'border-[#E2E8F0] text-[#475569]'}`}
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
                        </Card>

                        <Card className="overflow-hidden rounded-2xl border-[#E2E8F0] bg-white shadow-sm">
                            <div className="flex items-center justify-between border-b border-[#E2E8F0] p-6">
                                <h2 className="font-bold text-[#0F172A]">
                                    Wallet Ledger
                                </h2>
                                <a
                                    href="/merchant/finance/transactions"
                                    className="text-xs font-semibold text-[#059669]"
                                >
                                    <Download className="mr-1 inline h-3.5 w-3.5" />{' '}
                                    Transaksi
                                </a>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[10px] font-bold tracking-wider text-[#64748B] uppercase">
                                            <th className="px-6 py-3">
                                                Kampanye
                                            </th>
                                            <th className="px-6 py-3">Tipe</th>
                                            <th className="px-6 py-3">
                                                Nominal
                                            </th>
                                            <th className="px-6 py-3">
                                                Status
                                            </th>
                                            <th className="px-6 py-3">
                                                Referensi
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-[#F1F5F9] text-sm">
                                        {ledger.length === 0 && (
                                            <tr>
                                                <td
                                                    colSpan={5}
                                                    className="px-6 py-8 text-center text-[#64748B]"
                                                >
                                                    Belum ada mutasi saldo.
                                                </td>
                                            </tr>
                                        )}
                                        {ledger.map((entry) => (
                                            <tr key={entry.id}>
                                                <td className="px-6 py-3 text-xs text-[#475569]">
                                                    {entry.campaign ?? '-'}
                                                </td>
                                                <td className="px-6 py-3 text-xs font-semibold text-[#0F172A]">
                                                    {entry.type}
                                                </td>
                                                <td
                                                    className={`px-6 py-3 font-bold tabular-nums ${entry.amount < 0 ? 'text-[#EF4444]' : 'text-[#059669]'}`}
                                                >
                                                    {entry.amount < 0
                                                        ? '-'
                                                        : '+'}
                                                    {rupiah(
                                                        Math.abs(entry.amount),
                                                    )}
                                                </td>
                                                <td className="px-6 py-3">
                                                    <Badge
                                                        className={`text-[10px] font-bold ${statusClass(entry.status)}`}
                                                    >
                                                        {entry.status}
                                                    </Badge>
                                                </td>
                                                <td className="px-6 py-3 font-mono text-[10px] text-[#64748B]">
                                                    {entry.reference ?? '-'}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </Card>
                    </div>

                    <div className="space-y-6">
                        <Card className="rounded-2xl border-[#E2E8F0] bg-white shadow-sm">
                            <CardContent className="p-6">
                                <h2 className="mb-3 flex items-center gap-2 font-bold text-[#0F172A]">
                                    <RefreshCw className="h-4 w-4 text-[#059669]" />{' '}
                                    Ajukan Refund
                                </h2>
                                {refundableCampaigns.length === 0 ? (
                                    <p className="text-xs text-[#64748B]">
                                        Belum ada kampanye selesai dengan saldo
                                        escrow yang dapat dikembalikan.
                                    </p>
                                ) : (
                                    <form
                                        onSubmit={submitRefund}
                                        className="space-y-3"
                                    >
                                        <div>
                                            <Label className="text-xs font-semibold tracking-wider text-[#475569] uppercase">
                                                Kampanye
                                            </Label>
                                            <select
                                                value={
                                                    refundForm.data.campaign_id
                                                }
                                                onChange={(event) => {
                                                    const campaign =
                                                        refundableCampaigns.find(
                                                            (row) =>
                                                                String(
                                                                    row.id,
                                                                ) ===
                                                                event.target
                                                                    .value,
                                                        );
                                                    refundForm.setData({
                                                        ...refundForm.data,
                                                        campaign_id:
                                                            event.target.value,
                                                        amount: campaign
                                                            ? String(
                                                                  campaign.refundable,
                                                              )
                                                            : '',
                                                    });
                                                }}
                                                className="mt-1 h-10 w-full rounded-md border border-[#E2E8F0] px-3 text-sm"
                                            >
                                                {refundableCampaigns.map(
                                                    (campaign) => (
                                                        <option
                                                            key={campaign.id}
                                                            value={campaign.id}
                                                        >
                                                            {campaign.name} (
                                                            {rupiah(
                                                                campaign.refundable,
                                                            )}
                                                            )
                                                        </option>
                                                    ),
                                                )}
                                            </select>
                                        </div>
                                        <div>
                                            <Label className="text-xs font-semibold tracking-wider text-[#475569] uppercase">
                                                Rekening Tujuan
                                            </Label>
                                            <select
                                                value={
                                                    refundForm.data
                                                        .bank_account_id
                                                }
                                                onChange={(event) =>
                                                    refundForm.setData(
                                                        'bank_account_id',
                                                        event.target.value,
                                                    )
                                                }
                                                className="mt-1 h-10 w-full rounded-md border border-[#E2E8F0] px-3 text-sm"
                                            >
                                                {bankAccounts
                                                    .filter(
                                                        (account) =>
                                                            account.is_verified,
                                                    )
                                                    .map((account) => (
                                                        <option
                                                            key={account.id}
                                                            value={account.id}
                                                        >
                                                            {account.bank_name}{' '}
                                                            {
                                                                account.masked_account_number
                                                            }
                                                        </option>
                                                    ))}
                                            </select>
                                            {refundForm.errors
                                                .bank_account_id && (
                                                <p className="mt-1 text-xs text-[#EF4444]">
                                                    {
                                                        refundForm.errors
                                                            .bank_account_id
                                                    }
                                                </p>
                                            )}
                                        </div>
                                        <div>
                                            <Label className="text-xs font-semibold tracking-wider text-[#475569] uppercase">
                                                Nominal (Rp)
                                            </Label>
                                            <Input
                                                type="number"
                                                value={refundForm.data.amount}
                                                onChange={(event) =>
                                                    refundForm.setData(
                                                        'amount',
                                                        event.target.value,
                                                    )
                                                }
                                                className="mt-1 h-10"
                                            />
                                            {refundForm.errors.amount && (
                                                <p className="mt-1 text-xs text-[#EF4444]">
                                                    {refundForm.errors.amount}
                                                </p>
                                            )}
                                        </div>
                                        <div>
                                            <Label className="text-xs font-semibold tracking-wider text-[#475569] uppercase">
                                                Konfirmasi Password
                                            </Label>
                                            <Input
                                                type="password"
                                                value={
                                                    refundForm.data
                                                        .current_password
                                                }
                                                onChange={(event) =>
                                                    refundForm.setData(
                                                        'current_password',
                                                        event.target.value,
                                                    )
                                                }
                                                className="mt-1 h-10"
                                                placeholder="Password akun Anda"
                                            />
                                            {refundForm.errors
                                                .current_password && (
                                                <p className="mt-1 text-xs text-[#EF4444]">
                                                    {
                                                        refundForm.errors
                                                            .current_password
                                                    }
                                                </p>
                                            )}
                                        </div>
                                        <Button
                                            type="submit"
                                            disabled={refundForm.processing}
                                            className="h-10 w-full rounded-xl bg-[#059669] font-semibold hover:bg-[#047857]"
                                        >
                                            Ajukan Refund
                                        </Button>
                                        <p className="text-[11px] text-[#64748B]">
                                            Refund diproses melalui Xendit Iris
                                            ke rekening terverifikasi. Status
                                            diperbarui oleh callback server.
                                        </p>
                                    </form>
                                )}
                            </CardContent>
                        </Card>

                        <Card className="rounded-2xl border-[#E2E8F0] bg-white shadow-sm">
                            <CardContent className="p-6">
                                <h2 className="mb-3 font-bold text-[#0F172A]">
                                    Rekening Bank
                                </h2>
                                <div className="space-y-2">
                                    {bankAccounts.map((account) => (
                                        <div
                                            key={account.id}
                                            className="rounded-xl border border-[#E2E8F0] p-3 text-xs"
                                        >
                                            <div className="flex justify-between">
                                                <span className="font-semibold text-[#0F172A]">
                                                    {account.bank_name}{' '}
                                                    {
                                                        account.masked_account_number
                                                    }
                                                </span>
                                                <Badge
                                                    className={
                                                        account.is_verified
                                                            ? 'bg-[#ECFDF5] text-[#059669]'
                                                            : 'bg-[#FFFBEB] text-[#D97706]'
                                                    }
                                                >
                                                    {account.is_verified
                                                        ? 'Terverifikasi'
                                                        : 'Menunggu'}
                                                </Badge>
                                            </div>
                                            <p className="mt-1 text-[#64748B]">
                                                {account.account_holder_name}
                                                {account.is_primary
                                                    ? ' · Utama'
                                                    : ''}
                                            </p>
                                        </div>
                                    ))}
                                    {bankAccounts.length === 0 && (
                                        <p className="text-xs text-[#64748B]">
                                            Belum ada rekening. Tambahkan di
                                            menu Pengaturan.
                                        </p>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        <div className="flex items-start gap-3 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 text-xs text-[#475569]">
                            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#059669]" />
                            Setiap mutasi saldo dicatat pada wallet ledger.
                            Kampanye hanya aktif setelah callback Xendit
                            tervalidasi signature dan nominalnya.
                        </div>
                    </div>
                </div>
            </div>
        </MerchantLayout>
    );
}
