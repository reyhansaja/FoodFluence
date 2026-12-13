import { Head, router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
    Camera,
    CameraOff,
    CheckCircle2,
    AlertTriangle,
    RefreshCw,
    LogOut,
    Keyboard,
    ScanLine,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

interface CashierInfo {
    name: string;
    outlet_code: string;
    merchant: string | null;
}

interface CouponPreview {
    campaign_id: number;
    menu_name: string;
    brand_name: string;
    creator_name: string | null;
    menu_price: number;
    discount_percent: number;
    discount_amount: number;
    min_order_amount: number;
    commission_amount: number;
    status: string;
    expires_at: string | null;
}

interface HistoryItem {
    id: number;
    receipt_number: string;
    campaign_name: string | null;
    creator_name: string | null;
    total_transaction_amount: number;
    discount_amount: number;
    commission_amount: number;
    created_at: string | null;
}

interface RedeemResult {
    receipt_number: string;
    menu_name: string;
    discount_amount: number;
    commission_amount: number;
}

interface Props {
    cashier: CashierInfo;
    history: HistoryItem[];
    todayTotal: number;
}

const rupiah = (value: number) => `Rp ${Number(value).toLocaleString('id-ID')}`;

async function apiPost<T>(
    url: string,
    body: Record<string, unknown>,
): Promise<T> {
    const cookie = document.cookie
        .split('; ')
        .find((row) => row.startsWith('XSRF-TOKEN='));
    const xsrf = cookie ? decodeURIComponent(cookie.split('=')[1]) : '';

    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            'X-XSRF-TOKEN': xsrf,
        },
        body: JSON.stringify(body),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        const message = data?.errors
            ? Object.values(data.errors).flat()[0]
            : (data?.message ?? 'Permintaan gagal.');
        throw new Error(String(message));
    }

    return data as T;
}

