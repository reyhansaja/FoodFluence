import { Form, Head, Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
    ArrowLeft,
    Building2,
    CalendarDays,
    CheckCircle,
    ExternalLink,
    Image,
    ShieldCheck,
    UserRound,
    XCircle,
} from 'lucide-react';
import AdminLayout from '@/layouts/admin-layout';
import { approve, reject } from '@/routes/admin/users';

type UserDetail = {
    id: number;
    name: string;
    email: string;
    phone: string | null;
    role: 'admin' | 'merchant' | 'creator' | 'cashier';
    approval_status: 'pending' | 'approved' | 'rejected';
    email_verified_at: string | null;
    approved_at: string | null;
    created_at: string;
    merchant: {
        owner_name: string | null;
        email: string | null;
        phone: string | null;
        brand_name: string;
        category: string;
        area: string;
        description: string | null;
        province: string | null;
        city: string | null;
        district: string | null;
        village: string | null;
        address: string | null;
        postal_code: string | null;
        photos: string[];
    } | null;
    creator: {
        username_social: string;
        base_dp_rate: string;
        portofolio_url: string | null;
        province: string | null;
        city: string;
        district: string | null;
        village: string | null;
        address: string | null;
        postal_code: string | null;
        photos: string[];
    } | null;
};

type Props = {
    user: UserDetail;
    backUrl: string;
};

const roleLabels: Record<UserDetail['role'], string> = {
    admin: 'Admin',
    merchant: 'Merchant',
    creator: 'Creator',
    cashier: 'Kasir',
};

const statusLabels: Record<UserDetail['approval_status'], string> = {
    pending: 'Menunggu Persetujuan',
    approved: 'Disetujui',
    rejected: 'Ditolak',
};

const statusStyles: Record<UserDetail['approval_status'], string> = {
    pending: 'border-[#FDE68A] bg-[#FFFBEB] text-[#D97706]',
    approved: 'border-[#A7F3D0] bg-[#ECFDF5] text-[#059669]',
    rejected: 'border-[#FECACA] bg-[#FFF1F2] text-[#E11D48]',
};

function DetailField({ label, children }: { label: string; children: ReactNode }) {
    const value = children === null || children === undefined || children === '' ? '-' : children;

    return (
        <div className="min-w-0 space-y-1">
            <dt className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">{label}</dt>
            <dd className="break-words text-sm font-medium text-[#0F172A]">{value}</dd>
        </div>
    );
}

function ProfilePhotos({ photos }: { photos: string[] }) {
    return (
        <section className="space-y-3">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
                <Image className="h-4 w-4 text-[#059669]" />
                Foto Profil / Dokumen Pendukung
            </h3>
            {photos.length > 0 ? (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {photos.map((photo, index) => (
                        <a
                            key={photo}
                            href={photo}
                            target="_blank"
                            rel="noreferrer"
                            className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]"
                        >
                            <img
                                src={photo}
                                alt={`Dokumen profil ${index + 1}`}
                                className="aspect-square w-full object-cover transition-transform hover:scale-105"
                            />
                        </a>
                    ))}
                </div>
            ) : (
                <p className="text-sm text-[#64748B]">Belum ada foto atau dokumen yang diunggah.</p>
            )}
        </section>
    );
}

