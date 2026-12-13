import { Head, Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Copy,
    Check,
    ExternalLink,
    ShieldCheck,
    UploadCloud,
    Plus,
} from 'lucide-react';
import CreatorLayout from '@/layouts/creator-layout';
import { useState } from 'react';

interface CreatorCampaignRow {
    id: number;
    slug: string;
    menu_name: string;
    status: string;
    claimable: boolean;
    quota: number;
    redeemed: number;
}

interface Props {
    couponSlug: string | null;
    campaigns: CreatorCampaignRow[];
}

export default function CreatorCampaigns({ couponSlug, campaigns }: Props) {
    const [copied, setCopied] = useState<string | null>(null);
    const [videoInput, setVideoInput] = useState('');
    const [submittedVideo, setSubmittedVideo] = useState(false);

    const handleCopy = (slug: string) => {
        const fullUrl = `${window.location.origin}/c/${slug}`;
        void navigator.clipboard.writeText(fullUrl);
        setCopied(slug);
        setTimeout(() => setCopied(null), 2000);
    };

    const handleVideoSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!videoInput) return;
        setSubmittedVideo(true);
        setTimeout(() => setSubmittedVideo(false), 4000);
    };

    return (
        <CreatorLayout activeItem="/creator/campaigns">
            <Head title="Kampanye Kolaborasi Saya - FoodFluence" />

            <div className="mx-auto max-w-6xl p-4 sm:p-6 lg:p-8">
                <header className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-bold text-[#0F172A]">
                            Kampanye Kolaborasi Saya
                        </h1>
                        <p className="mt-1 text-sm text-[#475569]">
                            Kelola konten video tayang, pantau pencairan Base
                            DP, dan salin tautan kupon unik untuk audiens Anda.
                        </p>
                    </div>

                    <Link href="/creator/marketplace">
                        <Button className="h-11 rounded-xl bg-[#EA580C] px-6 text-sm font-semibold shadow-sm hover:bg-[#C2410C]">
                            <Plus className="mr-2 h-4 w-4" /> Cari Lowongan Baru
                        </Button>
                    </Link>
                </header>

                <div className="mb-6 space-y-3">
                    <h2 className="text-sm font-bold tracking-wider text-[#475569] uppercase">
                        Kampanye Kolaborasi Anda ({campaigns.length})
                    </h2>
                    {campaigns.length === 0 && (
                        <Card className="rounded-2xl border-[#E2E8F0]">
                            <CardContent className="py-8 text-center text-sm text-[#64748B]">
                                Belum ada kampanye yang disetujui merchant.
                            </CardContent>
                        </Card>
                    )}
                    {campaigns.map((row) => (
                        <Card
                            key={row.id}
                            className="rounded-2xl border-[#E2E8F0] shadow-sm"
                        >
                            <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                                <div>
                                    <p className="font-semibold text-[#0F172A]">
                                        {row.menu_name}
                                    </p>
                                    <p className="text-xs text-[#64748B]">
                                        {row.status} · kupon {row.redeemed}/
                                        {row.quota}
                                    </p>
                                </div>
                                {row.claimable ? (
                                    <Button
                                        size="sm"
                                        onClick={() => handleCopy(row.slug)}
                                        className="h-9 rounded-xl bg-[#059669] text-xs font-semibold hover:bg-[#047857]"
                                    >
                                        {copied === row.slug ? (
                                            <>
                                                <Check className="mr-1.5 h-3.5 w-3.5" />
                                                Tersalin!
                                            </>
                                        ) : (
                                            <>
                                                <Copy className="mr-1.5 h-3.5 w-3.5" />
                                                Salin Tautan Kupon
                                            </>
                                        )}
                                    </Button>
                                ) : (
                                    <span className="rounded-xl border border-dashed border-[#E2E8F0] px-3 py-2 text-xs font-semibold text-[#94A3B8]">
                                        Kupon belum aktif
                                    </span>
                                )}
                            </CardContent>
                        </Card>
                    ))}
                </div>

                <div className="space-y-6">
                    {/* Campaign 1: Active DP Released */}
                    <Card className="overflow-hidden rounded-2xl border-[#E2E8F0] shadow-sm transition-shadow hover:shadow-md">
                        <CardContent className="p-6">
                            <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                                <div className="space-y-1">
                                    <div className="flex items-center gap-3">
                                        <h2 className="text-lg font-bold text-[#0F172A]">
                                            Kopi Kenangan - Es Kopi Susu Gula
                                            Aren
                                        </h2>
                                        <Badge className="border-[#059669]/20 bg-[#ECFDF5] px-2.5 py-1 text-xs font-bold text-[#059669]">
                                            DP_RELEASED • Kupon Aktif
                                        </Badge>
                                    </div>
                                    <p className="text-xs text-[#475569]">
                                        Skema:{' '}
                                        <span className="font-semibold text-[#0F172A]">
                                            Base DP Rp100.000 + Komisi
                                            Rp3.000/scan kasir
                                        </span>{' '}
                                        • Target: 50 Kupon
                                    </p>
                                </div>

                                <div className="flex items-center gap-2">
                                    <a
                                        href="https://tiktok.com/@andi.kuliner"
                                        target="_blank"
                                        rel="noreferrer"
                                        className="flex items-center gap-1 text-xs font-semibold text-[#059669] hover:underline"
                                    >
                                        <ExternalLink className="h-3.5 w-3.5" />{' '}
                                        Video Tayang Terverifikasi
                                    </a>
                                </div>
                            </div>

                            {/* Coupon Unique Link Share Card */}
                            <div className="mb-6 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                                <Label className="mb-2 block text-xs font-semibold tracking-wider text-[#475569] uppercase">
                                    Tautan Klaim Kupon Unik Anda (Taruh di Bio /
                                    Caption Video)
                                </Label>
                                <div className="flex gap-2">
                                    <Input
                                        value={
                                            couponSlug
                                                ? `${typeof window !== 'undefined' ? window.location.origin : 'https://foodfluence.id'}/c/${couponSlug}`
                                                : 'Belum ada kampanye aktif'
                                        }
                                        readOnly
                                        className="h-11 bg-white font-mono text-sm"
                                    />
                                    <Button
                                        onClick={() =>
                                            couponSlug && handleCopy(couponSlug)
                                        }
                                        disabled={!couponSlug}
                                        className="h-11 rounded-xl bg-[#059669] px-5 text-sm font-semibold hover:bg-[#047857]"
                                    >
                                        {couponSlug && copied === couponSlug ? (
                                            <>
                                                <Check className="mr-1.5 h-4 w-4" />{' '}
                                                Tersalin!
                                            </>
                                        ) : (
                                            <>
                                                <Copy className="mr-1.5 h-4 w-4" />{' '}
                                                Salin Tautan
                                            </>
                                        )}
                                    </Button>
                                </div>
                                <p className="mt-2 text-[11px] text-[#64748B]">
                                    Setiap kali penonton mengeklaim kupon dari
                                    tautan ini dan menggunakannya di kasir toko,
                                    saldo Anda otomatis bertambah{' '}
                                    <span className="font-bold text-[#059669]">
                                        Rp3.000
                                    </span>{' '}
                                    secara instan.
                                </p>
                            </div>

                            {/* Progress & Income */}
                            <div className="grid grid-cols-1 gap-4 border-t border-[#E2E8F0] pt-4 md:grid-cols-3">
                                <div>
                                    <span className="mb-1 block text-[11px] font-semibold tracking-wider text-[#64748B] uppercase">
                                        Status Base DP
                                    </span>
                                    <p className="flex items-center gap-1 text-sm font-bold text-[#059669]">
                                        <Check className="h-4 w-4" /> Rp100.000
                                        (Sudah Cair ke Saldo)
                                    </p>
                                </div>

                                <div>
                                    <span className="mb-1 block text-[11px] font-semibold tracking-wider text-[#64748B] uppercase">
                                        Total Kupon Terpakai di Kasir
                                    </span>
                                    <p className="text-base font-bold text-[#0F172A] tabular-nums">
                                        18 / 50 kupon{' '}
                                        <span className="text-xs font-semibold text-[#EA580C]">
                                            (36%)
                                        </span>
                                    </p>
                                </div>

                                <div>
                                    <span className="mb-1 block text-[11px] font-semibold tracking-wider text-[#64748B] uppercase">
                                        Komisi Kasir Didapat
                                    </span>
                                    <p className="text-base font-bold text-[#059669] tabular-nums">
                                        Rp54.000 (18 x Rp3.000)
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Campaign 2: Pending Video Upload */}
                    <Card className="overflow-hidden rounded-2xl border-[#E2E8F0] shadow-sm transition-shadow hover:shadow-md">
                        <CardContent className="p-6">
                            <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                                <div className="space-y-1">
                                    <div className="flex items-center gap-3">
                                        <h2 className="text-lg font-bold text-[#0F172A]">
                                            Warung Pak Budi - Sate Ayam Madura
                                        </h2>
                                        <Badge className="border-[#D97706]/20 bg-[#FFFBEB] px-2.5 py-1 text-xs font-bold text-[#D97706]">
                                            ESCROW_FUNDED • Menunggu Link Video
                                        </Badge>
                                    </div>
                                    <p className="text-xs text-[#475569]">
                                        Skema:{' '}
                                        <span className="font-semibold text-[#0F172A]">
                                            Base DP Rp80.000 + Komisi
                                            Rp2.500/scan kasir
                                        </span>{' '}
                                        • Target: 40 Kupon
                                    </p>
                                </div>

                                <Badge className="bg-[#EFF6FF] px-3 py-1 text-xs font-bold text-[#2563EB]">
                                    Deposit UMKM Terkunci Aman di Escrow
                                </Badge>
                            </div>

                            {/* Submit Video Form */}
                            <form
                                onSubmit={handleVideoSubmit}
                                className="mb-6 space-y-3 rounded-xl border border-[#EA580C]/20 bg-[#FFF7ED]/50 p-4"
                            >
                                <Label className="block text-xs font-semibold tracking-wider text-[#0F172A] uppercase">
                                    Submit Link Video Tayang (TikTok / Instagram
                                    Reels)
                                </Label>
                                <div className="flex flex-col gap-2 sm:flex-row">
                                    <Input
                                        placeholder="https://www.tiktok.com/@andi.kuliner/video/..."
                                        value={videoInput}
                                        onChange={(e) =>
                                            setVideoInput(e.target.value)
                                        }
                                        className="h-11 flex-1 bg-white"
                                    />
                                    <Button
                                        type="submit"
                                        className="h-11 shrink-0 rounded-xl bg-[#EA580C] px-6 text-sm font-semibold hover:bg-[#C2410C]"
                                    >
                                        <UploadCloud className="mr-2 h-4 w-4" />{' '}
                                        Cairkan DP Rp80.000
                                    </Button>
                                </div>
                                <p className="text-[11px] text-[#475569]">
                                    Setelah link video Anda dikirim, sistem
                                    otomatis memverifikasi konten dan mencairkan
                                    Base DP sebesar{' '}
                                    <span className="font-bold text-[#0F172A]">
                                        Rp80.000
                                    </span>{' '}
                                    ke saldo dompet Anda serta mengaktifkan
                                    tautan kupon pelanggan.
                                </p>

                                {submittedVideo && (
                                    <div className="flex items-center gap-2 rounded-xl border border-[#059669]/30 bg-[#ECFDF5] p-3 text-xs font-bold text-[#059669]">
                                        <ShieldCheck className="h-4 w-4" /> Link
                                        berhasil dikirim! Sistem sedang
                                        memverifikasi tautan konten Anda.
                                    </div>
                                )}
                            </form>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </CreatorLayout>
    );
}