export default function CashierScanner({
    cashier,
    history,
    todayTotal,
}: Props) {
    const [scanning, setScanning] = useState(false);
    const [manual, setManual] = useState(false);
    const [code, setCode] = useState('');
    const [token, setToken] = useState<string | null>(null);
    const [coupon, setCoupon] = useState<CouponPreview | null>(null);
    const [receipt, setReceipt] = useState('');
    const [amount, setAmount] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [result, setResult] = useState<RedeemResult | null>(null);
    const [busy, setBusy] = useState(false);

    const scannerRef = useRef<{
        stop: () => Promise<void>;
        clear: () => void;
    } | null>(null);

    const stopScanner = async () => {
        try {
            await scannerRef.current?.stop();
            scannerRef.current?.clear();
        } catch {
            /* scanner belum aktif */
        }
        scannerRef.current = null;
        setScanning(false);
    };

    useEffect(() => {
        return () => {
            scannerRef.current?.stop().catch(() => undefined);
        };
    }, []);

    const startScanner = async () => {
        setError(null);
        setResult(null);
        setCoupon(null);
        setToken(null);
        setScanning(true);

        try {
            const { Html5Qrcode } = await import('html5-qrcode');
            const scanner = new Html5Qrcode('qr-reader');
            scannerRef.current = scanner as unknown as {
                stop: () => Promise<void>;
                clear: () => void;
            };

            await scanner.start(
                { facingMode: 'environment' },
                { fps: 10, qrbox: 240 },
                async (decoded) => {
                    await stopScanner();
                    await validate({ token: decoded });
                },
                () => undefined,
            );
        } catch {
            setScanning(false);
            setError('Kamera tidak dapat diakses. Gunakan input kode manual.');
        }
    };

    const validate = async (payload: { token?: string; code?: string }) => {
        setBusy(true);
        setError(null);
        try {
            const url = payload.token
                ? '/cashier/coupons/validate'
                : '/cashier/coupons/validate-manual';
            const data = await apiPost<{ coupon: CouponPreview }>(url, payload);
            setCoupon(data.coupon);
            setToken(payload.token ?? null);
            setCode(payload.code ?? '');
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Kupon tidak valid.');
            setCoupon(null);
            setToken(null);
        } finally {
            setBusy(false);
        }
    };

    const redeem = async (e: React.FormEvent) => {
        e.preventDefault();
        setBusy(true);
        setError(null);
        try {
            const data = await apiPost<{ redemption: RedeemResult }>(
                '/cashier/coupons/redeem',
                {
                    token: token ?? undefined,
                    code: token ? undefined : code,
                    receipt_number: receipt,
                    total_amount: Number(amount),
                },
            );
            setResult(data.redemption);
            setCoupon(null);
            setReceipt('');
            setAmount('');
            router.reload({ only: ['history', 'todayTotal'] });
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Redemption gagal.');
        } finally {
            setBusy(false);
        }
    };

    const reset = () => {
        setCoupon(null);
        setToken(null);
        setCode('');
        setError(null);
        setResult(null);
        setReceipt('');
        setAmount('');
    };

    return (
        <div className="min-h-screen bg-[#F8FAFC]">
            <Head title="Scanner Kasir - FoodFluence" />

            <div className="mx-auto max-w-3xl space-y-5 p-4 sm:p-6">
                <header className="flex items-center justify-between gap-3">
                    <div>
                        <h1 className="text-xl font-bold text-[#0F172A]">
                            {cashier.merchant ?? 'Gerai'}
                        </h1>
                        <p className="text-xs text-[#475569]">
                            {cashier.name} · {cashier.outlet_code}
                        </p>
                    </div>
                    <Button
                        variant="outline"
                        className="rounded-xl border-[#E2E8F0] text-sm"
                        onClick={() => router.post('/cashier/logout')}
                    >
                        <LogOut className="mr-2 h-4 w-4" /> Keluar
                    </Button>
                </header>

                {result && (
                    <Card className="rounded-2xl border-[#059669] bg-[#ECFDF5]">
                        <CardContent className="p-5">
                            <p className="flex items-center gap-2 font-bold text-[#059669]">
                                <CheckCircle2 className="h-5 w-5" /> Kupon
                                berhasil divalidasi
                            </p>
                            <p className="mt-1 text-sm text-[#065F46]">
                                {result.menu_name} · Struk{' '}
                                {result.receipt_number} · Diskon{' '}
                                {rupiah(result.discount_amount)} · Komisi
                                kreator {rupiah(result.commission_amount)}
                            </p>
                            <Button
                                className="mt-3 h-10 rounded-xl bg-[#059669] hover:bg-[#047857]"
                                onClick={reset}
                            >
                                Validasi kupon berikutnya
                            </Button>
                        </CardContent>
                    </Card>
                )}

                {error && (
                    <Card className="rounded-2xl border-[#FECACA] bg-[#FEF2F2]">
                        <CardContent className="flex items-start gap-2 p-4 text-sm text-[#B91C1C]">
                            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />{' '}
                            {error}
                        </CardContent>
                    </Card>
                )}

                {!coupon && !result && (
                    <Card className="rounded-2xl border-[#E2E8F0]">
                        <CardContent className="space-y-4 p-5">
                            <div className="flex gap-3">
                                <Button
                                    onClick={startScanner}
                                    disabled={scanning || busy}
                                    className="h-12 flex-1 rounded-xl bg-[#059669] font-bold hover:bg-[#047857]"
                                >
                                    {scanning ? (
                                        <CameraOff className="mr-2 h-4 w-4" />
                                    ) : (
                                        <Camera className="mr-2 h-4 w-4" />
                                    )}
                                    {scanning
                                        ? 'Kamera aktif...'
                                        : 'Mulai Scan QR'}
                                </Button>
                                <Button
                                    variant="outline"
                                    onClick={() => setManual((prev) => !prev)}
                                    className="h-12 flex-1 rounded-xl border-[#E2E8F0] font-semibold"
                                >
                                    <Keyboard className="mr-2 h-4 w-4" />{' '}
                                    {manual
                                        ? 'Tutup input manual'
                                        : 'Input kode manual'}
                                </Button>
                            </div>

                            <div
                                id="qr-reader"
                                className="w-full overflow-hidden rounded-xl"
                            />

                            {scanning && (
                                <Button
                                    variant="outline"
                                    onClick={stopScanner}
                                    className="h-10 w-full rounded-xl border-[#E2E8F0]"
                                >
                                    <RefreshCw className="mr-2 h-4 w-4" />{' '}
                                    Hentikan kamera
                                </Button>
                            )}

                            {manual && (
                                <form
                                    className="flex gap-2"
                                    onSubmit={(e) => {
                                        e.preventDefault();
                                        void validate({
                                            code: code.toUpperCase(),
                                        });
                                    }}
                                >
                                    <Input
                                        value={code}
                                        onChange={(e) =>
                                            setCode(
                                                e.target.value.toUpperCase(),
                                            )
                                        }
                                        placeholder="FFC-ABC123"
                                        className="h-11 font-mono tracking-widest"
                                    />
                                    <Button
                                        type="submit"
                                        disabled={busy}
                                        className="h-11 rounded-xl bg-[#EA580C] hover:bg-[#C2410C]"
                                    >
                                        <ScanLine className="mr-2 h-4 w-4" />{' '}
                                        Cek
                                    </Button>
                                </form>
                            )}
                        </CardContent>
                    </Card>
                )}

                {coupon && (
                    <Card className="rounded-2xl border-[#E2E8F0]">
                        <CardContent className="space-y-4 p-5">
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <Badge className="bg-[#ECFDF5] text-[10px] font-bold text-[#059669]">
                                        KUPON VALID
                                    </Badge>
                                    <h2 className="mt-1 text-lg font-bold text-[#0F172A]">
                                        {coupon.menu_name}
                                    </h2>
                                    <p className="text-xs text-[#475569]">
                                        {coupon.brand_name} · Kreator{' '}
                                        {coupon.creator_name ?? '-'}
                                    </p>
                                </div>
                                <Button
                                    variant="ghost"
                                    onClick={reset}
                                    className="text-xs text-[#64748B]"
                                >
                                    Batal
                                </Button>
                            </div>

                            <div className="grid grid-cols-2 gap-3 text-sm">
                                <div className="rounded-xl bg-[#F8FAFC] p-3">
                                    <p className="text-[11px] font-semibold text-[#64748B] uppercase">
                                        Harga normal
                                    </p>
                                    <p className="font-bold">
                                        {rupiah(coupon.menu_price)}
                                    </p>
                                </div>
                                <div className="rounded-xl bg-[#ECFDF5] p-3">
                                    <p className="text-[11px] font-semibold text-[#059669] uppercase">
                                        Diskon
                                    </p>
                                    <p className="font-bold text-[#059669]">
                                        {rupiah(coupon.discount_amount)} (
                                        {coupon.discount_percent}%)
                                    </p>
                                </div>
                                <div className="rounded-xl bg-[#F8FAFC] p-3">
                                    <p className="text-[11px] font-semibold text-[#64748B] uppercase">
                                        Min. transaksi
                                    </p>
                                    <p className="font-bold">
                                        {rupiah(coupon.min_order_amount)}
                                    </p>
                                </div>
                                <div className="rounded-xl bg-[#FFF7ED] p-3">
                                    <p className="text-[11px] font-semibold text-[#EA580C] uppercase">
                                        Komisi kreator
                                    </p>
                                    <p className="font-bold text-[#EA580C]">
                                        {rupiah(coupon.commission_amount)}
                                    </p>
                                </div>
                            </div>

                            <form
                                onSubmit={redeem}
                                className="space-y-3 border-t border-[#E2E8F0] pt-4"
                            >
                                <div>
                                    <Label className="text-xs font-semibold tracking-wider text-[#475569] uppercase">
                                        Nomor struk / nota
                                    </Label>
                                    <Input
                                        value={receipt}
                                        onChange={(e) =>
                                            setReceipt(e.target.value)
                                        }
                                        required
                                        placeholder="STR-20261204-001"
                                        className="mt-1 h-11"
                                    />
                                </div>
                                <div>
                                    <Label className="text-xs font-semibold tracking-wider text-[#475569] uppercase">
                                        Total nominal belanja (Rp)
                                    </Label>
                                    <Input
                                        type="number"
                                        value={amount}
                                        onChange={(e) =>
                                            setAmount(e.target.value)
                                        }
                                        required
                                        min={coupon.min_order_amount}
                                        placeholder={String(
                                            coupon.min_order_amount,
                                        )}
                                        className="mt-1 h-11 font-mono font-bold"
                                    />
                                </div>
                                <Button
                                    type="submit"
                                    disabled={busy}
                                    className="h-12 w-full rounded-xl bg-[#EA580C] font-bold hover:bg-[#C2410C]"
                                >
                                    {busy
                                        ? 'Memproses...'
                                        : 'Konfirmasi Pemakaian Kupon'}
                                </Button>
                            </form>
                        </CardContent>
                    </Card>
                )}

                <Card className="rounded-2xl border-[#E2E8F0]">
                    <CardContent className="p-5">
                        <div className="mb-3 flex items-center justify-between">
                            <h2 className="font-bold text-[#0F172A]">
                                Transaksi Hari Ini
                            </h2>
                            <p className="text-xs text-[#475569]">
                                {history.length} redemption ·{' '}
                                {rupiah(todayTotal)}
                            </p>
                        </div>

                        {history.length === 0 ? (
                            <p className="text-sm text-[#64748B]">
                                Belum ada transaksi hari ini.
                            </p>
                        ) : (
                            <div className="divide-y divide-[#E2E8F0]">
                                {history.map((item) => (
                                    <div
                                        key={item.id}
                                        className="flex items-center justify-between gap-3 py-2.5 text-xs"
                                    >
                                        <div>
                                            <p className="font-semibold text-[#0F172A]">
                                                {item.campaign_name}
                                            </p>
                                            <p className="text-[#64748B]">
                                                {item.receipt_number} ·{' '}
                                                {item.created_at
                                                    ? new Date(
                                                          item.created_at,
                                                      ).toLocaleTimeString(
                                                          'id-ID',
                                                      )
                                                    : ''}
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <p className="font-semibold">
                                                {rupiah(
                                                    item.total_transaction_amount,
                                                )}
                                            </p>
                                            <p className="text-[#059669]">
                                                diskon{' '}
                                                {rupiah(item.discount_amount)}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
