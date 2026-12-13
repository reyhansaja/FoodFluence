import { Link, useForm } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CampaignFormValues, rupiah } from '@/types/merchant';
import { ArrowLeft, ArrowRight, CheckCircle2, Save, Send } from 'lucide-react';
import { FormEvent, useState } from 'react';

type Props = {
    title: string;
    description: string;
    initial: CampaignFormValues;
    submitUrl: string;
    method: 'post' | 'put';
    cancelHref: string;
};

const steps = ['Informasi', 'Harga & Diskon', 'Anggaran', 'Jadwal', 'Review'];

const toNumber = (value: string): number => {
    const parsed = Number(value);

    return Number.isFinite(parsed) ? parsed : 0;
};

export default function CampaignForm({
    title,
    description,
    initial,
    submitUrl,
    method,
    cancelHref,
}: Props) {
    const [step, setStep] = useState(0);
    const { data, setData, post, put, processing, errors } =
        useForm<CampaignFormValues>(initial);

    const netRevenue =
        data.menu_price - (data.menu_price * data.discount_percent) / 100;
    const profitPerCoupon = netRevenue - data.hpp_cost;
    const totalBudget =
        data.base_dp_amount +
        data.coupon_quota * data.commission_per_scan +
        data.platform_fee;
    const bep =
        profitPerCoupon > 0 ? Math.ceil(totalBudget / profitPerCoupon) : null;
    const projectedProfit = profitPerCoupon * data.coupon_quota - totalBudget;
    const roi = totalBudget > 0 ? (projectedProfit / totalBudget) * 100 : 0;

    const submit = (event: FormEvent) => {
        event.preventDefault();

        if (method === 'put') {
            put(submitUrl, { preserveScroll: true });
        } else {
            post(submitUrl, { preserveScroll: true });
        }
    };

    const numberField = (
        key: keyof CampaignFormValues,
        label: string,
        hint?: string,
    ) => (
        <div>
            <Label
                htmlFor={key}
                className="text-xs font-semibold tracking-wider text-[#475569] uppercase"
            >
                {label}
            </Label>
            <Input
                id={key}
                type="number"
                min={0}
                value={String(data[key])}
                onChange={(event) => setData(key, toNumber(event.target.value))}
                className="mt-1 h-11"
            />
            {hint && <p className="mt-1 text-[11px] text-[#64748B]">{hint}</p>}
            {errors[key] && (
                <p className="mt-1 text-xs text-[#EF4444]">{errors[key]}</p>
            )}
        </div>
    );

    const textField = (
        key: keyof CampaignFormValues,
        label: string,
        type = 'text',
        hint?: string,
    ) => (
        <div>
            <Label
                htmlFor={key}
                className="text-xs font-semibold tracking-wider text-[#475569] uppercase"
            >
                {label}
            </Label>
            <Input
                id={key}
                type={type}
                value={String(data[key] ?? '')}
                onChange={(event) => setData(key, event.target.value)}
                className="mt-1 h-11"
            />
            {hint && <p className="mt-1 text-[11px] text-[#64748B]">{hint}</p>}
            {errors[key] && (
                <p className="mt-1 text-xs text-[#EF4444]">{errors[key]}</p>
            )}
        </div>
    );

    return (
        <div className="mx-auto max-w-4xl p-4 sm:p-6 lg:p-8">
            <header className="mb-8">
                <h1 className="text-2xl font-bold text-[#0F172A]">{title}</h1>
                <p className="mt-1 text-sm text-[#475569]">{description}</p>
            </header>

            <div className="mb-6 flex flex-wrap gap-2">
                {steps.map((label, index) => (
                    <button
                        key={label}
                        type="button"
                        onClick={() => setStep(index)}
                        className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${step === index ? 'bg-[#059669] text-white' : index < step ? 'bg-[#ECFDF5] text-[#059669]' : 'bg-[#F1F5F9] text-[#64748B]'}`}
                    >
                        {index + 1}. {label}
                    </button>
                ))}
            </div>

            <form onSubmit={submit}>
                <Card className="rounded-2xl border-[#E2E8F0] bg-white shadow-sm">
                    <CardContent className="space-y-5 p-6">
                        {step === 0 && (
                            <>
                                {textField('menu_name', 'Nama Kampanye')}
                                {textField(
                                    'category',
                                    'Kategori Promosi',
                                    'text',
                                    'Contoh: Minuman, Makanan, Bakery',
                                )}
                                <div>
                                    <Label
                                        htmlFor="description"
                                        className="text-xs font-semibold tracking-wider text-[#475569] uppercase"
                                    >
                                        Deskripsi Kampanye
                                    </Label>
                                    <textarea
                                        id="description"
                                        value={data.description}
                                        onChange={(event) =>
                                            setData(
                                                'description',
                                                event.target.value,
                                            )
                                        }
                                        rows={4}
                                        className="mt-1 w-full rounded-md border border-[#E2E8F0] px-3 py-2 text-sm"
                                        placeholder="Jelaskan menu dan penawaran yang dipromosikan..."
                                    />
                                    {errors.description && (
                                        <p className="mt-1 text-xs text-[#EF4444]">
                                            {errors.description}
                                        </p>
                                    )}
                                </div>
                                {textField(
                                    'product_photo',
                                    'URL Foto Produk (opsional)',
                                    'url',
                                )}
                            </>
                        )}

                        {step === 1 && (
                            <>
                                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                    {numberField(
                                        'menu_price',
                                        'Harga Jual Produk (Rp)',
                                    )}
                                    {numberField(
                                        'hpp_cost',
                                        'HPP / Modal Produk (Rp)',
                                    )}
                                    {numberField(
                                        'discount_percent',
                                        'Diskon Pelanggan (%)',
                                    )}
                                    {numberField(
                                        'min_order_amount',
                                        'Minimal Transaksi (Rp)',
                                    )}
                                </div>
                                <div className="rounded-xl bg-[#F8FAFC] p-4 text-sm text-[#475569]">
                                    Pendapatan bersih per kupon:{' '}
                                    <strong className="text-[#0F172A]">
                                        {rupiah(netRevenue)}
                                    </strong>{' '}
                                    · Margin per kupon:{' '}
                                    <strong
                                        className={
                                            profitPerCoupon > 0
                                                ? 'text-[#059669]'
                                                : 'text-[#EF4444]'
                                        }
                                    >
                                        {rupiah(profitPerCoupon)}
                                    </strong>
                                </div>
                                {profitPerCoupon <= 0 && (
                                    <p className="rounded-xl border border-[#EF4444]/30 bg-[#FEF2F2] p-4 text-xs text-[#EF4444]">
                                        HPP melebihi pendapatan bersih. Kurangi
                                        HPP atau diskon agar kampanye tidak
                                        boncos.
                                    </p>
                                )}
                            </>
                        )}

                        {step === 2 && (
                            <>
                                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                    {numberField(
                                        'base_dp_amount',
                                        'Base DP Influencer (Rp)',
                                    )}
                                    {numberField(
                                        'commission_per_scan',
                                        'Komisi per Kupon (Rp)',
                                    )}
                                    {numberField(
                                        'platform_fee',
                                        'Platform Service Fee (Rp)',
                                    )}
                                    {numberField('coupon_quota', 'Kuota Kupon')}
                                </div>
                                <div className="space-y-2 rounded-xl border border-[#059669]/30 bg-[#ECFDF5] p-4 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-[#065F46]">
                                            Total Escrow (DP + Q×K + F)
                                        </span>
                                        <strong className="text-[#065F46]">
                                            {rupiah(totalBudget)}
                                        </strong>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-[#065F46]">
                                            BEP Kupon
                                        </span>
                                        <strong className="text-[#065F46]">
                                            {bep ?? 'Tidak tercapai'}
                                        </strong>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-[#065F46]">
                                            Proyeksi Profit
                                        </span>
                                        <strong className="text-[#065F46]">
                                            {rupiah(projectedProfit)}
                                        </strong>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-[#065F46]">
                                            Estimasi ROI
                                        </span>
                                        <strong className="text-[#065F46]">
                                            {roi.toFixed(1)}%
                                        </strong>
                                    </div>
                                </div>
                            </>
                        )}

                        {step === 3 && (
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                {textField(
                                    'starts_at',
                                    'Tanggal Mulai',
                                    'date',
                                )}
                                {textField(
                                    'ends_at',
                                    'Tanggal Berakhir',
                                    'date',
                                )}
                                {textField(
                                    'content_deadline',
                                    'Tenggat Unggah Konten',
                                    'date',
                                )}
                                {numberField('content_count', 'Jumlah Konten')}
                            </div>
                        )}

                        {step === 4 && (
                            <div className="space-y-4">
                                <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 text-sm">
                                    <h3 className="mb-3 font-bold text-[#0F172A]">
                                        Ringkasan Kampanye
                                    </h3>
                                    <dl className="grid grid-cols-1 gap-3 md:grid-cols-2">
                                        <div>
                                            <dt className="text-xs text-[#64748B]">
                                                Nama
                                            </dt>
                                            <dd className="font-semibold text-[#0F172A]">
                                                {data.menu_name || '-'}
                                            </dd>
                                        </div>
                                        <div>
                                            <dt className="text-xs text-[#64748B]">
                                                Kategori
                                            </dt>
                                            <dd className="font-semibold text-[#0F172A]">
                                                {data.category || '-'}
                                            </dd>
                                        </div>
                                        <div>
                                            <dt className="text-xs text-[#64748B]">
                                                Harga / HPP
                                            </dt>
                                            <dd className="font-semibold text-[#0F172A]">
                                                {rupiah(data.menu_price)} /{' '}
                                                {rupiah(data.hpp_cost)}
                                            </dd>
                                        </div>
                                        <div>
                                            <dt className="text-xs text-[#64748B]">
                                                Diskon
                                            </dt>
                                            <dd className="font-semibold text-[#0F172A]">
                                                {data.discount_percent}%
                                            </dd>
                                        </div>
                                        <div>
                                            <dt className="text-xs text-[#64748B]">
                                                Kuota Kupon
                                            </dt>
                                            <dd className="font-semibold text-[#0F172A]">
                                                {data.coupon_quota}
                                            </dd>
                                        </div>
                                        <div>
                                            <dt className="text-xs text-[#64748B]">
                                                Total Escrow
                                            </dt>
                                            <dd className="font-semibold text-[#0F172A]">
                                                {rupiah(totalBudget)}
                                            </dd>
                                        </div>
                                        <div>
                                            <dt className="text-xs text-[#64748B]">
                                                Periode
                                            </dt>
                                            <dd className="font-semibold text-[#0F172A]">
                                                {data.starts_at} s/d{' '}
                                                {data.ends_at}
                                            </dd>
                                        </div>
                                        <div>
                                            <dt className="text-xs text-[#64748B]">
                                                BEP / ROI
                                            </dt>
                                            <dd className="font-semibold text-[#0F172A]">
                                                {bep ?? '-'} kupon /{' '}
                                                {roi.toFixed(1)}%
                                            </dd>
                                        </div>
                                    </dl>
                                </div>

                                <label className="flex cursor-pointer items-start gap-2 rounded-xl border border-[#E2E8F0] p-4">
                                    <input
                                        type="checkbox"
                                        checked={data.publish}
                                        onChange={(event) =>
                                            setData(
                                                'publish',
                                                event.target.checked,
                                            )
                                        }
                                        className="mt-0.5 h-4 w-4"
                                    />
                                    <span className="text-sm text-[#475569]">
                                        Publikasikan sekarang dan buka pengajuan
                                        influencer. Jika tidak dicentang,
                                        kampanye disimpan sebagai DRAFT.
                                    </span>
                                </label>
                            </div>
                        )}
                    </CardContent>
                </Card>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                    <Link href={cancelHref}>
                        <Button
                            type="button"
                            variant="outline"
                            className="h-11 rounded-xl"
                        >
                            Batal
                        </Button>
                    </Link>

                    <div className="flex gap-2">
                        {step > 0 && (
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setStep(step - 1)}
                                className="h-11 rounded-xl"
                            >
                                <ArrowLeft className="mr-2 h-4 w-4" />{' '}
                                Sebelumnya
                            </Button>
                        )}
                        {step < steps.length - 1 ? (
                            <Button
                                type="button"
                                onClick={() => setStep(step + 1)}
                                className="h-11 rounded-xl bg-[#059669] font-semibold hover:bg-[#047857]"
                            >
                                Berikutnya{' '}
                                <ArrowRight className="ml-2 h-4 w-4" />
                            </Button>
                        ) : (
                            <Button
                                type="submit"
                                disabled={processing}
                                className="h-11 rounded-xl bg-[#EA580C] font-semibold hover:bg-[#C2410C]"
                            >
                                {data.publish ? (
                                    <Send className="mr-2 h-4 w-4" />
                                ) : (
                                    <Save className="mr-2 h-4 w-4" />
                                )}
                                {processing
                                    ? 'Menyimpan...'
                                    : data.publish
                                      ? 'Publikasikan Kampanye'
                                      : 'Simpan sebagai Draft'}
                            </Button>
                        )}
                    </div>
                </div>

                {step === steps.length - 1 && (
                    <p className="mt-4 flex items-center gap-2 text-xs text-[#64748B]">
                        <CheckCircle2 className="h-4 w-4 text-[#059669]" />
                        Total anggaran dan estimasi BEP dihitung otomatis oleh
                        server saat disimpan.
                    </p>
                )}
            </form>
        </div>
    );
}
