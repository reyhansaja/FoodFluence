import { Head } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    CheckCircle,
    AlertTriangle,
    Sparkles,
    Calculator,
    ArrowLeft,
} from 'lucide-react';
import { useState } from 'react';
import MerchantLayout from '@/layouts/merchant-layout';

export default function AiCalculator() {
    const [formData, setFormData] = useState({
        menuName: '',
        menuPrice: 20000,
        hppCost: 8000,
        discountPercent: 15,
        minOrder: 30000,
        couponQuota: 50,
        creatorId: '1',
    });
    const [isFeasible, setIsFeasible] = useState(true);
    const [results, setResults] = useState({
        bepCoupons: 22,
        profitPerPortion: 6250,
        totalProjectedProfit: 312500,
        aiSuggestions: [
            'Naikkan Syarat Minimal Belanja ke Rp 35.000 untuk mengamankan margin.',
            'Tingkatkan kuota kupon ke 75 untuk ROI lebih maksimal.',
        ],
    });

    const calculateResults = () => {
        const { menuPrice, hppCost, discountPercent, couponQuota } = formData;
        // Simplified calculation
        const discountAmount = menuPrice * (discountPercent / 100);
        const netRevenue = menuPrice - discountAmount;
        const profitPerPortion = netRevenue - hppCost;

        // Mock creator data
        const creatorData = { baseDp: 100000, commissionPerScan: 3000 };

        const bepCoupons = Math.ceil(creatorData.baseDp / profitPerPortion);
        const isFeasibleCalc =
            profitPerPortion > 0 && bepCoupons < couponQuota * 0.8;
        const totalProjectedProfit =
            profitPerPortion * couponQuota -
            creatorData.baseDp -
            creatorData.commissionPerScan * couponQuota;

        setIsFeasible(isFeasibleCalc);
        setResults({
            bepCoupons,
            profitPerPortion,
            totalProjectedProfit: Math.max(0, totalProjectedProfit),
            aiSuggestions: isFeasibleCalc
                ? [
                      'Margin aman. Pertimbangkan menaikkan kuota untuk ROI lebih baik.',
                      'Minimal belanja saat ini cukup optimal.',
                  ]
                : [
                      'Margin terlalu tipis. Naikkan harga atau kurangi diskon.',
                      'Kurangi Base DP kreator atau cari kreator dengan rate lebih rendah.',
                  ],
        });
    };

    return (
        <MerchantLayout activeItem="/merchant/ai-calculator">
            <Head title="Kalkulator AI ROI & Matchmaking - FoodFluence" />

            <div className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
                <nav className="mb-6 flex items-center gap-4">
                    <button className="rounded-lg p-2 text-[#475569] transition-colors hover:bg-[#F8FAFC] hover:text-[#0F172A]">
                        <ArrowLeft className="h-5 w-5" />
                    </button>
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
                                            value={formData.menuName}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    menuName: e.target.value,
                                                })
                                            }
                                            placeholder="Contoh: Es Kopi Susu Gula Aren"
                                            className="mt-1"
                                        />
                                    </div>
                                    <div>
                                        <Label>Harga Jual (Rp)</Label>
                                        <Input
                                            type="number"
                                            value={formData.menuPrice}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    menuPrice:
                                                        parseInt(
                                                            e.target.value,
                                                        ) || 0,
                                                })
                                            }
                                            placeholder="20000"
                                            className="mt-1"
                                        />
                                    </div>
                                    <div>
                                        <Label>
                                            HPP / Modal Bahan Baku (Rp)
                                        </Label>
                                        <Input
                                            type="number"
                                            value={formData.hppCost}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    hppCost:
                                                        parseInt(
                                                            e.target.value,
                                                        ) || 0,
                                                })
                                            }
                                            placeholder="8000"
                                            className="mt-1"
                                        />
                                    </div>
                                    <div>
                                        <Label>
                                            Diskon Kupon Pelanggan (%)
                                        </Label>
                                        <Input
                                            type="number"
                                            value={formData.discountPercent}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    discountPercent:
                                                        parseInt(
                                                            e.target.value,
                                                        ) || 0,
                                                })
                                            }
                                            placeholder="15"
                                            className="mt-1"
                                            max={100}
                                            min={1}
                                        />
                                    </div>
                                    <div>
                                        <Label>
                                            Syarat Minimal Belanja (Rp)
                                        </Label>
                                        <Input
                                            type="number"
                                            value={formData.minOrder}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    minOrder:
                                                        parseInt(
                                                            e.target.value,
                                                        ) || 0,
                                                })
                                            }
                                            className="mt-1"
                                        />
                                    </div>
                                    <div>
                                        <Label>Target Kuota Kupon</Label>
                                        <Input
                                            type="number"
                                            value={formData.couponQuota}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    couponQuota:
                                                        parseInt(
                                                            e.target.value,
                                                        ) || 0,
                                                })
                                            }
                                            className="mt-1"
                                        />
                                    </div>
                                </div>
                                <Button
                                    onClick={calculateResults}
                                    className="w-full bg-[#059669] hover:bg-[#047857]"
                                >
                                    Hitung ROI
                                </Button>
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
                                                    <span>•</span> {suggestion}
                                                </li>
                                            ),
                                        )}
                                    </ul>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </MerchantLayout>
    );
}
