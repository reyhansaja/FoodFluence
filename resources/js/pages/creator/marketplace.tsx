import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, MapPin, Tag, ArrowRight, Wallet, CalendarDays } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import CreatorLayout from '@/layouts/creator-layout';
import { useState } from 'react';

interface CampaignItem {
    id: number;
    menu_name: string;
    description: string | null;
    deliverable_note: string | null;
    brand_name: string;
    city: string;
    category: string;
    base_dp_amount: number;
    commission_per_scan: number;
    min_order_amount: number;
    menu_price: number;
    discount_percent: number;
    coupon_quota: number;
    applicants_count: number;
    application_deadline: string | null;
    starts_at: string | null;
    ends_at: string | null;
    status: string;
}

interface Paginated<T> {
    data: T[];
    links: { url: string | null; label: string; active: boolean }[];
    from: number | null;
    to: number | null;
    total: number;
}

interface Props {
    campaigns: Paginated<CampaignItem>;
    filters: Record<string, string | undefined>;
    applicationStatuses: Record<string, string>;
}

const rupiah = (value: number) => `Rp ${Number(value).toLocaleString('id-ID')}`;

const statusLabel: Record<string, string> = {
    pending: 'Menunggu',
    accepted: 'Diterima',
    rejected: 'Ditolak',
    withdrawn: 'Dibatalkan',
};

