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
        <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center p-4">
            <Head title="Login Kasir - FoodFluence" />

            <Card className="w-full max-w-md p-8 rounded-3xl border border-[#E2E8F0] shadow-xl bg-white">
                <div className="text-center mb-8">
                    <div className="w-16 h-16 mx-auto mb-4 bg-[#ECFDF5] rounded-2xl flex items-center justify-center">
                        <QrCode className="w-8 h-8 text-[#059669]" />
                    </div>
                    <h1 className="text-2xl font-bold text-[#0F172A]">Login Kasir</h1>
                    <p className="text-[#475569] text-xs mt-1">Masukkan Kode Gerai dan PIN 6-Digit</p>
                </div>

                <form
                    className="space-y-6"
                    onSubmit={(e) => {
                        e.preventDefault();
                        post('/cashier/login');
                    }}
                >
                    <div>
                        <Label className="text-xs font-semibold text-[#64748B] uppercase tracking-wider">Kode Gerai</Label>
                        <Input
                            value={data.outlet_code}
                            onChange={(e) => setData('outlet_code', e.target.value.toUpperCase())}
                            placeholder="Contoh: KK-SDR-01"
                            className="mt-1 h-12 text-center text-lg tracking-widest font-mono font-bold"
                            autoComplete="off"
                        />
                        {errors.outlet_code && <p className="text-xs text-[#EF4444] mt-1">{errors.outlet_code}</p>}
                    </div>

                    <div>
                        <Label className="text-xs font-semibold text-[#64748B] uppercase tracking-wider">PIN Kasir (6-Digit)</Label>
                        <Input
                            type="password"
                            inputMode="numeric"
                            maxLength={6}
                            value={data.pin}
                            onChange={(e) => setData('pin', e.target.value.replace(/\D/g, '').slice(0, 6))}
                            placeholder="••••••"
                            className="mt-1 h-14 text-center text-2xl tracking-[0.5em] font-mono"
                            autoComplete="off"
                        />
                        {errors.pin && <p className="text-xs text-[#EF4444] mt-1">{errors.pin}</p>}
                    </div>

                    <Button
                        type="submit"
                        disabled={processing}
                        className="w-full h-13 text-base font-bold bg-[#059669] hover:bg-[#047857] rounded-xl shadow-sm"
                    >
                        {processing ? 'Memeriksa...' : 'Masuk ke Scanner'}
                    </Button>

                    <div className="text-center pt-2">
                        <Link href="/login" className="text-xs text-[#64748B] hover:text-[#059669]">
                            ← Kembali ke Halaman Login Utama
                        </Link>
                    </div>
                </form>
            </Card>
        </div>
    );
}
