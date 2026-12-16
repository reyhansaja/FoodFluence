import { Head, Link, useHttp, usePage } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    CheckCircle,
    AlertTriangle,
    Sparkles,
    TrendingUp,
    Calculator,
    ArrowLeft,
    UserCircle,
    Loader2,
    ExternalLink,
} from 'lucide-react';
import { useEffect, useState, type ComponentType } from 'react';
import type { MapPickerProps } from '@/components/map-picker';
import MerchantLayout from '@/layouts/merchant-layout';
import { recommend } from '@/actions/App/Http/Controllers/Api/AiMatchController';

type AiMatchPayload = {
    users_id: number;
    menu_name: string;
    city: string;
    latitude: number;
    longitude: number;
    menu_price: number;
    hpp_cost: number;
    discount_percent: number;
    coupon_quota: number;
};

type CreatorRecommendation = {
    id: number;
    name: string;
    city: string;
    base_dp: number | string;
    badge: string;
    fit_score: number;
    estimated_bep: number;
    portofolio_url: string | null;
    distance_km: number | null;
};

type AiMatchResponse = {
    status: string;
    profit_per_portion: number;
    recommendations: CreatorRecommendation[];
    ai_recommendations: string[];
};

const displayName = (name: string) =>
    name.startsWith('@') ? name : `@${name}`;

const badgeStyles: Record<string, string> = {
    Hemat: 'bg-[#ECFDF5] text-[#059669]',
    Premium: 'bg-[#FFF7ED] text-[#EA580C]',
    'Sesuai Pasar': 'bg-[#F1F5F9] text-[#475569]',
};

