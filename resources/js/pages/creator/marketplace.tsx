import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Search,
    MapPin,
    Tag,
    ArrowRight,
    Wallet,
    CalendarDays,
} from 'lucide-react';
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

export default function Marketplace({
    campaigns,
    filters,
    applicationStatuses,
}: Props) {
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

            <div className="mx-auto max-w-6xl p-4 sm:p-6 lg:p-8">
                <header className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-bold text-[#0F172A]">
                            Bursa Kampanye F&B
                        </h1>
                        <p className="mt-1 text-sm text-[#475569]">
                            {campaigns.total} kampanye terbuka untuk diajukan.
                        </p>
                    </div>
                    <Link href="/creator/applications">
                        <Button
                            variant="outline"
                            className="h-11 rounded-xl border-[#E2E8F0] px-5 text-sm font-semibold hover:border-[#EA580C] hover:bg-[#FFF7ED]"
                        >
                            <Wallet className="mr-2 h-4 w-4 text-[#EA580C]" />{' '}
                            Pengajuan Saya
                        </Button>
                    </Link>
                </header>

                <Card className="mb-8 rounded-2xl border-[#E2E8F0] shadow-sm">
                    <CardContent className="p-5">
                        <form
                            className="flex flex-col gap-4 md:flex-row"
                            onSubmit={(e) => {
                                e.preventDefault();
                                applyFilter({ q: search || undefined });
                            }}
                        >
                            <div className="relative flex-1">
                                <Search className="absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2 text-[#94A3B8]" />
                                <Input
                                    placeholder="Cari nama kedai atau menu..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="h-11 pl-11"
                                />
                            </div>
                            <div className="flex flex-wrap gap-3">
                                <Input
                                    placeholder="Kota / area"
                                    defaultValue={filters.city ?? ''}
                                    onBlur={(e) =>
                                        applyFilter({
                                            city: e.target.value || undefined,
                                        })
                                    }
                                    className="h-11 w-[150px]"
                                />
                                <Select
                                    value={filters.category ?? 'all'}
                                    onValueChange={(value) =>
                                        applyFilter({
                                            category:
                                                value === 'all'
                                                    ? undefined
                                                    : value,
                                        })
                                    }
                                >
                                    <SelectTrigger className="h-11 w-[170px]">
                                        <SelectValue placeholder="Kategori Kuliner" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">
                                            Semua Kategori
                                        </SelectItem>
                                        <SelectItem value="kopi">
                                            Kopi & Minuman
                                        </SelectItem>
                                        <SelectItem value="makanan_ringan">
                                            Camilan
                                        </SelectItem>
                                        <SelectItem value="dessert">
                                            Dessert
                                        </SelectItem>
                                        <SelectItem value="makanan_berat">
                                            Makanan Berat
                                        </SelectItem>
                                        <SelectItem value="lainnya">
                                            Lainnya
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                                <Select
                                    value={filters.sort ?? 'latest'}
                                    onValueChange={(value) =>
                                        applyFilter({ sort: value })
                                    }
                                >
                                    <SelectTrigger className="h-11 w-[170px]">
                                        <SelectValue placeholder="Urutkan" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="latest">
                                            Terbaru
                                        </SelectItem>
                                        <SelectItem value="commission">
                                            Komisi Tertinggi
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                                <Button
                                    type="submit"
                                    className="h-11 rounded-xl bg-[#059669] px-5 hover:bg-[#047857]"
                                >
                                    Cari
                                </Button>
                            </div>
                        </form>
                        <div className="mt-4 flex flex-wrap gap-3">
                            <Label className="self-center text-xs text-[#64748B]">
                                Base DP:
                            </Label>
                            <Input
                                type="number"
                                placeholder="Min"
                                defaultValue={filters.min_dp ?? ''}
                                onBlur={(e) =>
                                    applyFilter({
                                        min_dp: e.target.value || undefined,
                                    })
                                }
                                className="h-9 w-[120px]"
                            />
                            <Input
                                type="number"
                                placeholder="Maks"
                                defaultValue={filters.max_dp ?? ''}
                                onBlur={(e) =>
                                    applyFilter({
                                        max_dp: e.target.value || undefined,
                                    })
                                }
                                className="h-9 w-[120px]"
                            />
                            <Label className="ml-2 self-center text-xs text-[#64748B]">
                                Komisi min:
                            </Label>
                            <Input
                                type="number"
                                placeholder="Rp"
                                defaultValue={filters.min_commission ?? ''}
                                onBlur={(e) =>
                                    applyFilter({
                                        min_commission:
                                            e.target.value || undefined,
                                    })
                                }
                                className="h-9 w-[120px]"
                            />
                        </div>
                    </CardContent>
                </Card>

                {campaigns.data.length === 0 ? (
                    <Card className="rounded-2xl border-dashed border-[#E2E8F0] p-12 text-center">
                        <p className="font-semibold text-[#0F172A]">
                            Belum ada kampanye yang cocok
                        </p>
                        <p className="mt-1 text-sm text-[#64748B]">
                            Coba longgarkan filter atau kosongkan kata kunci.
                        </p>
                    </Card>
                ) : (
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {campaigns.data.map((camp) => {
                            const applied = applicationStatuses[camp.id];

                            return (
                                <Card
                                    key={camp.id}
                                    className="flex flex-col justify-between overflow-hidden rounded-2xl border-[#E2E8F0] shadow-sm transition-shadow hover:shadow-md"
                                >
                                    <div>
                                        <div className="relative flex aspect-video items-center justify-center overflow-hidden bg-[#E2E8F0]">
                                            <div className="p-4 text-center">
                                                <p className="text-lg font-bold text-[#0F172A]">
                                                    {camp.menu_name}
                                                </p>
                                                <p className="text-xs font-bold text-[#059669]">
                                                    {camp.brand_name}
                                                </p>
                                            </div>
                                            <div className="absolute top-3 left-3">
                                                <Badge className="bg-white/95 px-2 py-0.5 text-[10px] font-bold text-[#475569] shadow-xs">
                                                    {camp.category
                                                        .replace('_', ' ')
                                                        .toUpperCase()}
                                                </Badge>
                                            </div>
                                            <div className="absolute top-3 right-3 flex items-center gap-1 rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-bold text-[#475569] shadow-xs">
                                                <MapPin className="h-3 w-3 text-[#EA580C]" />
                                                {camp.city}
                                            </div>
                                        </div>
                                        <CardContent className="p-5">
                                            <div className="mb-3 flex gap-2 text-[11px] text-[#475569]">
                                                <span className="flex items-center gap-1">
                                                    <Tag className="h-3.5 w-3.5 text-[#059669]" />{' '}
                                                    {camp.applicants_count}{' '}
                                                    pelamar aktif
                                                </span>
                                                {camp.application_deadline && (
                                                    <span className="flex items-center gap-1">
                                                        <CalendarDays className="h-3.5 w-3.5 text-[#94A3B8]" />{' '}
                                                        s.d.{' '}
                                                        {
                                                            camp.application_deadline
                                                        }
                                                    </span>
                                                )}
                                            </div>

                                            <div className="mb-4 space-y-1.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 text-xs">
                                                <p>
                                                    <span className="font-semibold text-[#0F172A]">
                                                        Deliverables:
                                                    </span>{' '}
                                                    {camp.deliverable_note ??
                                                        '-'}
                                                </p>
                                                <p>
                                                    <span className="font-semibold text-[#0F172A]">
                                                        Tawaran UMKM:
                                                    </span>{' '}
                                                    <strong className="text-[#059669]">
                                                        {rupiah(
                                                            camp.base_dp_amount,
                                                        )}{' '}
                                                        +{' '}
                                                        {rupiah(
                                                            camp.commission_per_scan,
                                                        )}
                                                        /scan
                                                    </strong>
                                                </p>
                                                <p>
                                                    <span className="font-semibold text-[#0F172A]">
                                                        Min. transaksi:
                                                    </span>{' '}
                                                    {rupiah(
                                                        camp.min_order_amount,
                                                    )}
                                                </p>
                                            </div>
                                        </CardContent>
                                    </div>

                                    <div className="space-y-2 p-5 pt-0">
                                        {applied && (
                                            <p className="text-[11px] font-bold text-[#64748B]">
                                                Status pengajuan Anda:{' '}
                                                {statusLabel[applied] ??
                                                    applied}
                                            </p>
                                        )}
                                        <Link
                                            href={`/creator/marketplace/${camp.id}`}
                                        >
                                            <Button className="group h-11 w-full rounded-xl bg-[#EA580C] text-sm font-bold shadow-sm hover:bg-[#C2410C]">
                                                Lihat Detail{' '}
                                                <ArrowRight className="ml-1.5 h-4 w-4 transition-transform group-hover:translate-x-1" />
                                            </Button>
                                        </Link>
                                    </div>
                                </Card>
                            );
                        })}
                    </div>
                )}

                <div className="mt-8 flex flex-wrap justify-center gap-2">
                    {campaigns.links.map((link, index) =>
                        link.url ? (
                            <Link
                                key={index}
                                href={link.url}
                                className={`rounded-lg border px-3.5 py-2 text-sm ${link.active ? 'border-[#059669] bg-[#059669] text-white' : 'border-[#E2E8F0] bg-white text-[#475569] hover:border-[#059669]'}`}
                            >
                                <span
                                    dangerouslySetInnerHTML={{
                                        __html: link.label,
                                    }}
                                />
                            </Link>
                        ) : (
                            <span
                                key={index}
                                className="rounded-lg border border-[#E2E8F0] px-3.5 py-2 text-sm text-[#CBD5E1]"
                            >
                                <span
                                    dangerouslySetInnerHTML={{
                                        __html: link.label,
                                    }}
                                />
                            </span>
                        ),
                    )}
                </div>
            </div>
        </CreatorLayout>
    );
}
