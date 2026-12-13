import { Head, Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import {
    ShieldCheck,
    CreditCard,
    ArrowLeft,
    CheckCircle2,
    Lock,
    AlertTriangle,
} from 'lucide-react';
import MerchantLayout from '@/layouts/merchant-layout';
import { rupiah } from '@/types/merchant';
import { useEffect, useState } from 'react';

declare global {
    interface Window {
        snap?: {
            pay: (token: string, options?: Record<string, unknown>) => void;
        };
    }
}

type Props = {
    campaign: {
        id: number;
        menu_name: string;
        status: string;
        creator: { name: string | null; username: string | null } | null;
        base_dp: number;
        commission: number;
        quota: number;
        platform_fee: number;
        total_budget: number;
        content_count: number;
        content_deadline: string | null;
        starts_at: string | null;
        ends_at: string | null;
        mou_number: string;
    };
    merchant: { brand_name: string };
    midtransClientKey: string | null;
    midtransConfigured: boolean;
    snapScriptUrl: string;
};

const csrfToken = (): string => {
    const match = document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]+)/);

    return match ? decodeURIComponent(match[1]) : '';
};

export default function EscrowCheckout({
    campaign,
    merchant,
    midtransClientKey,
    midtransConfigured,
    snapScriptUrl,
}: Props) {
    const [signed, setSigned] = useState(true);
    const [processing, setProcessing] = useState(false);
    const [paid, setPaid] = useState(false);
    const [message, setMessage] = useState<string | null>(null);

    useEffect(() => {
        if (!midtransClientKey || window.snap) {
            return;
        }

        const script = document.createElement('script');
        script.src = snapScriptUrl;
        script.setAttribute('data-client-key', midtransClientKey);
        script.async = true;
        document.body.appendChild(script);

        return () => {
            script.remove();
        };
    }, [midtransClientKey, snapScriptUrl]);

    const pollStatus = async (): Promise<void> => {
        for (let attempt = 0; attempt < 10; attempt++) {
            await new Promise((resolve) => setTimeout(resolve, 2000));
            const response = await fetch(
                `/merchant/campaigns/${campaign.id}/payment-status`,
                { headers: { Accept: 'application/json' } },
            );
            const payload = (await response.json()) as { status: string };

            if (payload.status === 'success') {
                setPaid(true);
                setMessage('Pembayaran terverifikasi. Kampanye kini aktif.');

                return;
            }
        }

        setMessage(
            'Pembayaran sedang diproses. Status akan diperbarui setelah webhook Midtrans diterima.',
        );
    };

    const handlePay = async () => {
        setProcessing(true);
        setMessage(null);

        try {
            const response = await fetch(
                `/merchant/campaigns/${campaign.id}/checkout`,
                {
                    method: 'POST',
                    headers: {
                        Accept: 'application/json',
                        'Content-Type': 'application/json',
                        'X-XSRF-TOKEN': csrfToken(),
                    },
                },
            );

            const payload = (await response.json()) as {
                message?: string;
                snap_token?: string;
            };

            if (!response.ok || !payload.snap_token) {
                setMessage(
                    payload.message ?? 'Gagal membuat transaksi pembayaran.',
                );
                setProcessing(false);

                return;
            }

            if (!window.snap) {
                setMessage(
                    'Snap.js belum termuat. Periksa koneksi ke Midtrans atau konfigurasi client key.',
                );
                setProcessing(false);

                return;
            }

            window.snap.pay(payload.snap_token, {
                onSuccess: () => {
                    void pollStatus().finally(() => setProcessing(false));
                },
                onPending: () => {
                    setMessage(
                        'Pembayaran pending. Selesaikan pembayaran sesuai instruksi Midtrans.',
                    );
                    setProcessing(false);
                },
                onError: () => {
                    setMessage('Pembayaran gagal diproses Midtrans.');
                    setProcessing(false);
                },
                onClose: () => {
                    setProcessing(false);
                },
            });
        } catch {
            setMessage('Tidak dapat menghubungi server pembayaran.');
            setProcessing(false);
        }
    };

    return (
        <MerchantLayout activeItem="/merchant/campaigns">
            <Head title="MOU & Checkout Escrow - FoodFluence" />

            <div className="mx-auto max-w-5xl p-4 sm:p-6 lg:p-8">
                <nav className="mb-8 flex items-center gap-4">
                    <Link
                        href={`/merchant/campaigns/${campaign.id}`}
                        className="rounded-xl border border-[#E2E8F0] p-2 text-[#475569] hover:bg-[#F8FAFC]"
                    >
                        <ArrowLeft className="h-5 w-5" />
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold text-[#0F172A]">
                            MOU Digital & Checkout Escrow
                        </h1>
                        <p className="text-sm text-[#475569]">
                            {campaign.menu_name} · status {campaign.status}
                        </p>
                    </div>
                </nav>

                <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
                    <Card className="h-fit rounded-2xl border-[#E2E8F0] bg-white shadow-sm">
                        <div className="flex items-center justify-between border-b border-[#E2E8F0] p-6">
                            <h2 className="text-sm font-bold tracking-wider text-[#0F172A] uppercase">
                                Surat Perjanjian Kolaborasi (MOU)
                            </h2>
                            <span className="rounded bg-[#F1F5F9] px-2 py-0.5 font-mono text-[10px] text-[#475569]">
                                {campaign.mou_number}
                            </span>
                        </div>
                        <CardContent className="space-y-5 p-6 text-sm">
                            <div className="space-y-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                                <div className="flex gap-2">
                                    <span className="w-32 shrink-0 font-bold text-[#0F172A]">
                                        Pihak Pertama:
                                    </span>
                                    <span className="text-[#475569]">
                                        {merchant.brand_name}
                                    </span>
                                </div>
                                <div className="flex gap-2">
                                    <span className="w-32 shrink-0 font-bold text-[#0F172A]">
                                        Pihak Kedua:
                                    </span>
                                    <span className="text-[#475569]">
                                        {campaign.creator
                                            ? `${campaign.creator.name} (${campaign.creator.username})`
                                            : 'Belum ada influencer terpilih'}
                                    </span>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <p className="font-bold text-[#0F172A]">
                                    Ketentuan Hak & Kewajiban:
                                </p>
                                <ul className="list-disc space-y-1.5 pl-5 text-xs text-[#475569]">
                                    <li>
                                        Kreator mempublikasikan{' '}
                                        {campaign.content_count} konten untuk
                                        menu {campaign.menu_name}.
                                    </li>
                                    <li>
                                        Batas waktu tayang:{' '}
                                        {campaign.content_deadline ?? '-'}.
                                    </li>
                                    <li>
                                        Kampanye berjalan{' '}
                                        {campaign.starts_at ?? '-'} s/d{' '}
                                        {campaign.ends_at ?? '-'}.
                                    </li>
                                    <li>
                                        Sisa saldo kupon yang tidak terpakai
                                        dikembalikan melalui mekanisme refund.
                                    </li>
                                </ul>
                            </div>

                            <div className="space-y-2 border-t border-[#E2E8F0] pt-2">
                                <p className="font-bold text-[#0F172A]">
                                    Skema Finansial Hybrid:
                                </p>
                                <ul className="list-disc space-y-1 pl-5 text-xs text-[#475569]">
                                    <li>
                                        Base DP:{' '}
                                        <strong className="text-[#0F172A]">
                                            {rupiah(campaign.base_dp)}
                                        </strong>
                                    </li>
                                    <li>
                                        Komisi:{' '}
                                        <strong className="text-[#059669]">
                                            {rupiah(campaign.commission)}
                                        </strong>{' '}
                                        per kupon tervalidasi kasir.
                                    </li>
                                    <li>
                                        Platform fee:{' '}
                                        <strong className="text-[#0F172A]">
                                            {rupiah(campaign.platform_fee)}
                                        </strong>
                                    </li>
                                </ul>
                            </div>
                        </CardContent>
                    </Card>

                    <div className="space-y-6">
                        <Card className="rounded-2xl border-[#E2E8F0] bg-white shadow-sm">
                            <CardContent className="space-y-6 p-6">
                                <h2 className="font-bold text-[#0F172A]">
                                    Rincian Pembayaran Escrow
                                </h2>
                                <div className="space-y-3">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-[#475569]">
                                            Base DP Kreator
                                        </span>
                                        <span className="font-bold text-[#0F172A]">
                                            {rupiah(campaign.base_dp)}
                                        </span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-[#475569]">
                                            Deposit Komisi ({campaign.quota}{' '}
                                            kupon)
                                        </span>
                                        <span className="font-bold text-[#0F172A]">
                                            {rupiah(
                                                campaign.commission *
                                                    campaign.quota,
                                            )}
                                        </span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-[#475569]">
                                            Platform Service Fee
                                        </span>
                                        <span className="font-bold text-[#0F172A]">
                                            {rupiah(campaign.platform_fee)}
                                        </span>
                                    </div>
                                    <div className="flex justify-between border-t border-[#E2E8F0] pt-4 text-lg font-bold">
                                        <span>Total Tagihan</span>
                                        <span className="text-[#059669] tabular-nums">
                                            {rupiah(campaign.total_budget)}
                                        </span>
                                    </div>
                                </div>

                                {!midtransConfigured && (
                                    <div className="flex gap-3 rounded-xl border border-[#D97706]/30 bg-[#FFFBEB] p-4">
                                        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#D97706]" />
                                        <p className="text-xs leading-relaxed text-[#92400E]">
                                            Server key Midtrans belum
                                            dikonfigurasi. Isi
                                            MIDTRANS_SERVER_KEY dan
                                            MIDTRANS_CLIENT_KEY pada .env untuk
                                            membuka Snap Checkout. Tombol
                                            pembayaran dinonaktifkan.
                                        </p>
                                    </div>
                                )}

                                <div className="flex gap-3 rounded-xl border border-[#059669]/30 bg-[#ECFDF5] p-4">
                                    <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#059669]" />
                                    <p className="text-xs leading-relaxed text-[#065F46]">
                                        Dana ditahan pada escrow internal
                                        FoodFluence. Kampanye diaktifkan hanya
                                        setelah notifikasi server Midtrans
                                        tervalidasi signature.
                                    </p>
                                </div>

                                <div className="flex items-start gap-2.5">
                                    <Checkbox
                                        id="mou_sign"
                                        checked={signed}
                                        onCheckedChange={(value) =>
                                            setSigned(Boolean(value))
                                        }
                                        className="mt-0.5"
                                    />
                                    <Label
                                        htmlFor="mou_sign"
                                        className="cursor-pointer text-xs leading-relaxed text-[#475569]"
                                    >
                                        Saya telah membaca dan menyetujui isi
                                        MOU digital serta klausul perlindungan
                                        escrow.
                                    </Label>
                                </div>

                                <Button
                                    disabled={
                                        !signed ||
                                        processing ||
                                        paid ||
                                        !midtransConfigured
                                    }
                                    onClick={() => void handlePay()}
                                    className="h-12 w-full rounded-xl bg-[#059669] text-sm font-bold shadow-sm hover:bg-[#047857] disabled:opacity-60"
                                >
                                    <CreditCard className="mr-2 h-4 w-4" />
                                    {processing
                                        ? 'Memproses...'
                                        : paid
                                          ? 'Deposit Lunas'
                                          : 'Bayar Deposit via Midtrans Snap'}
                                </Button>

                                {message && (
                                    <div
                                        className={`rounded-xl border p-4 text-center text-xs ${paid ? 'border-[#059669] bg-[#ECFDF5] text-[#059669]' : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#475569]'}`}
                                    >
                                        {paid && (
                                            <CheckCircle2 className="mr-1 inline h-4 w-4" />
                                        )}
                                        {message}
                                    </div>
                                )}

                                {paid && (
                                    <Link
                                        href={`/merchant/campaigns/${campaign.id}`}
                                        className="block"
                                    >
                                        <Button className="h-10 w-full rounded-xl bg-[#059669] text-xs font-bold hover:bg-[#047857]">
                                            Lihat Kampanye
                                        </Button>
                                    </Link>
                                )}

                                <p className="flex items-center gap-1.5 text-[11px] text-[#64748B]">
                                    <Lock className="h-3 w-3" /> Server key
                                    tidak pernah dikirim ke browser.
                                </p>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </MerchantLayout>
    );
}
