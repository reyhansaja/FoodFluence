import { Form, Head } from '@inertiajs/react';
import { Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { store } from '@/routes/login';
import { request } from '@/routes/password';
import { register } from '@/routes';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { useState } from 'react';

type Props = {
    status?: string;
    canResetPassword: boolean;
};

export default function Login({ canResetPassword }: Props) {
    const [showPassword, setShowPassword] = useState(false);

    return (
        <>
            <Head title="Masuk - FoodFluence" />

            <div className="flex min-h-screen">
                {/* Left Panel - Branding */}
                <div className="hidden flex-col justify-between bg-[#059669] p-12 text-white lg:flex lg:w-1/2">
                    <div>
                        <div className="mb-8 text-2xl font-bold">
                            FoodFluence
                        </div>
                        <p className="mb-12 text-lg text-white/80">
                            Platform kolaborasi kuliner & kreator lokal
                            terpercaya
                        </p>

                        <div className="mb-8 rounded-xl bg-white/10 p-6">
                            <p className="mb-2 font-semibold">
                                Pratinjau Metrik
                            </p>
                            <p className="text-white/90">
                                42 Kupon Tervalidasi di Kasir
                            </p>
                            <p className="text-white/90">ROI +215%</p>
                        </div>

                        <div className="space-y-4 text-white/80">
                            <div className="flex items-center gap-3">
                                <div className="h-2 w-2 rounded-full bg-white/50"></div>
                                <span>
                                    Dana aman di rekening Escrow berizin BI
                                </span>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="h-2 w-2 rounded-full bg-white/50"></div>
                                <span>
                                    Auto-refund sisa kupon tidak terpakai
                                </span>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="h-2 w-2 rounded-full bg-white/50"></div>
                                <span>Kontrak digital MOU otomatis</span>
                            </div>
                        </div>
                    </div>
                    <div className="text-center text-sm text-white/50">
                        © 2024 FoodFluence. Promosi Kuliner Terukur, Untung
                        Dibagi Adil.
                    </div>
                </div>

                {/* Right Panel - Form */}
                <div className="flex w-full items-center justify-center bg-[#F8FAFC] p-8 lg:w-1/2">
                    <div className="w-full max-w-md">
                        <div className="mb-8 text-center">
                            <h1 className="text-2xl font-bold text-[#0F172A]">
                                Selamat Datang Kembali
                            </h1>
                            <p className="mt-2 text-[#475569]">
                                Masuk untuk melanjutkan ke dasbor
                            </p>
                        </div>

                        {/* Form */}
                        <Form
                            {...store.form()}
                            resetOnSuccess={['password']}
                            className="space-y-4"
                        >
                            {({ processing, errors }) => (
                                <>
                                    <div>
                                        <Label
                                            htmlFor="email_phone"
                                            className="text-sm font-medium text-[#475569]"
                                        >
                                            Email / Nomor WhatsApp
                                        </Label>
                                        <Input
                                            id="email_phone"
                                            name="email"
                                            type="text"
                                            required
                                            autoFocus
                                            autoComplete="email"
                                            placeholder="email@example.com atau 08xxxxxxxxxx"
                                            className="mt-1"
                                        />
                                        {errors.email && (
                                            <p className="mt-1 text-sm text-[#EF4444]">
                                                {errors.email}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <Label
                                            htmlFor="password"
                                            className="text-sm font-medium text-[#475569]"
                                        >
                                            Kata Sandi
                                        </Label>
                                        <div className="relative mt-1">
                                            <Input
                                                id="password"
                                                name="password"
                                                type={
                                                    showPassword
                                                        ? 'text'
                                                        : 'password'
                                                }
                                                required
                                                autoComplete="current-password"
                                                placeholder="Kata sandi"
                                                className="pr-10"
                                            />
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setShowPassword(
                                                        !showPassword,
                                                    )
                                                }
                                                className="absolute top-1/2 right-3 -translate-y-1/2 text-[#94A3B8] hover:text-[#059669]"
                                            >
                                                {showPassword ? (
                                                    <EyeOff className="h-5 w-5" />
                                                ) : (
                                                    <Eye className="h-5 w-5" />
                                                )}
                                            </button>
                                        </div>
                                        {errors.password && (
                                            <p className="mt-1 text-sm text-[#EF4444]">
                                                {errors.password}
                                            </p>
                                        )}
                                    </div>

                                    <div className="flex items-center justify-between">
                                        <label className="flex items-center gap-2">
                                            <Checkbox
                                                id="remember"
                                                name="remember"
                                            />
                                            <span className="text-sm text-[#475569]">
                                                Ingat saya
                                            </span>
                                        </label>
                                        {canResetPassword && (
                                            <Link
                                                href={request()}
                                                className="text-sm text-[#059669] hover:underline"
                                            >
                                                Lupa Kata Sandi?
                                            </Link>
                                        )}
                                    </div>

                                    <Button
                                        type="submit"
                                        className="mt-4 w-full bg-[#059669] hover:bg-[#047857]"
                                        disabled={processing}
                                    >
                                        {processing && (
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        )}
                                        Masuk Sekarang
                                    </Button>
                                </>
                            )}
                        </Form>

                        <p className="mt-6 text-center text-sm text-[#475569]">
                            Belum punya akun?{' '}
                            <Link
                                href={register()}
                                className="font-medium text-[#059669] hover:underline"
                            >
                                Daftar Gratis
                            </Link>
                        </p>

                        {/* Cashier Quick Access */}
                        <div className="mt-8 rounded-xl border border-[#E2E8F0] bg-white p-4">
                            <p className="mb-3 text-sm text-[#475569]">
                                Anda staf kasir kedai?
                            </p>
                            <Link
                                href="/cashier/login"
                                className="block text-center font-medium text-[#EA580C] hover:underline"
                            >
                                Buka Scanner Kasir (Login PIN Gerai)
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
