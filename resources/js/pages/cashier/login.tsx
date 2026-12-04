import { Head, Link, useForm } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { QrCode } from 'lucide-react';

export default function CashierLogin() {
    const { data, setData, post, processing, errors } = useForm({
        outlet_code: '',
        pin: '',
    });

    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAFC] p-4">
            <Head title="Login Kasir - FoodFluence" />

            <Card className="w-full max-w-md rounded-3xl border border-[#E2E8F0] bg-white p-8 shadow-xl">
                <div className="mb-8 text-center">
                    <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#ECFDF5]">
                        <QrCode className="h-8 w-8 text-[#059669]" />
                    </div>
                    <h1 className="text-2xl font-bold text-[#0F172A]">
                        Login Kasir
                    </h1>
                    <p className="mt-1 text-xs text-[#475569]">
                        Masukkan Kode Gerai dan PIN 6-Digit
                    </p>
                </div>

                <form
                    className="space-y-6"
                    onSubmit={(e) => {
                        e.preventDefault();
                        post('/cashier/login');
                    }}
                >
                    <div>
                        <Label className="text-xs font-semibold tracking-wider text-[#64748B] uppercase">
                            Kode Gerai
                        </Label>
                        <Input
                            value={data.outlet_code}
                            onChange={(e) =>
                                setData(
                                    'outlet_code',
                                    e.target.value.toUpperCase(),
                                )
                            }
                            placeholder="Contoh: KK-SDR-01"
                            className="mt-1 h-12 text-center font-mono text-lg font-bold tracking-widest"
                            autoComplete="off"
                        />
                        {errors.outlet_code && (
                            <p className="mt-1 text-xs text-[#EF4444]">
                                {errors.outlet_code}
                            </p>
                        )}
                    </div>

                    <div>
                        <Label className="text-xs font-semibold tracking-wider text-[#64748B] uppercase">
                            PIN Kasir (6-Digit)
                        </Label>
                        <Input
                            type="password"
                            inputMode="numeric"
                            maxLength={6}
                            value={data.pin}
                            onChange={(e) =>
                                setData(
                                    'pin',
                                    e.target.value
                                        .replace(/\D/g, '')
                                        .slice(0, 6),
                                )
                            }
                            placeholder="••••••"
                            className="mt-1 h-14 text-center font-mono text-2xl tracking-[0.5em]"
                            autoComplete="off"
                        />
                        {errors.pin && (
                            <p className="mt-1 text-xs text-[#EF4444]">
                                {errors.pin}
                            </p>
                        )}
                    </div>

                    <Button
                        type="submit"
                        disabled={processing}
                        className="h-13 w-full rounded-xl bg-[#059669] text-base font-bold shadow-sm hover:bg-[#047857]"
                    >
                        {processing ? 'Memeriksa...' : 'Masuk ke Scanner'}
                    </Button>

                    <div className="pt-2 text-center">
                        <Link
                            href="/login"
                            className="text-xs text-[#64748B] hover:text-[#059669]"
                        >
                            ← Kembali ke Halaman Login Utama
                        </Link>
                    </div>
                </form>
            </Card>
        </div>
    );
}