export default function AdminUserDetail({ user, backUrl }: Props) {
    const location = user.role === 'merchant' ? user.merchant : user.creator;
    const fullAddress = location
        ? [
            location.address,
            location.village,
            location.district,
            location.city,
            location.province,
            location.postal_code,
        ].filter(Boolean).join(', ')
        : '';
    const photos = user.merchant?.photos ?? user.creator?.photos ?? [];
    const canReview = ['merchant', 'creator'].includes(user.role) && user.approval_status === 'pending';

    return (
        <AdminLayout activeItem={backUrl}>
            <Head title={`Detail Pengguna: ${user.name} - Panel Admin`} />

            <div className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6 lg:p-8">
                <Link
                    href={backUrl}
                    className="inline-flex items-center gap-2 text-sm font-medium text-[#475569] transition-colors hover:text-[#0F172A]"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Kembali ke Daftar
                </Link>

                <header className="flex flex-col justify-between gap-5 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:p-6">
                    <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                            <h1 className="text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
                                {user.name}
                            </h1>
                            <Badge variant="outline">{roleLabels[user.role]}</Badge>
                            <Badge className={`border ${statusStyles[user.approval_status]}`}>
                                {statusLabels[user.approval_status]}
                            </Badge>
                        </div>
                        <p className="mt-2 flex items-center gap-2 text-sm text-[#64748B]">
                            <CalendarDays className="h-4 w-4 shrink-0" />
                            Terdaftar {new Date(user.created_at).toLocaleDateString('id-ID', { dateStyle: 'long' })}
                        </p>
                    </div>

                    {canReview && (
                        <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
                            <Form {...approve.form({ user: user.id })}>
                                {({ processing }) => (
                                    <Button
                                        type="submit"
                                        disabled={processing}
                                        className="rounded-xl bg-[#059669] hover:bg-[#047857]"
                                    >
                                        <CheckCircle className="mr-2 h-4 w-4" />
                                        Setujui Akun
                                    </Button>
                                )}
                            </Form>
                            <Form {...reject.form({ user: user.id })}>
                                {({ processing }) => (
                                    <Button
                                        type="submit"
                                        disabled={processing}
                                        variant="destructive"
                                        className="rounded-xl"
                                    >
                                        <XCircle className="mr-2 h-4 w-4" />
                                        Tolak Akun
                                    </Button>
                                )}
                            </Form>
                        </div>
                    )}
                </header>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(240px,.8fr)_minmax(0,1.6fr)]">
                    <Card className="h-fit rounded-2xl border-[#E2E8F0] bg-white shadow-sm">
                        <CardHeader className="border-b border-[#E2E8F0] pb-4">
                            <CardTitle className="flex items-center gap-2 text-base">
                                <UserRound className="h-5 w-5 text-[#059669]" />
                                Informasi Akun
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-5 sm:p-6">
                            <dl className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-1">
                                <DetailField label="Nama Lengkap">{user.name}</DetailField>
                                <DetailField label="Email">{user.email}</DetailField>
                                <DetailField label="No. Telepon / WhatsApp">{user.phone}</DetailField>
                                <DetailField label="Peran">{roleLabels[user.role]}</DetailField>
                                <DetailField label="Verifikasi Email">
                                    {user.email_verified_at
                                        ? `Terverifikasi ${new Date(user.email_verified_at).toLocaleDateString('id-ID')}`
                                        : 'Belum terverifikasi'}
                                </DetailField>
                                {user.approved_at && (
                                    <DetailField label="Disetujui Pada">
                                        {new Date(user.approved_at).toLocaleString('id-ID')}
                                    </DetailField>
                                )}
                            </dl>
                        </CardContent>
                    </Card>

                    <div className="space-y-6">
                        <Card className="rounded-2xl border-[#E2E8F0] bg-white shadow-sm">
                            <CardHeader className="border-b border-[#E2E8F0] pb-4">
                                <CardTitle className="flex items-center gap-2 text-base">
                                    {user.role === 'merchant' ? (
                                        <Building2 className="h-5 w-5 text-[#059669]" />
                                    ) : (
                                        <ShieldCheck className="h-5 w-5 text-[#059669]" />
                                    )}
                                    Detail Profil {roleLabels[user.role]}
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="p-5 sm:p-6">
                                {user.role === 'merchant' && user.merchant ? (
                                    <dl className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                                        <DetailField label="Nama Pemilik">{user.merchant.owner_name}</DetailField>
                                        <DetailField label="Nama Usaha">{user.merchant.brand_name}</DetailField>
                                        <DetailField label="Kategori">{user.merchant.category}</DetailField>
                                        <DetailField label="Area Usaha">{user.merchant.area}</DetailField>
                                        <DetailField label="Email Usaha">{user.merchant.email}</DetailField>
                                        <DetailField label="Telepon Usaha">{user.merchant.phone}</DetailField>
                                        <div className="sm:col-span-2">
                                            <DetailField label="Deskripsi Usaha">{user.merchant.description}</DetailField>
                                        </div>
                                        <div className="sm:col-span-2">
                                            <DetailField label="Alamat Lengkap">{fullAddress}</DetailField>
                                        </div>
                                    </dl>
                                ) : user.role === 'creator' && user.creator ? (
                                    <dl className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                                        <DetailField label="Username Media Sosial">@{user.creator.username_social}</DetailField>
                                        <DetailField label="Tarif Dasar">
                                            Rp {Number(user.creator.base_dp_rate).toLocaleString('id-ID')}
                                        </DetailField>
                                        <div className="sm:col-span-2">
                                            <DetailField label="Link Portofolio">
                                                {user.creator.portofolio_url ? (
                                                    <a
                                                        href={user.creator.portofolio_url}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="inline-flex items-center gap-1 text-[#059669] hover:underline"
                                                    >
                                                        Buka portofolio
                                                        <ExternalLink className="h-3.5 w-3.5" />
                                                    </a>
                                                ) : null}
                                            </DetailField>
                                        </div>
                                        <div className="sm:col-span-2">
                                            <DetailField label="Alamat Lengkap">{fullAddress}</DetailField>
                                        </div>
                                    </dl>
                                ) : (
                                    <p className="py-6 text-sm text-[#64748B]">
                                        Profil {roleLabels[user.role].toLowerCase()} belum tersedia.
                                    </p>
                                )}
                            </CardContent>
                        </Card>

                        {(user.merchant || user.creator) && (
                            <Card className="rounded-2xl border-[#E2E8F0] bg-white shadow-sm">
                                <CardContent className="p-5 sm:p-6">
                                    <ProfilePhotos photos={photos} />
                                </CardContent>
                            </Card>
                        )}
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
