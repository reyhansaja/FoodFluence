import { Head, useForm } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
    Store,
    KeyRound,
    QrCode,
    Save,
    MapPin,
    Landmark,
    Plus,
    Pencil,
    X,
} from 'lucide-react';
import MerchantLayout from '@/layouts/merchant-layout';
import { BankAccountRow } from '@/types/merchant';
import { FormEvent, useState } from 'react';

type Props = {
    profile: {
        owner_name: string | null;
        brand_name: string;
        email: string | null;
        phone: string | null;
        category: string;
        area: string;
        description: string | null;
        logo_path: string | null;
    };
    address: {
        province: string | null;
        city: string | null;
        district: string | null;
        address: string | null;
        postal_code: string | null;
        latitude: string | number | null;
        longitude: string | number | null;
    };
    bankAccounts: BankAccountRow[];
    cashier: { outlet_code: string; pin_code: string } | null;
};

const fieldClass = 'mt-1 h-11';

export default function MerchantSettings({
    profile,
    address,
    bankAccounts,
    cashier,
}: Props) {
    const profileForm = useForm({
        owner_name: profile.owner_name ?? '',
        brand_name: profile.brand_name,
        email: profile.email ?? '',
        phone: profile.phone ?? '',
        category: profile.category,
        area: profile.area,
        description: profile.description ?? '',
        logo_path: profile.logo_path ?? '',
    });

    const addressForm = useForm({
        province: address.province ?? '',
        city: address.city ?? '',
        district: address.district ?? '',
        address: address.address ?? '',
        postal_code: address.postal_code ?? '',
        latitude: address.latitude ? String(address.latitude) : '',
        longitude: address.longitude ? String(address.longitude) : '',
    });

    const [editingId, setEditingId] = useState<number | null>(null);

    const bankForm = useForm({
        bank_code: '',
        bank_name: '',
        account_number: '',
        account_holder_name: '',
        is_primary: false,
        current_password: '',
    });

    const editForm = useForm({
        bank_code: '',
        bank_name: '',
        account_number: '',
        account_holder_name: '',
        is_primary: false,
        current_password: '',
    });

    const submitProfile = (event: FormEvent) => {
        event.preventDefault();
        profileForm.put('/merchant/settings/profile', { preserveScroll: true });
    };

    const submitAddress = (event: FormEvent) => {
        event.preventDefault();
        addressForm.put('/merchant/settings/address', { preserveScroll: true });
    };

    const submitBank = (event: FormEvent) => {
        event.preventDefault();
        bankForm.post('/merchant/settings/bank-accounts', {
            preserveScroll: true,
            onSuccess: () => bankForm.reset(),
        });
    };

    const startEdit = (account: BankAccountRow) => {
        setEditingId(account.id);
        editForm.setData({
            bank_code: account.bank_code,
            bank_name: account.bank_name,
            account_number: '',
            account_holder_name: account.account_holder_name,
            is_primary: account.is_primary,
            current_password: '',
        });
    };

    const submitEdit = (event: FormEvent) => {
        event.preventDefault();

        if (editingId === null) {
            return;
        }

        editForm.put(`/merchant/settings/bank-accounts/${editingId}`, {
            preserveScroll: true,
            onSuccess: () => {
                setEditingId(null);
                editForm.reset();
            },
        });
    };

    return (
        <MerchantLayout activeItem="/merchant/settings">
            <Head title="Pengaturan Merchant - FoodFluence" />

            <div className="mx-auto max-w-6xl p-4 sm:p-6 lg:p-8">
                <header className="mb-8">
                    <h1 className="text-2xl font-bold text-[#0F172A]">
                        Pengaturan Merchant
                    </h1>
                    <p className="mt-1 text-sm text-[#475569]">
                        Kelola profil bisnis, alamat, rekening bank, dan akses
                        kasir.
                    </p>
                </header>

                <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
                    <div className="space-y-6 lg:col-span-2">
                        <Card className="rounded-2xl border-[#E2E8F0] bg-white shadow-sm">
                            <CardContent className="p-6">
                                <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-[#0F172A]">
                                    <Store className="h-5 w-5 text-[#059669]" />{' '}
                                    Profil Bisnis
                                </h2>
                                <form
                                    onSubmit={submitProfile}
                                    className="space-y-4"
                                >
                                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                        <div>
                                            <Label className="text-xs font-semibold tracking-wider text-[#475569] uppercase">
                                                Nama Pemilik
                                            </Label>
                                            <Input
                                                value={
                                                    profileForm.data.owner_name
                                                }
                                                onChange={(event) =>
                                                    profileForm.setData(
                                                        'owner_name',
                                                        event.target.value,
                                                    )
                                                }
                                                className={fieldClass}
                                            />
                                            {profileForm.errors.owner_name && (
                                                <p className="mt-1 text-xs text-[#EF4444]">
                                                    {
                                                        profileForm.errors
                                                            .owner_name
                                                    }
                                                </p>
                                            )}
                                        </div>
                                        <div>
                                            <Label className="text-xs font-semibold tracking-wider text-[#475569] uppercase">
                                                Nama Usaha
                                            </Label>
                                            <Input
                                                value={
                                                    profileForm.data.brand_name
                                                }
                                                onChange={(event) =>
                                                    profileForm.setData(
                                                        'brand_name',
                                                        event.target.value,
                                                    )
                                                }
                                                className={fieldClass}
                                            />
                                            {profileForm.errors.brand_name && (
                                                <p className="mt-1 text-xs text-[#EF4444]">
                                                    {
                                                        profileForm.errors
                                                            .brand_name
                                                    }
                                                </p>
                                            )}
                                        </div>
                                        <div>
                                            <Label className="text-xs font-semibold tracking-wider text-[#475569] uppercase">
                                                Email
                                            </Label>
                                            <Input
                                                type="email"
                                                value={profileForm.data.email}
                                                onChange={(event) =>
                                                    profileForm.setData(
                                                        'email',
                                                        event.target.value,
                                                    )
                                                }
                                                className={fieldClass}
                                            />
                                            {profileForm.errors.email && (
                                                <p className="mt-1 text-xs text-[#EF4444]">
                                                    {profileForm.errors.email}
                                                </p>
                                            )}
                                        </div>
                                        <div>
                                            <Label className="text-xs font-semibold tracking-wider text-[#475569] uppercase">
                                                Nomor Telepon
                                            </Label>
                                            <Input
                                                value={profileForm.data.phone}
                                                onChange={(event) =>
                                                    profileForm.setData(
                                                        'phone',
                                                        event.target.value,
                                                    )
                                                }
                                                className={fieldClass}
                                            />
                                            {profileForm.errors.phone && (
                                                <p className="mt-1 text-xs text-[#EF4444]">
                                                    {profileForm.errors.phone}
                                                </p>
                                            )}
                                        </div>
                                        <div>
                                            <Label className="text-xs font-semibold tracking-wider text-[#475569] uppercase">
                                                Kategori
                                            </Label>
                                            <Input
                                                value={
                                                    profileForm.data.category
                                                }
                                                onChange={(event) =>
                                                    profileForm.setData(
                                                        'category',
                                                        event.target.value,
                                                    )
                                                }
                                                className={fieldClass}
                                            />
                                            {profileForm.errors.category && (
                                                <p className="mt-1 text-xs text-[#EF4444]">
                                                    {
                                                        profileForm.errors
                                                            .category
                                                    }
                                                </p>
                                            )}
                                        </div>
                                        <div>
                                            <Label className="text-xs font-semibold tracking-wider text-[#475569] uppercase">
                                                Area
                                            </Label>
                                            <Input
                                                value={profileForm.data.area}
                                                onChange={(event) =>
                                                    profileForm.setData(
                                                        'area',
                                                        event.target.value,
                                                    )
                                                }
                                                className={fieldClass}
                                            />
                                            {profileForm.errors.area && (
                                                <p className="mt-1 text-xs text-[#EF4444]">
                                                    {profileForm.errors.area}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                    <div>
                                        <Label className="text-xs font-semibold tracking-wider text-[#475569] uppercase">
                                            Deskripsi Bisnis
                                        </Label>
                                        <textarea
                                            value={profileForm.data.description}
                                            onChange={(event) =>
                                                profileForm.setData(
                                                    'description',
                                                    event.target.value,
                                                )
                                            }
                                            rows={3}
                                            className="mt-1 w-full rounded-md border border-[#E2E8F0] px-3 py-2 text-sm"
                                        />
                                    </div>
                                    <div>
                                        <Label className="text-xs font-semibold tracking-wider text-[#475569] uppercase">
                                            URL Logo
                                        </Label>
                                        <Input
                                            value={profileForm.data.logo_path}
                                            onChange={(event) =>
                                                profileForm.setData(
                                                    'logo_path',
                                                    event.target.value,
                                                )
                                            }
                                            className={fieldClass}
                                        />
                                    </div>
                                    <Button
                                        type="submit"
                                        disabled={profileForm.processing}
                                        className="h-11 rounded-xl bg-[#059669] font-semibold hover:bg-[#047857]"
                                    >
                                        <Save className="mr-2 h-4 w-4" /> Simpan
                                        Profil
                                    </Button>
                                </form>
                            </CardContent>
                        </Card>

                        <Card className="rounded-2xl border-[#E2E8F0] bg-white shadow-sm">
                            <CardContent className="p-6">
                                <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-[#0F172A]">
                                    <MapPin className="h-5 w-5 text-[#059669]" />{' '}
                                    Alamat Bisnis
                                </h2>
                                <form
                                    onSubmit={submitAddress}
                                    className="space-y-4"
                                >
                                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                                        {(
                                            [
                                                ['province', 'Provinsi'],
                                                ['city', 'Kota/Kabupaten'],
                                                ['district', 'Kecamatan'],
                                            ] as const
                                        ).map(([key, label]) => (
                                            <div key={key}>
                                                <Label className="text-xs font-semibold tracking-wider text-[#475569] uppercase">
                                                    {label}
                                                </Label>
                                                <Input
                                                    value={
                                                        addressForm.data[key]
                                                    }
                                                    onChange={(event) =>
                                                        addressForm.setData(
                                                            key,
                                                            event.target.value,
                                                        )
                                                    }
                                                    className={fieldClass}
                                                />
                                                {addressForm.errors[key] && (
                                                    <p className="mt-1 text-xs text-[#EF4444]">
                                                        {
                                                            addressForm.errors[
                                                                key
                                                            ]
                                                        }
                                                    </p>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                    <div>
                                        <Label className="text-xs font-semibold tracking-wider text-[#475569] uppercase">
                                            Alamat Lengkap
                                        </Label>
                                        <Input
                                            value={addressForm.data.address}
                                            onChange={(event) =>
                                                addressForm.setData(
                                                    'address',
                                                    event.target.value,
                                                )
                                            }
                                            className={fieldClass}
                                        />
                                        {addressForm.errors.address && (
                                            <p className="mt-1 text-xs text-[#EF4444]">
                                                {addressForm.errors.address}
                                            </p>
                                        )}
                                    </div>
                                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                                        <div>
                                            <Label className="text-xs font-semibold tracking-wider text-[#475569] uppercase">
                                                Kode Pos
                                            </Label>
                                            <Input
                                                value={
                                                    addressForm.data.postal_code
                                                }
                                                onChange={(event) =>
                                                    addressForm.setData(
                                                        'postal_code',
                                                        event.target.value,
                                                    )
                                                }
                                                className={fieldClass}
                                            />
                                        </div>
                                        <div>
                                            <Label className="text-xs font-semibold tracking-wider text-[#475569] uppercase">
                                                Latitude
                                            </Label>
                                            <Input
                                                value={
                                                    addressForm.data.latitude
                                                }
                                                onChange={(event) =>
                                                    addressForm.setData(
                                                        'latitude',
                                                        event.target.value,
                                                    )
                                                }
                                                className={fieldClass}
                                            />
                                        </div>
                                        <div>
                                            <Label className="text-xs font-semibold tracking-wider text-[#475569] uppercase">
                                                Longitude
                                            </Label>
                                            <Input
                                                value={
                                                    addressForm.data.longitude
                                                }
                                                onChange={(event) =>
                                                    addressForm.setData(
                                                        'longitude',
                                                        event.target.value,
                                                    )
                                                }
                                                className={fieldClass}
                                            />
                                        </div>
                                    </div>
                                    <Button
                                        type="submit"
                                        disabled={addressForm.processing}
                                        className="h-11 rounded-xl bg-[#059669] font-semibold hover:bg-[#047857]"
                                    >
                                        <Save className="mr-2 h-4 w-4" /> Simpan
                                        Alamat
                                    </Button>
                                </form>
                            </CardContent>
                        </Card>

                        <Card className="rounded-2xl border-[#E2E8F0] bg-white shadow-sm">
                            <CardContent className="p-6">
                                <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-[#0F172A]">
                                    <Landmark className="h-5 w-5 text-[#059669]" />{' '}
                                    Rekening Bank
                                </h2>

                                <div className="mb-6 space-y-2">
                                    {bankAccounts.length === 0 && (
                                        <p className="text-sm text-[#64748B]">
                                            Belum ada rekening bank.
                                        </p>
                                    )}
                                    {bankAccounts.map((account) => (
                                        <div
                                            key={account.id}
                                            className="rounded-xl border border-[#E2E8F0] p-3"
                                        >
                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                <div>
                                                    <p className="text-sm font-semibold text-[#0F172A]">
                                                        {account.bank_name}{' '}
                                                        {
                                                            account.masked_account_number
                                                        }
                                                    </p>
                                                    <p className="text-xs text-[#64748B]">
                                                        {
                                                            account.account_holder_name
                                                        }
                                                        {account.is_primary
                                                            ? ' · Utama'
                                                            : ''}
                                                    </p>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <Badge
                                                        className={
                                                            account.is_verified
                                                                ? 'bg-[#ECFDF5] text-[#059669]'
                                                                : 'bg-[#FFFBEB] text-[#D97706]'
                                                        }
                                                    >
                                                        {account.is_verified
                                                            ? 'Terverifikasi'
                                                            : 'Menunggu verifikasi'}
                                                    </Badge>
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() =>
                                                            startEdit(account)
                                                        }
                                                        className="h-8 rounded-lg text-xs"
                                                    >
                                                        <Pencil className="mr-1 h-3 w-3" />{' '}
                                                        Ubah
                                                    </Button>
                                                </div>
                                            </div>

                                            {editingId === account.id && (
                                                <form
                                                    onSubmit={submitEdit}
                                                    className="mt-4 space-y-3 rounded-xl bg-[#F8FAFC] p-4"
                                                >
                                                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                                                        <Input
                                                            value={
                                                                editForm.data
                                                                    .bank_name
                                                            }
                                                            onChange={(event) =>
                                                                editForm.setData(
                                                                    'bank_name',
                                                                    event.target
                                                                        .value,
                                                                )
                                                            }
                                                            placeholder="Nama bank"
                                                            className="h-10"
                                                        />
                                                        <Input
                                                            value={
                                                                editForm.data
                                                                    .bank_code
                                                            }
                                                            onChange={(event) =>
                                                                editForm.setData(
                                                                    'bank_code',
                                                                    event.target
                                                                        .value,
                                                                )
                                                            }
                                                            placeholder="Kode bank"
                                                            className="h-10"
                                                        />
                                                        <Input
                                                            value={
                                                                editForm.data
                                                                    .account_holder_name
                                                            }
                                                            onChange={(event) =>
                                                                editForm.setData(
                                                                    'account_holder_name',
                                                                    event.target
                                                                        .value,
                                                                )
                                                            }
                                                            placeholder="Nama pemilik"
                                                            className="h-10"
                                                        />
                                                        <Input
                                                            value={
                                                                editForm.data
                                                                    .account_number
                                                            }
                                                            onChange={(event) =>
                                                                editForm.setData(
                                                                    'account_number',
                                                                    event.target
                                                                        .value,
                                                                )
                                                            }
                                                            placeholder="Nomor rekening baru"
                                                            className="h-10"
                                                        />
                                                        <Input
                                                            type="password"
                                                            value={
                                                                editForm.data
                                                                    .current_password
                                                            }
                                                            onChange={(event) =>
                                                                editForm.setData(
                                                                    'current_password',
                                                                    event.target
                                                                        .value,
                                                                )
                                                            }
                                                            placeholder="Password konfirmasi"
                                                            className="h-10"
                                                        />
                                                    </div>
                                                    <div className="flex gap-2">
                                                        <Button
                                                            type="submit"
                                                            disabled={
                                                                editForm.processing
                                                            }
                                                            className="h-9 rounded-lg bg-[#059669] text-xs font-semibold hover:bg-[#047857]"
                                                        >
                                                            Simpan
                                                        </Button>
                                                        <Button
                                                            type="button"
                                                            variant="outline"
                                                            onClick={() =>
                                                                setEditingId(
                                                                    null,
                                                                )
                                                            }
                                                            className="h-9 rounded-lg text-xs"
                                                        >
                                                            <X className="mr-1 h-3 w-3" />{' '}
                                                            Batal
                                                        </Button>
                                                    </div>
                                                    {Object.keys(
                                                        editForm.errors,
                                                    ).length > 0 && (
                                                        <p className="text-xs text-[#EF4444]">
                                                            {
                                                                Object.values(
                                                                    editForm.errors,
                                                                )[0]
                                                            }
                                                        </p>
                                                    )}
                                                </form>
                                            )}
                                        </div>
                                    ))}
                                </div>

                                <form
                                    onSubmit={submitBank}
                                    className="space-y-3 rounded-xl border border-dashed border-[#E2E8F0] p-4"
                                >
                                    <p className="text-sm font-semibold text-[#0F172A]">
                                        Tambah Rekening
                                    </p>
                                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                                        <Input
                                            value={bankForm.data.bank_name}
                                            onChange={(event) =>
                                                bankForm.setData(
                                                    'bank_name',
                                                    event.target.value,
                                                )
                                            }
                                            placeholder="Nama bank (BCA, Mandiri...)"
                                            className="h-10"
                                        />
                                        <Input
                                            value={bankForm.data.bank_code}
                                            onChange={(event) =>
                                                bankForm.setData(
                                                    'bank_code',
                                                    event.target.value,
                                                )
                                            }
                                            placeholder="Kode bank Midtrans (bca, mandiri...)"
                                            className="h-10"
                                        />
                                        <Input
                                            value={
                                                bankForm.data
                                                    .account_holder_name
                                            }
                                            onChange={(event) =>
                                                bankForm.setData(
                                                    'account_holder_name',
                                                    event.target.value,
                                                )
                                            }
                                            placeholder="Nama pemilik rekening"
                                            className="h-10"
                                        />
                                        <Input
                                            value={bankForm.data.account_number}
                                            onChange={(event) =>
                                                bankForm.setData(
                                                    'account_number',
                                                    event.target.value,
                                                )
                                            }
                                            placeholder="Nomor rekening"
                                            className="h-10"
                                        />
                                        <Input
                                            type="password"
                                            value={
                                                bankForm.data.current_password
                                            }
                                            onChange={(event) =>
                                                bankForm.setData(
                                                    'current_password',
                                                    event.target.value,
                                                )
                                            }
                                            placeholder="Password konfirmasi"
                                            className="h-10"
                                        />
                                    </div>
                                    <label className="flex items-center gap-2 text-xs text-[#475569]">
                                        <input
                                            type="checkbox"
                                            checked={bankForm.data.is_primary}
                                            onChange={(event) =>
                                                bankForm.setData(
                                                    'is_primary',
                                                    event.target.checked,
                                                )
                                            }
                                            className="h-4 w-4"
                                        />
                                        Jadikan rekening utama
                                    </label>
                                    <Button
                                        type="submit"
                                        disabled={bankForm.processing}
                                        className="h-10 rounded-xl bg-[#059669] font-semibold hover:bg-[#047857]"
                                    >
                                        <Plus className="mr-2 h-4 w-4" /> Tambah
                                        Rekening
                                    </Button>
                                    {Object.keys(bankForm.errors).length >
                                        0 && (
                                        <p className="text-xs text-[#EF4444]">
                                            {Object.values(bankForm.errors)[0]}
                                        </p>
                                    )}
                                </form>
                            </CardContent>
                        </Card>
                    </div>

                    <div className="space-y-6">
                        <Card className="rounded-2xl border-[#059669]/30 bg-gradient-to-b from-white to-[#ECFDF5]/30 shadow-md">
                            <CardContent className="p-6">
                                <div className="mb-4 flex items-center justify-between">
                                    <h2 className="flex items-center gap-2 text-base font-bold text-[#0F172A]">
                                        <KeyRound className="h-5 w-5 text-[#059669]" />{' '}
                                        Akses Kasir
                                    </h2>
                                    <Badge className="bg-[#ECFDF5] text-[10px] font-bold text-[#059669]">
                                        {cashier ? 'Aktif' : 'Belum ada'}
                                    </Badge>
                                </div>
                                {cashier ? (
                                    <div className="space-y-3">
                                        <div className="rounded-xl border border-[#E2E8F0] bg-white p-3">
                                            <span className="text-[10px] font-bold tracking-wider text-[#64748B] uppercase">
                                                Kode Gerai
                                            </span>
                                            <p className="font-mono text-lg font-bold text-[#0F172A]">
                                                {cashier.outlet_code}
                                            </p>
                                        </div>
                                        <div className="rounded-xl border border-[#E2E8F0] bg-white p-3">
                                            <span className="text-[10px] font-bold tracking-wider text-[#64748B] uppercase">
                                                PIN Kasir
                                            </span>
                                            <p className="font-mono text-lg font-bold tracking-widest text-[#0F172A]">
                                                {cashier.pin_code}
                                            </p>
                                        </div>
                                    </div>
                                ) : (
                                    <p className="text-xs text-[#64748B]">
                                        Belum ada kredensial kasir untuk
                                        merchant ini.
                                    </p>
                                )}
                                <a
                                    href="/cashier/scanner"
                                    className="mt-4 block"
                                >
                                    <Button className="h-11 w-full rounded-xl bg-[#059669] font-bold hover:bg-[#047857]">
                                        <QrCode className="mr-2 h-5 w-5" /> Buka
                                        Scanner Kasir
                                    </Button>
                                </a>
                            </CardContent>
                        </Card>

                        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 text-xs text-[#475569]">
                            Perubahan nomor rekening akan mereset status
                            verifikasi dan tercatat pada audit log merchant.
                            Nomor rekening selalu ditampilkan dalam bentuk
                            tersamar.
                        </div>
                    </div>
                </div>
            </div>
        </MerchantLayout>
    );
}