export default function AiCalculator() {
    // Merchant yang sedang login; kalau belum login pakai user demo (id 1).
    const usersId =
        (usePage().props.auth?.user as { id: number } | null)?.id ?? 1;

    // Ambil alamat merchant dari props (dipass dari controller)
    const merchantAddress = usePage().props.merchantAddress as {
        city: string | null;
        latitude: number | null;
        longitude: number | null;
    } | null;

    const initialCity = merchantAddress?.city ?? 'Jakarta';
    const initialLatitude = merchantAddress?.latitude ?? -6.2088;
    const initialLongitude = merchantAddress?.longitude ?? 106.8456;

    const form = useHttp<AiMatchPayload, AiMatchResponse>({
        users_id: usersId,
        menu_name: '',
        city: initialCity,
        latitude: initialLatitude,
        longitude: initialLongitude,
        menu_price: 20000,
        hpp_cost: 8000,
        discount_percent: 15,
        coupon_quota: 50,
    });
    const [minOrder, setMinOrder] = useState(30000);
    const [MapPickerComponent, setMapPickerComponent] =
        useState<ComponentType<MapPickerProps> | null>(null);

    useEffect(() => {
        let active = true;

        void import('@/components/map-picker').then((module) => {
            if (active) {
                setMapPickerComponent(() => module.default);
            }
        });

        return () => {
            active = false;
        };
    }, []);
    const [hasResult, setHasResult] = useState(false);
    const [creators, setCreators] = useState<CreatorRecommendation[]>([]);
    const [requestError, setRequestError] = useState<string | null>(null);
    const [results, setResults] = useState({
        bepCoupons: 0,
        profitPerPortion: 0,
        totalProjectedProfit: 0,
        aiSuggestions: [] as string[],
    });

    const isFeasible = results.profitPerPortion > 0;

    const calculateResults = () => {
        const { menu_price, hpp_cost, discount_percent, coupon_quota } =
            form.data;
        const localProfit =
            menu_price - menu_price * (discount_percent / 100) - hpp_cost;

        void form.post(recommend().url, {
            onSuccess: (response) => {
                const best = response.recommendations[0];
                const baseDp = best ? Number(best.base_dp) : 0;
                const totalProjectedProfit =
                    response.profit_per_portion * coupon_quota -
                    baseDp -
                    2500 * coupon_quota;

                setCreators(response.recommendations);
                setRequestError(null);
                setHasResult(true);
                setResults({
                    bepCoupons: best ? best.estimated_bep : 0,
                    profitPerPortion: response.profit_per_portion,
                    totalProjectedProfit: Math.max(0, totalProjectedProfit),
                    aiSuggestions: response.ai_recommendations,
                });
            },
            onError: () => {
                const totalProjectedProfit =
                    localProfit * coupon_quota - 100000 - 2500 * coupon_quota;

                setCreators([]);
                setRequestError(
                    'Gagal menghubungi layanan AI. Hasil di bawah dihitung lokal.',
                );
                setHasResult(true);
                setResults({
                    bepCoupons: Math.ceil(100000 / Math.max(1, localProfit)),
                    profitPerPortion: localProfit,
                    totalProjectedProfit: Math.max(0, totalProjectedProfit),
                    aiSuggestions:
                        localProfit > 0
                            ? [
                                  'Margin aman. Pertimbangkan menaikkan kuota untuk ROI lebih baik.',
                                  'Minimal belanja saat ini cukup optimal.',
                              ]
                            : [
                                  'Margin terlalu tipis. Naikkan harga atau kurangi diskon.',
                                  'Kurangi Base DP kreator atau cari kreator dengan rate lebih rendah.',
                              ],
                });
            },
        });
    };

    return (
        <MerchantLayout activeItem="/merchant/ai-calculator">
            <Head title="Kalkulator AI ROI & Matchmaking - FoodFluence" />

            <div className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
                <nav className="mb-6 flex items-center gap-4">
                    <Link
                        href="/merchant/dashboard"
                        className="rounded-lg p-2 text-[#475569] transition-colors hover:bg-[#F8FAFC] hover:text-[#0F172A]"
                    >
                        <ArrowLeft className="h-5 w-5" />
                    </Link>
                    <div className="flex-1">
                        <h1 className="text-2xl font-bold text-[#0F172A]">
                            Kalkulator AI ROI & Matchmaking
                        </h1>
                        <p className="text-sm text-[#475569]">
                            Simulasi kelayakan finansial kampanye sebelum
                            mengeluarkan dana
                        </p>
                    </div>
                </nav>

                <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_480px]">
                    {/* Left Panel - Inputs */}
                    <div className="space-y-6">
                        <Card className="rounded-2xl border-[#E2E8F0] bg-white shadow-sm">
                            <CardHeader className="border-b border-[#E2E8F0] pb-4">
                                <CardTitle className="flex items-center gap-2 text-base">
                                    <Calculator className="h-5 w-5 text-[#059669]" />
                                    Data Ekonomi Menu & Promosi
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-5 p-6">
                                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                                    <div className="md:col-span-2">
                                        <Label>Nama Menu Promo</Label>
                                        <Input
                                            value={form.data.menu_name}
                                            onChange={(e) =>
                                                form.setData(
                                                    'menu_name',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="Contoh: Es Kopi Susu Gula Aren"
                                            className="mt-1"
                                        />
                                        {form.errors.menu_name && (
                                            <p className="mt-1 text-xs text-[#E11D48]">
                                                {form.errors.menu_name}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <Label>Kota Outlet</Label>
                                        <Input
                                            value={form.data.city}
                                            onChange={(e) =>
                                                form.setData(
                                                    'city',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="Jakarta"
                                            className="mt-1"
                                        />
                                        {form.errors.city && (
                                            <p className="mt-1 text-xs text-[#E11D48]">
                                                {form.errors.city}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <Label>Harga Jual (Rp)</Label>
                                        <Input
                                            type="number"
                                            value={form.data.menu_price}
                                            onChange={(e) =>
                                                form.setData(
                                                    'menu_price',
                                                    parseInt(e.target.value) ||
                                                        0,
                                                )
                                            }
                                            placeholder="20000"
                                            className="mt-1"
                                        />
                                        {form.errors.menu_price && (
                                            <p className="mt-1 text-xs text-[#E11D48]">
                                                {form.errors.menu_price}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <Label>
                                            HPP / Modal Bahan Baku (Rp)
                                        </Label>
                                        <Input
                                            type="number"
                                            value={form.data.hpp_cost}
                                            onChange={(e) =>
                                                form.setData(
                                                    'hpp_cost',
                                                    parseInt(e.target.value) ||
                                                        0,
                                                )
                                            }
                                            placeholder="8000"
                                            className="mt-1"
                                        />
                                        {form.errors.hpp_cost && (
                                            <p className="mt-1 text-xs text-[#E11D48]">
                                                {form.errors.hpp_cost}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <Label>
                                            Diskon Kupon Pelanggan (%)
                                        </Label>
                                        <Input
                                            type="number"
                                            value={form.data.discount_percent}
                                            onChange={(e) =>
                                                form.setData(
                                                    'discount_percent',
                                                    parseInt(e.target.value) ||
                                                        0,
                                                )
                                            }
                                            placeholder="15"
                                            className="mt-1"
                                            max={100}
                                            min={1}
                                        />
                                        {form.errors.discount_percent && (
                                            <p className="mt-1 text-xs text-[#E11D48]">
                                                {form.errors.discount_percent}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <Label>
                                            Syarat Minimal Belanja (Rp)
                                        </Label>
                                        <Input
                                            type="number"
                                            value={minOrder}
                                            onChange={(e) =>
                                                setMinOrder(
                                                    parseInt(e.target.value) ||
                                                        0,
                                                )
                                            }
                                            className="mt-1"
                                        />
                                    </div>
                                    <div>
                                        <Label>Target Kuota Kupon</Label>
                                        <Input
                                            type="number"
                                            value={form.data.coupon_quota}
                                            onChange={(e) =>
                                                form.setData(
                                                    'coupon_quota',
                                                    parseInt(e.target.value) ||
                                                        0,
                                                )
                                            }
                                            className="mt-1"
                                        />
                                        {form.errors.coupon_quota && (
                                            <p className="mt-1 text-xs text-[#E11D48]">
                                                {form.errors.coupon_quota}
                                            </p>
                                        )}
                                    </div>
                                </div>
                                <div>
                                    <Label>Lokasi Outlet</Label>
                                    <p className="mb-2 text-xs text-[#475569]">
                                        Klik peta untuk memindahkan pin. Jarak
                                        ke kreator ikut menentukan fit score.
                                    </p>
                                    {MapPickerComponent ? (
                                        <MapPickerComponent
                                            latitude={form.data.latitude}
                                            longitude={form.data.longitude}
                                            onChange={(latitude, longitude) =>
                                                form.setData((current) => ({
                                                    ...current,
                                                    latitude,
                                                    longitude,
                                                }))
                                            }
                                        />
                                    ) : (
                                        <div className="h-64 w-full animate-pulse rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]" />
                                    )}
                                    <p className="mt-2 text-xs text-[#475569]">
                                        {form.data.latitude.toFixed(5)},{' '}
                                        {form.data.longitude.toFixed(5)}
                                    </p>
                                    {form.errors.latitude && (
                                        <p className="mt-1 text-xs text-[#E11D48]">
                                            {form.errors.latitude}
                                        </p>
                                    )}
                                    {form.errors.longitude && (
                                        <p className="mt-1 text-xs text-[#E11D48]">
                                            {form.errors.longitude}
                                        </p>
                                    )}
                                </div>
                                <Button
                                    onClick={calculateResults}
                                    disabled={form.processing}
                                    className="w-full bg-[#059669] hover:bg-[#047857]"
                                >
                                    {form.processing ? (
                                        <>
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />{' '}
                                            Menghitung...
                                        </>
                                    ) : (
                                        'Hitung ROI'
                                    )}
                                </Button>
                                {requestError && (
                                    <p className="text-xs text-[#E11D48]">
                                        {requestError}
                                    </p>
                                )}
                            </CardContent>
                        </Card>
                    </div>

                    {/* Right Panel - Results */}
                    <div className="space-y-6">
                        <Card className="rounded-2xl border-[#E2E8F0] bg-white shadow-sm">
                            <CardHeader className="border-b border-[#E2E8F0] pb-4">
                                <CardTitle className="text-base">
                                    Hasil Simulasi ROI
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-6 p-6">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="rounded-xl bg-[#F8FAFC] p-4">
                                        <p className="text-sm text-[#475569]">
                                            Profit / Porsi
                                        </p>
                                        <p className="text-lg font-bold text-[#0F172A]">
                                            Rp{' '}
                                            {results.profitPerPortion.toLocaleString()}
                                        </p>
                                    </div>
                                    <div className="rounded-xl bg-[#F8FAFC] p-4">
                                        <p className="text-sm text-[#475569]">
                                            BEP (Kupon)
                                        </p>
                                        <p className="text-lg font-bold text-[#0F172A]">
                                            {results.bepCoupons}
                                        </p>
                                    </div>
                                </div>

                                {hasResult ? (
                                    <div
                                        className={`flex gap-3 rounded-xl p-4 ${isFeasible ? 'bg-[#ECFDF5] text-[#059669]' : 'bg-[#FFF1F2] text-[#E11D48]'}`}
                                    >
                                        {isFeasible ? (
                                            <CheckCircle className="h-6 w-6 shrink-0" />
                                        ) : (
                                            <AlertTriangle className="h-6 w-6 shrink-0" />
                                        )}
                                        <div>
                                            <p className="font-bold">
                                                {isFeasible
                                                    ? 'Kampanye Layak'
                                                    : 'Kampanye Berisiko'}
                                            </p>
                                            <p className="mt-1 text-sm">
                                                {isFeasible
                                                    ? 'Potensi profit bersih: '
                                                    : 'Profit terancam rugi: '}
                                                Rp{' '}
                                                {results.totalProjectedProfit.toLocaleString()}
                                            </p>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="rounded-xl bg-[#F8FAFC] p-4 text-sm text-[#475569]">
                                        Isi data menu lalu tekan "Hitung ROI"
                                        untuk melihat hasil dari AI.
                                    </div>
                                )}

                                {results.aiSuggestions.length > 0 && (
                                    <div className="space-y-3">
                                        <h3 className="flex items-center gap-2 font-medium text-[#0F172A]">
                                            <Sparkles className="h-4 w-4 text-[#EA580C]" />
                                            Saran
                                        </h3>
                                        <ul className="space-y-2">
                                            {results.aiSuggestions.map(
                                                (suggestion, index) => (
                                                    <li
                                                        key={index}
                                                        className="flex gap-2 text-sm text-[#475569]"
                                                    >
                                                        <span>•</span>{' '}
                                                        {suggestion}
                                                    </li>
                                                ),
                                            )}
                                        </ul>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {creators.length > 0 && (
                            <Card className="rounded-2xl border-[#E2E8F0] bg-white shadow-sm">
                                <CardHeader className="border-b border-[#E2E8F0] pb-4">
                                    <CardTitle className="flex items-center gap-2 text-base">
                                        <UserCircle className="h-5 w-5 text-[#059669]" />
                                        Rekomendasi Kreator
                                        <span className="ml-auto flex items-center gap-1 text-xs font-normal text-[#475569]">
                                            <TrendingUp className="h-3.5 w-3.5" />{' '}
                                            {creators.length} kreator
                                        </span>
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-3 p-6">
                                    {creators.map((creator, index) => (
                                        <div
                                            key={creator.id}
                                            className="flex items-center gap-3 rounded-xl border border-[#E2E8F0] p-3 transition-colors hover:bg-[#F8FAFC]"
                                        >
                                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#ECFDF5] text-sm font-bold text-[#059669]">
                                                {creator.fit_score}
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <p className="truncate text-sm font-medium text-[#0F172A]">
                                                    {displayName(creator.name)}
                                                    {index === 0 && (
                                                        <span className="ml-2 text-xs font-semibold text-[#059669]">
                                                            Top Match
                                                        </span>
                                                    )}
                                                </p>
                                                <p className="truncate text-xs text-[#475569]">
                                                    {creator.city}
                                                    {creator.distance_km !==
                                                    null
                                                        ? ` · ${creator.distance_km} km`
                                                        : ''}{' '}
                                                    · BEP{' '}
                                                    {creator.estimated_bep}{' '}
                                                    kupon · DP Rp{' '}
                                                    {Number(
                                                        creator.base_dp,
                                                    ).toLocaleString()}
                                                </p>
                                            </div>
                                            <span
                                                className={`shrink-0 rounded-full px-2 py-1 text-xs font-medium ${badgeStyles[creator.badge] ?? badgeStyles['Sesuai Pasar']}`}
                                            >
                                                {creator.badge}
                                            </span>
                                            {creator.portofolio_url && (
                                                <a
                                                    href={
                                                        creator.portofolio_url
                                                    }
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="shrink-0 text-[#475569] hover:text-[#059669]"
                                                    title="Buka portofolio"
                                                >
                                                    <ExternalLink className="h-4 w-4" />
                                                </a>
                                            )}
                                        </div>
                                    ))}
                                </CardContent>
                            </Card>
                        )}
                    </div>
                </div>
            </div>
        </MerchantLayout>
    );
}
