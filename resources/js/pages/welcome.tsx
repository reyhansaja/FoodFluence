import { Head, Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
    Calculator,
    ShieldCheck,
    QrCode,
    Sparkles,
    CheckCircle2,
    Store,
    Users,
    Receipt,
} from 'lucide-react';

export default function Welcome() {
    return (
        <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
            <Head title="FoodFluence - Promosi Kuliner Terukur, Untung Dibagi Adil" />

            {/* Top Navigation */}
            <nav className="sticky top-0 z-50 border-b border-[#E2E8F0] bg-white/90 backdrop-blur-md">
                <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
                    <div className="flex items-center gap-8">
                        <Link
                            href="/"
                            className="flex items-center gap-2 text-xl font-bold text-[#059669]"
                        >
                            <svg
                                className="h-7 w-7"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"
                                />
                            </svg>
                            FoodFluence
                        </Link>

                        <div className="hidden items-center gap-6 text-sm font-semibold text-[#475569] md:flex">
                            <a
                                href="#cara-kerja"
                                className="transition-colors hover:text-[#059669]"
                            >
                                Cara Kerja
                            </a>
                            <Link
                                href="/merchant/ai-calculator"
                                className="transition-colors hover:text-[#059669]"
                            >
                                Kalkulator ROI
                            </Link>
                            <Link
                                href="/creator/marketplace"
                                className="transition-colors hover:text-[#059669]"
                            >
                                Bursa Kampanye
                            </Link>
                            <Link
                                href="/cashier/login"
                                className="transition-colors hover:text-[#EA580C]"
                            >
                                Scanner Kasir
                            </Link>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <Link href="/login">
                            <Button
                                variant="ghost"
                                className="text-sm font-semibold text-[#475569] hover:text-[#0F172A]"
                            >
                                Masuk
                            </Button>
                        </Link>
                        <Link href="/register">
                            <Button className="h-10 rounded-xl bg-[#059669] px-5 text-sm font-semibold text-white shadow-sm hover:bg-[#047857]">
                                Daftar Gratis
                            </Button>
                        </Link>
                    </div>
                </div>
            </nav>

            {/* Hero Section (2-Column) */}
            <header className="mx-auto max-w-7xl px-6 pt-16 pb-20">
                <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
                    {/* Left Column */}
                    <div className="space-y-6 lg:col-span-7">
                        <div className="inline-flex items-center gap-2 rounded-full border border-[#059669]/20 bg-[#ECFDF5] px-3.5 py-1.5 text-xs font-bold tracking-wide text-[#059669]">
                            <Sparkles className="h-4 w-4" /> Platform Kolaborasi
                            Kuliner & Kreator Lokal Terukur
                        </div>

                        <h1 className="text-4xl leading-[1.15] font-extrabold tracking-tight text-[#0F172A] sm:text-5xl lg:text-6xl">
                            Promosi Kuliner Terukur, <br />
                            <span className="text-[#059669]">
                                Untung Dibagi Adil.
                            </span>
                        </h1>

                        <p className="max-w-xl text-lg leading-relaxed text-[#475569]">
                            Hubungkan kedai F&B dengan *nano & micro-influencer*
                            lokal lewat simulasi margin anti-boncos bertenaga
                            AI, proteksi escrow, dan pelacakan QR kupon langsung
                            di kasir toko fisik.
                        </p>

                        <div className="flex flex-col gap-4 pt-2 sm:flex-row">
                            <Link href="/register">
                                <Button className="h-12 w-full rounded-xl bg-[#059669] px-7 text-base font-bold text-white shadow-sm hover:bg-[#047857] sm:w-auto">
                                    <Store className="mr-2 h-5 w-5" /> Daftar
                                    sebagai UMKM F&B
                                </Button>
                            </Link>
                            <Link href="/creator/marketplace">
                                <Button className="h-12 w-full rounded-xl bg-[#EA580C] px-7 text-base font-bold text-white shadow-sm hover:bg-[#C2410C] sm:w-auto">
                                    <Users className="mr-2 h-5 w-5" /> Gabung
                                    sebagai Kreator
                                </Button>
                            </Link>
                        </div>

                        <div className="flex items-center gap-6 pt-4 text-xs font-semibold text-[#64748B]">
                            <span className="flex items-center gap-1.5">
                                <CheckCircle2 className="h-4 w-4 text-[#059669]" />{' '}
                                Tanpa Ganti Mesin Kasir / QRIS
                            </span>
                            <span className="flex items-center gap-1.5">
                                <CheckCircle2 className="h-4 w-4 text-[#059669]" />{' '}
                                Escrow Aman Berizin BI
                            </span>
                        </div>
                    </div>

                    {/* Right Column: Interactive SaaS UI Mockup */}
                    <div className="relative lg:col-span-5">
                        <div className="relative mx-auto max-w-md space-y-4">
                            {/* Card 1: AI Decision Simulator */}
                            <div className="relative z-10 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xl transition-transform duration-300 hover:-translate-y-1">
                                <div className="mb-3 flex items-start justify-between">
                                    <div className="flex items-center gap-2">
                                        <div className="rounded-lg bg-[#ECFDF5] p-2 text-[#059669]">
                                            <Calculator className="h-4 w-4" />
                                        </div>
                                        <div>
                                            <p className="text-xs font-bold text-[#0F172A]">
                                                AI Margin Simulator
                                            </p>
                                            <p className="text-[10px] text-[#64748B]">
                                                Es Kopi Susu Aren • HPP Rp8.000
                                            </p>
                                        </div>
                                    </div>
                                    <Badge className="bg-[#ECFDF5] text-[10px] font-bold text-[#059669]">
                                        LAYAK • MARGIN AMAN
                                    </Badge>
                                </div>

                                <div className="mb-3 space-y-1.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                                    <div className="flex justify-between text-xs">
                                        <span className="text-[#64748B]">
                                            Break-Even Point (BEP):
                                        </span>
                                        <span className="font-bold text-[#0F172A]">
                                            22 dari 50 Kupon
                                        </span>
                                    </div>
                                    <div className="h-2 overflow-hidden rounded-full bg-[#E2E8F0]">
                                        <div
                                            className="h-full rounded-full bg-[#059669]"
                                            style={{ width: '68%' }}
                                        ></div>
                                    </div>
                                    <p className="text-[10px] font-semibold text-[#059669]">
                                        Proyeksi Laba Bersih Kedai: +Rp 312.500
                                    </p>
                                </div>
                            </div>

                            {/* Card 2: Cashier Validated Ticket */}
                            <div className="relative z-20 rounded-2xl border border-[#059669]/30 bg-white p-5 shadow-xl transition-transform duration-300 hover:-translate-y-1 sm:-ml-6">
                                <div className="mb-3 flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <div className="rounded-lg bg-[#ECFDF5] p-2 text-[#059669]">
                                            <QrCode className="h-4 w-4" />
                                        </div>
                                        <div>
                                            <p className="text-xs font-bold text-[#0F172A]">
                                                Validasi Kasir Fisik Toko
                                            </p>
                                            <p className="text-[10px] text-[#64748B]">
                                                Kode Token: FF-KOPISUSU-9821
                                            </p>
                                        </div>
                                    </div>
                                    <Badge className="bg-[#ECFDF5] text-[10px] font-bold text-[#059669]">
                                        KUPON VALID 15%
                                    </Badge>
                                </div>

                                <div className="flex items-center justify-between rounded-xl border border-[#059669]/20 bg-[#ECFDF5]/50 p-3 text-xs">
                                    <span className="font-bold text-[#059669]">
                                        Bagi Hasil Otomatis:
                                    </span>
                                    <span className="font-bold text-[#0F172A] tabular-nums">
                                        +Rp 3.000 ke Kreator
                                    </span>
                                </div>
                            </div>

                            {/* Decorative blur backdrop */}
                            <div className="absolute -inset-4 -z-10 rounded-3xl bg-gradient-to-r from-[#059669]/10 to-[#EA580C]/10 blur-2xl"></div>
                        </div>
                    </div>
                </div>
            </header>

            {/* How It Works (4-Step Horizontal Cards) */}
            <section
                id="cara-kerja"
                className="border-y border-[#E2E8F0] bg-white py-20"
            >
                <div className="mx-auto max-w-7xl px-6">
                    <div className="mx-auto mb-16 max-w-2xl space-y-3 text-center">
                        <Badge className="bg-[#ECFDF5] px-3 py-1 text-xs font-bold text-[#059669]">
                            Alur Kerja 4 Langkah
                        </Badge>
                        <h2 className="text-3xl font-extrabold text-[#0F172A]">
                            Bagaimana FoodFluence Bekerja?
                        </h2>
                        <p className="text-sm text-[#475569]">
                            Solusi lengkap dari pra-kampanye hingga pembayaran
                            di meja kasir tanpa kerumitan teknis.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
                        {[
                            {
                                step: '01',
                                title: 'Hitung Margin via AI',
                                desc: 'Masukkan harga menu dan HPP modal bahan. AI menghitung titik impas (BEP) dan mencocokkan tarif kreator.',
                                icon: Calculator,
                            },
                            {
                                step: '02',
                                title: 'Kunci MOU & Escrow',
                                desc: 'Kontrak digital otomatis diterbitkan. Dana DP dan deposit kupon tersimpan aman di rekening escrow berizin BI.',
                                icon: ShieldCheck,
                            },
                            {
                                step: '03',
                                title: 'Sebar Kupon Dinamis',
                                desc: 'Kreator membagikan link promo unik ke penonton. Calon pembeli mengklaim kode QR sekali pakai berbatas waktu.',
                                icon: QrCode,
                            },
                            {
                                step: '04',
                                title: 'Scan di Kasir & Bagi Hasil',
                                desc: 'Kasir memindai QR di browser toko. Kuota berkurang 1 dan komisi bagi hasil langsung cair ke dompet kreator.',
                                icon: Receipt,
                            },
                        ].map((item) => {
                            const IconComponent = item.icon;
                            return (
                                <div
                                    key={item.step}
                                    className="group relative rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-6 transition-all hover:border-[#059669]"
                                >
                                    <span className="mb-4 block font-mono text-3xl font-black text-[#CBD5E1] transition-colors group-hover:text-[#059669]/30">
                                        {item.step}
                                    </span>
                                    <div className="mb-4 w-fit rounded-xl border border-[#E2E8F0] bg-white p-3 text-[#059669] shadow-xs">
                                        <IconComponent className="h-6 w-6" />
                                    </div>
                                    <h3 className="mb-2 text-base font-bold text-[#0F172A]">
                                        {item.title}
                                    </h3>
                                    <p className="text-xs leading-relaxed text-[#475569]">
                                        {item.desc}
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* SDG 8 Impact Strip */}
            <section className="bg-[#F8FAFC] py-16">
                <div className="mx-auto max-w-7xl px-6">
                    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#059669] to-[#047857] p-8 text-white shadow-xl sm:p-12">
                        <div className="relative z-10 grid grid-cols-1 gap-8 text-center md:grid-cols-3 md:text-left">
                            <div className="space-y-2">
                                <span className="rounded-full bg-white/20 px-2.5 py-1 text-[11px] font-bold text-white uppercase">
                                    SDG 8.3 • Akselerasi UMKM
                                </span>
                                <h3 className="text-2xl font-bold">
                                    Cegah Kerugian Promosi
                                </h3>
                                <p className="text-sm text-white/80">
                                    Menghilangkan risiko promosi boncos bagi
                                    kedai kuliner lokal lewat formula AI
                                    Break-Even Point.
                                </p>
                            </div>

                            <div className="space-y-2">
                                <span className="rounded-full bg-white/20 px-2.5 py-1 text-[11px] font-bold text-white uppercase">
                                    SDG 8.5 • Kerja Layak
                                </span>
                                <h3 className="text-2xl font-bold">
                                    Perlindungan Kreator Muda
                                </h3>
                                <p className="text-sm text-white/80">
                                    Jaminan kepastian pembayaran Base DP dan
                                    komisi terukur bebas pemotongan perantara
                                    ilegal.
                                </p>
                            </div>

                            <div className="space-y-2">
                                <span className="rounded-full bg-white/20 px-2.5 py-1 text-[11px] font-bold text-white uppercase">
                                    SDG 10.2 • Transparansi
                                </span>
                                <h3 className="text-2xl font-bold">
                                    100% Auto-Refund Saldo
                                </h3>
                                <p className="text-sm text-white/80">
                                    Sisa saldo deposit kupon yang kedaluwarsa
                                    otomatis dikembalikan ke rekening pemilik
                                    kedai F&B.
                                </p>
                            </div>
                        </div>

                        {/* Background decorative circles */}
                        <div className="pointer-events-none absolute -top-12 -right-12 h-48 w-48 rounded-full bg-white/10 blur-xl"></div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="border-t border-[#E2E8F0] bg-white py-12">
                <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-6 sm:flex-row">
                    <div className="flex items-center gap-2 text-lg font-bold text-[#059669]">
                        FoodFluence
                    </div>
                    <p className="text-xs text-[#64748B]">
                        © 2026 FoodFluence. Hak Cipta Dilindungi Undang-Undang.
                        Promosi Kuliner Terukur, Untung Dibagi Adil.
                    </p>
                    <div className="flex gap-4 text-xs font-semibold text-[#475569]">
                        <Link
                            href="/merchant/dashboard"
                            className="hover:text-[#059669]"
                        >
                            Dasbor Gerai
                        </Link>
                        <Link
                            href="/creator/dashboard"
                            className="hover:text-[#059669]"
                        >
                            Dasbor Kreator
                        </Link>
                        <Link
                            href="/cashier/login"
                            className="hover:text-[#059669]"
                        >
                            Scanner Kasir
                        </Link>
                    </div>
                </div>
            </footer>
        </div>
    );
}