export default function Marketplace({ campaigns, filters, applicationStatuses }: Props) {
    const [search, setSearch] = useState(filters.q ?? '');

    const applyFilter = (patch: Record<string, string | undefined>) => {
        router.get(
            '/creator/marketplace',
            { ...filters, ...patch, page: undefined },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    };

    return (
        <CreatorLayout activeItem="/creator/marketplace">
            <Head title="Bursa Kampanye F&B - FoodFluence" />

            <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto">
                <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                    <div>
                        <h1 className="text-2xl font-bold text-[#0F172A]">Bursa Kampanye F&B</h1>
                        <p className="text-[#475569] text-sm mt-1">
                            {campaigns.total} kampanye terbuka untuk diajukan.
                        </p>
                    </div>
                    <Link href="/creator/applications">
                        <Button variant="outline" className="h-11 px-5 rounded-xl border-[#E2E8F0] hover:border-[#EA580C] hover:bg-[#FFF7ED] font-semibold text-sm">
                            <Wallet className="w-4 h-4 mr-2 text-[#EA580C]" /> Pengajuan Saya
                        </Button>
                    </Link>
                </header>

                <Card className="border-[#E2E8F0] shadow-sm rounded-2xl mb-8">
                    <CardContent className="p-5">
                        <form
                            className="flex flex-col md:flex-row gap-4"
                            onSubmit={(e) => {
                                e.preventDefault();
                                applyFilter({ q: search || undefined });
                            }}
                        >
                            <div className="relative flex-1">
                                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#94A3B8] w-5 h-5" />
                                <Input
                                    placeholder="Cari nama kedai atau menu..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="pl-11 h-11"
                                />
                            </div>
                            <div className="flex gap-3 flex-wrap">
                                <Input
                                    placeholder="Kota / area"
                                    defaultValue={filters.city ?? ''}
                                    onBlur={(e) => applyFilter({ city: e.target.value || undefined })}
                                    className="w-[150px] h-11"
                                />
                                <Select
                                    value={filters.category ?? 'all'}
                                    onValueChange={(value) => applyFilter({ category: value === 'all' ? undefined : value })}
                                >
                                    <SelectTrigger className="w-[170px] h-11">
                                        <SelectValue placeholder="Kategori Kuliner" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">Semua Kategori</SelectItem>
                                        <SelectItem value="kopi">Kopi & Minuman</SelectItem>
                                        <SelectItem value="makanan_ringan">Camilan</SelectItem>
                                        <SelectItem value="dessert">Dessert</SelectItem>
                                        <SelectItem value="makanan_berat">Makanan Berat</SelectItem>
                                        <SelectItem value="lainnya">Lainnya</SelectItem>
                                    </SelectContent>
                                </Select>
                                <Select
                                    value={filters.sort ?? 'latest'}
                                    onValueChange={(value) => applyFilter({ sort: value })}
                                >
                                    <SelectTrigger className="w-[170px] h-11">
                                        <SelectValue placeholder="Urutkan" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="latest">Terbaru</SelectItem>
                                        <SelectItem value="commission">Komisi Tertinggi</SelectItem>
                                    </SelectContent>
                                </Select>
                                <Button type="submit" className="h-11 px-5 rounded-xl bg-[#059669] hover:bg-[#047857]">
                                    Cari
                                </Button>
                            </div>
                        </form>
                        <div className="flex gap-3 mt-4 flex-wrap">
                            <Label className="text-xs text-[#64748B] self-center">Base DP:</Label>
                            <Input
                                type="number"
                                placeholder="Min"
                                defaultValue={filters.min_dp ?? ''}
                                onBlur={(e) => applyFilter({ min_dp: e.target.value || undefined })}
                                className="w-[120px] h-9"
                            />
                            <Input
                                type="number"
                                placeholder="Maks"
                                defaultValue={filters.max_dp ?? ''}
                                onBlur={(e) => applyFilter({ max_dp: e.target.value || undefined })}
                                className="w-[120px] h-9"
                            />
                            <Label className="text-xs text-[#64748B] self-center ml-2">Komisi min:</Label>
                            <Input
                                type="number"
                                placeholder="Rp"
                                defaultValue={filters.min_commission ?? ''}
                                onBlur={(e) => applyFilter({ min_commission: e.target.value || undefined })}
                                className="w-[120px] h-9"
                            />
                        </div>
                    </CardContent>
                </Card>

                {campaigns.data.length === 0 ? (
                    <Card className="border-dashed border-[#E2E8F0] rounded-2xl p-12 text-center">
                        <p className="font-semibold text-[#0F172A]">Belum ada kampanye yang cocok</p>
                        <p className="text-sm text-[#64748B] mt-1">Coba longgarkan filter atau kosongkan kata kunci.</p>
                    </Card>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {campaigns.data.map((camp) => {
                            const applied = applicationStatuses[camp.id];

                            return (
                                <Card key={camp.id} className="border-[#E2E8F0] shadow-sm rounded-2xl hover:shadow-md transition-shadow overflow-hidden flex flex-col justify-between">
                                    <div>
                                        <div className="relative aspect-video bg-[#E2E8F0] overflow-hidden flex items-center justify-center">
                                            <div className="text-center p-4">
                                                <p className="font-bold text-lg text-[#0F172A]">{camp.menu_name}</p>
                                                <p className="text-xs text-[#059669] font-bold">{camp.brand_name}</p>
                                            </div>
                                            <div className="absolute top-3 left-3">
                                                <Badge className="bg-white/95 text-[#475569] text-[10px] font-bold px-2 py-0.5 shadow-xs">
                                                    {camp.category.replace('_', ' ').toUpperCase()}
                                                </Badge>
                                            </div>
                                            <div className="absolute top-3 right-3 flex items-center gap-1 bg-white/95 px-2 py-0.5 rounded-full text-[10px] font-bold text-[#475569] shadow-xs">
                                                <MapPin className="w-3 h-3 text-[#EA580C]" />
                                                {camp.city}
                                            </div>
                                        </div>
                                        <CardContent className="p-5">
                                            <div className="flex gap-2 text-[11px] text-[#475569] mb-3">
                                                <span className="flex items-center gap-1">
                                                    <Tag className="w-3.5 h-3.5 text-[#059669]" /> {camp.applicants_count} pelamar aktif
                                                </span>
                                                {camp.application_deadline && (
                                                    <span className="flex items-center gap-1">
                                                        <CalendarDays className="w-3.5 h-3.5 text-[#94A3B8]" /> s.d. {camp.application_deadline}
                                                    </span>
                                                )}
                                            </div>

                                            <div className="bg-[#F8FAFC] p-3.5 rounded-xl mb-4 text-xs space-y-1.5 border border-[#E2E8F0]">
                                                <p><span className="font-semibold text-[#0F172A]">Deliverables:</span> {camp.deliverable_note ?? '-'}</p>
                                                <p>
                                                    <span className="font-semibold text-[#0F172A]">Tawaran UMKM:</span>{' '}
                                                    <strong className="text-[#059669]">{rupiah(camp.base_dp_amount)} + {rupiah(camp.commission_per_scan)}/scan</strong>
                                                </p>
                                                <p><span className="font-semibold text-[#0F172A]">Min. transaksi:</span> {rupiah(camp.min_order_amount)}</p>
                                            </div>
                                        </CardContent>
                                    </div>

                                    <div className="p-5 pt-0 space-y-2">
                                        {applied && (
                                            <p className="text-[11px] font-bold text-[#64748B]">
                                                Status pengajuan Anda: {statusLabel[applied] ?? applied}
                                            </p>
                                        )}
                                        <Link href={`/creator/marketplace/${camp.id}`}>
                                            <Button className="w-full bg-[#EA580C] hover:bg-[#C2410C] rounded-xl h-11 font-bold text-sm shadow-sm group">
                                                Lihat Detail <ArrowRight className="w-4 h-4 ml-1.5 transition-transform group-hover:translate-x-1" />
                                            </Button>
                                        </Link>
                                    </div>
                                </Card>
                            );
                        })}
                    </div>
                )}

                <div className="flex gap-2 justify-center mt-8 flex-wrap">
                    {campaigns.links.map((link, index) =>
                        link.url ? (
                            <Link
                                key={index}
                                href={link.url}
                                className={`px-3.5 py-2 rounded-lg text-sm border ${link.active ? 'bg-[#059669] text-white border-[#059669]' : 'bg-white text-[#475569] border-[#E2E8F0] hover:border-[#059669]'}`}
                            >
                                <span dangerouslySetInnerHTML={{ __html: link.label }} />
                            </Link>
                        ) : (
                            <span key={index} className="px-3.5 py-2 rounded-lg text-sm border border-[#E2E8F0] text-[#CBD5E1]">
                                <span dangerouslySetInnerHTML={{ __html: link.label }} />
                            </span>
                        ),
                    )}
                </div>
            </div>
        </CreatorLayout>
    );
}
