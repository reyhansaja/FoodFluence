import { Head, useForm } from '@inertiajs/react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertCircle, Banknote, Clock, Wallet } from 'lucide-react';
import CreatorLayout from '@/layouts/creator-layout';

interface Withdrawal {
    id: number;
    reference_no: string;
    amount: number;
    destination_type: string;
    destination_code: string;
    destination_account: string;
    account_holder: string;
    status: string;
    failure_reason: string | null;
    created_at: string | null;
    processed_at: string | null;
}

interface Props {
    wallet: {
        available_balance: number;
        pending_withdrawal: number;
        total_withdrawn: number;
        total_earnings: number;
    };
    limits: { min: number; max: number };
    irisConfigured: boolean;
    withdrawals: Withdrawal[];
}

const rupiah = (value: number) => `Rp ${Number(value).toLocaleString('id-ID')}`;

const statusStyle: Record<string, string> = {
    pending: 'bg-[#FFFBEB] text-[#92400E]',
    processing: 'bg-[#EFF6FF] text-[#1D4ED8]',
    success: 'bg-[#ECFDF5] text-[#059669]',
    failed: 'bg-[#FEF2F2] text-[#B91C1C]',
    cancelled: 'bg-[#F1F5F9] text-[#475569]',
};

export default function CreatorWithdrawals({ wallet, limits, irisConfigured, withdrawals }: Props) {
    const { data, setData, post, processing, errors, reset } = useForm({
        amount: Math.min(limits.min, Math.max(0, wallet.available_balance)),
        destination_type: 'bank',
        destination_code: '',
        destination_account: '',
        account_holder: '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/creator/payouts', { preserveScroll: true, onSuccess: () => reset('destination_account') });
    };

    return (
        <CreatorLayout activeItem="/creator/withdrawals">
            <Head title="Dompet & Penarikan - FoodFluence" />

            <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto space-y-6">
                <header>
                    <h1 className="text-2xl font-bold text-[#0F172A]">Dompet Kreator</h1>
                    <p className="text-sm text-[#475569] mt-1">Semua mutasi bersumber dari wallet ledger, bukan input manual.</p>
                </header>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    {[
                        ['Saldo tersedia', wallet.available_balance, Wallet, '#059669'],
                        ['Sedang diproses', wallet.pending_withdrawal, Clock, '#EA580C'],
                        ['Total dicairkan', wallet.total_withdrawn, Banknote, '#0F172A'],
                        ['Total pendapatan', wallet.total_earnings, Banknote, '#0F172A'],
                    ].map(([label, value, Icon, color]) => {
                        const IconComponent = Icon as typeof Wallet;
                        return (
                            <Card key={label as string} className="rounded-2xl border-[#E2E8F0]">
                                <CardContent className="p-4">
                                    <p className="text-[11px] uppercase text-[#64748B] font-semibold flex items-center gap-1">
                                        <IconComponent className="w-3.5 h-3.5" /> {label as string}
                                    </p>
                                    <p className="text-lg font-bold mt-1" style={{ color: color as string }}>{rupiah(Number(value))}</p>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>

                <Card className="rounded-2xl border-[#E2E8F0]">
                    <CardContent className="p-5">
                        <h2 className="font-bold text-[#0F172A] mb-4">Ajukan pencairan</h2>

                        {!irisConfigured && (
                            <div className="mb-4 p-3 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-xs text-[#92400E] flex gap-2">
                                <AlertCircle className="w-4 h-4 shrink-0" />
                                Midtrans Iris belum dikonfigurasi. Pengajuan tetap tersimpan dengan status pending sampai kredensial diisi.
                            </div>
                        )}

                        <form onSubmit={submit} className="space-y-4">
                            <div className="grid sm:grid-cols-2 gap-4">
                                <div>
                                    <Label className="text-xs font-semibold text-[#475569] uppercase">Nominal (Rp)</Label>
                                    <Input
                                        type="number"
                                        min={limits.min}
                                        max={Math.min(limits.max, wallet.available_balance)}
                                        value={data.amount}
                                        onChange={(e) => setData('amount', Number(e.target.value))}
                                        className="h-11 mt-1 font-mono font-bold"
                                    />
                                    <p className="text-[11px] text-[#64748B] mt-1">Min {rupiah(limits.min)} · Maks {rupiah(limits.max)}</p>
                                    {errors.amount && <p className="text-xs text-[#EF4444] mt-1">{errors.amount}</p>}
                                </div>
                                <div>
                                    <Label className="text-xs font-semibold text-[#475569] uppercase">Metode</Label>
                                    <Select value={data.destination_type} onValueChange={(value) => setData('destination_type', value)}>
                                        <SelectTrigger className="mt-1 h-11">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="bank">Transfer bank</SelectItem>
                                            <SelectItem value="gopay">GoPay</SelectItem>
                                            <SelectItem value="ovo">OVO</SelectItem>
                                            <SelectItem value="dana">DANA</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div>
                                    <Label className="text-xs font-semibold text-[#475569] uppercase">Kode bank / e-wallet</Label>
                                    <Input
                                        value={data.destination_code}
                                        onChange={(e) => setData('destination_code', e.target.value.toUpperCase())}
                                        placeholder="BCA / BRI / GOPAY"
                                        className="h-11 mt-1"
                                    />
                                    {errors.destination_code && <p className="text-xs text-[#EF4444] mt-1">{errors.destination_code}</p>}
                                </div>
                                <div>
                                    <Label className="text-xs font-semibold text-[#475569] uppercase">Nomor rekening / tujuan</Label>
                                    <Input
                                        value={data.destination_account}
                                        onChange={(e) => setData('destination_account', e.target.value)}
                                        placeholder="1234567890"
                                        className="h-11 mt-1 font-mono"
                                    />
                                    {errors.destination_account && <p className="text-xs text-[#EF4444] mt-1">{errors.destination_account}</p>}
                                </div>
                            </div>

                            <div>
                                <Label className="text-xs font-semibold text-[#475569] uppercase">Nama pemilik rekening</Label>
                                <Input
                                    value={data.account_holder}
                                    onChange={(e) => setData('account_holder', e.target.value)}
                                    className="h-11 mt-1"
                                />
                                {errors.account_holder && <p className="text-xs text-[#EF4444] mt-1">{errors.account_holder}</p>}
                            </div>

                            <Button type="submit" disabled={processing} className="bg-[#EA580C] hover:bg-[#C2410C] rounded-xl h-11 px-6 font-bold">
                                {processing ? 'Memproses...' : 'Ajukan pencairan'}
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                <Card className="rounded-2xl border-[#E2E8F0]">
                    <CardContent className="p-5">
                        <h2 className="font-bold text-[#0F172A] mb-4">Riwayat pencairan</h2>
                        {withdrawals.length === 0 ? (
                            <p className="text-sm text-[#64748B]">Belum ada pengajuan pencairan.</p>
                        ) : (
                            <div className="divide-y divide-[#E2E8F0]">
                                {withdrawals.map((withdrawal) => (
                                    <div key={withdrawal.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                        <div>
                                            <p className="text-sm font-semibold text-[#0F172A] flex items-center gap-2">
                                                {withdrawal.reference_no}
                                                <Badge className={`${statusStyle[withdrawal.status] ?? ''} text-[10px] font-bold`}>
                                                    {withdrawal.status.toUpperCase()}
                                                </Badge>
                                            </p>
                                            <p className="text-xs text-[#64748B]">
                                                {withdrawal.destination_type.toUpperCase()} · {withdrawal.destination_code} · {withdrawal.destination_account} · {withdrawal.account_holder}
                                            </p>
                                            {withdrawal.failure_reason && (
                                                <p className="text-xs text-[#B91C1C] mt-1">{withdrawal.failure_reason}</p>
                                            )}
                                        </div>
                                        <div className="text-right text-xs">
                                            <p className="font-bold text-[#0F172A]">{rupiah(withdrawal.amount)}</p>
                                            <p className="text-[#64748B]">
                                                {withdrawal.created_at ? new Date(withdrawal.created_at).toLocaleDateString('id-ID') : ''}
                                            </p>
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
