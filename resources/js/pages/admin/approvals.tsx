import { Link, Form, Head } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
    Users,
    ShieldCheck,
    XCircle,
    CheckCircle,
    Loader2,
    Eye,
} from 'lucide-react';
import AdminLayout from '@/layouts/admin-layout';
import { show, approve, reject } from '@/routes/admin/users';

type UserRow = {
    id: number;
    name: string;
    email: string;
    role: string;
    approval_status: 'pending' | 'approved' | 'rejected';
    approved_at: string | null;
    created_at: string;
    merchant?: { brand_name: string } | null;
    creator?: { username_social: string } | null;
};

type Props = {
    users: {
        data: UserRow[];
        links: { url: string | null; label: string; active: boolean }[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
    };
    filters: { status: string };
    counts: { pending: number; approved: number; rejected: number; total: number };
};

const statusStyles: Record<string, string> = {
    pending: 'bg-[#FFFBEB] text-[#D97706] border-[#FDE68A]',
    approved: 'bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]',
    rejected: 'bg-[#FFF1F2] text-[#E11D48] border-[#FECACA]',
};

const statusLabels: Record<string, string> = {
    pending: 'Menunggu',
    approved: 'Disetujui',
    rejected: 'Ditolak',
};

const paginationLabel = (label: string) => label.replace(/&raquo;|»/g, '').trim();

export default function AdminApprovals({ users, filters, counts }: Props) {
    return (
        <AdminLayout activeItem="/admin/approvals">
            <Head title="Persetujuan Akun - Panel Admin" />

            <div className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
                <header className="mb-6 sm:mb-8">
                    <h1 className="text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">Persetujuan Akun</h1>
                    <p className="mt-1 text-sm text-[#475569]">
                        Kelola persetujuan registrasi merchant dan creator
                    </p>
                </header>

                {/* Stats Cards */}
                <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <Card className="rounded-2xl border-[#E2E8F0] bg-white shadow-sm">
                        <CardContent className="p-5">
                            <div className="flex items-center gap-4">
                                <div className="rounded-xl bg-[#F1F5F9] p-3 text-[#475569]">
                                    <Users className="h-6 w-6" />
                                </div>
                                <div>
                                    <p className="text-sm font-semibold text-[#475569] uppercase tracking-wider">
                                        Total Pengajuan
                                    </p>
                                    <h3 className="text-2xl font-bold text-[#0F172A] tabular-nums">
                                        {counts.total}
                                    </h3>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="rounded-2xl border-[#E2E8F0] bg-white shadow-sm">
                        <CardContent className="p-5">
                            <div className="flex items-center gap-4">
                                <div className="rounded-xl bg-[#FFFBEB] p-3 text-[#D97706]">
                                    <ShieldCheck className="h-6 w-6" />
                                </div>
                                <div>
                                    <p className="text-sm font-semibold text-[#475569] uppercase tracking-wider">
                                        Menunggu Review
                                    </p>
                                    <h3 className="text-2xl font-bold text-[#0F172A] tabular-nums">
                                        {counts.pending}
                                    </h3>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="rounded-2xl border-[#E2E8F0] bg-white shadow-sm">
                        <CardContent className="p-5">
                            <div className="flex items-center gap-4">
                                <div className="rounded-xl bg-[#ECFDF5] p-3 text-[#059669]">
                                    <CheckCircle className="h-6 w-6" />
                                </div>
                                <div>
                                    <p className="text-sm font-semibold text-[#475569] uppercase tracking-wider">
                                        Disetujui
                                    </p>
                                    <h3 className="text-2xl font-bold text-[#0F172A] tabular-nums">
                                        {counts.approved}
                                    </h3>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="rounded-2xl border-[#E2E8F0] bg-white shadow-sm">
                        <CardContent className="p-5">
                            <div className="flex items-center gap-4">
                                <div className="rounded-xl bg-[#FFF1F2] p-3 text-[#E11D48]">
                                    <XCircle className="h-6 w-6" />
                                </div>
                                <div>
                                    <p className="text-sm font-semibold text-[#475569] uppercase tracking-wider">
                                        Ditolak
                                    </p>
                                    <h3 className="text-2xl font-bold text-[#0F172A] tabular-nums">
                                        {counts.rejected}
                                    </h3>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Filter Tabs */}
                <Card className="mb-6 rounded-2xl border-[#E2E8F0] bg-white shadow-sm">
                    <CardContent className="p-2">
                        <Form method="get" className="flex flex-wrap gap-2">
                            {(['all', 'pending', 'approved', 'rejected'] as const).map((status) => (
                                <button
                                    key={status}
                                    type="submit"
                                    name="status"
                                    value={status}
                                    className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                                        filters.status === status
                                            ? 'bg-[#059669] text-white shadow-sm'
                                            : 'text-[#475569] hover:bg-[#F1F5F9]'
                                    }`}
                                >
                                    {status === 'all' ? 'Semua' : statusLabels[status]}
                                </button>
                            ))}
                        </Form>
                    </CardContent>
                </Card>

                {/* Users Table */}
                <Card className="rounded-2xl border-[#E2E8F0] bg-white shadow-sm">
                    <CardHeader className="border-b border-[#E2E8F0] pb-4">
                        <CardTitle className="flex items-center gap-2 text-base">
                            <ShieldCheck className="h-5 w-5 text-[#059669]" />
                            Daftar Pengajuan Akun
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[820px] text-left">
                                <thead>
                                    <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[10px] font-bold tracking-widest text-[#64748B] uppercase">
                                        <th className="px-6 py-4">Pengguna</th>
                                        <th className="px-6 py-4">Peran</th>
                                        <th className="px-6 py-4">Status</th>
                                        <th className="px-6 py-4">Tanggal Daftar</th>
                                        <th className="min-w-[360px] px-6 py-4">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#E2E8F0]">
                                    {users.data.length === 0 ? (
                                        <tr>
                                            <td colSpan={5} className="px-6 py-10 text-center text-sm text-[#64748B]">
                                                Tidak ada pengajuan akun.
                                            </td>
                                        </tr>
                                    ) : (
                                        users.data.map((user) => (
                                            <tr key={user.id} className="transition-colors hover:bg-[#F8FAFC]/60">
                                                <td className="px-6 py-4">
                                                    <div>
                                                        <p className="font-semibold text-[#0F172A]">{user.name}</p>
                                                        <p className="text-sm text-[#64748B]">{user.email}</p>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <Badge className={`text-[10px] font-bold border ${
                                                        user.role === 'merchant'
                                                            ? 'bg-[#FEF3C7] text-[#D97706] border-[#FDE68A]'
                                                            : 'bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]'
                                                    }`}>
                                                        {user.role === 'merchant' ? 'Merchant' : 'Creator'}
                                                    </Badge>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <Badge className={`text-[10px] font-bold border ${statusStyles[user.approval_status]}`}>
                                                        {statusLabels[user.approval_status]}
                                                    </Badge>
                                                </td>
                                                <td className="px-6 py-4 text-sm text-[#64748B]">
                                                    {new Date(user.created_at).toLocaleDateString('id-ID', {
                                                        day: 'numeric',
                                                        month: 'short',
                                                        year: 'numeric',
                                                    })}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <Button
                                                            asChild
                                                            size="sm"
                                                            variant="outline"
                                                            className="shrink-0 rounded-xl border-[#A7F3D0] text-[#047857] hover:bg-[#ECFDF5]"
                                                        >
                                                            <Link href={show.url({ user: user.id }, { query: { source: 'approvals' } })}>
                                                                <Eye className="h-4 w-4" />
                                                                Lihat Detail
                                                            </Link>
                                                        </Button>
                                                        {user.approval_status === 'pending' && (
                                                            <>
                                                                <Form action={approve.form.post({ user: user.id }).action} method="post" className="inline">
                                                                    {({ processing }) => (
                                                                        <Button
                                                                            type="submit"
                                                                            size="sm"
                                                                            disabled={processing}
                                                                            className="rounded-xl bg-[#059669] hover:bg-[#047857]"
                                                                        >
                                                                            {processing ? (
                                                                                <Loader2 className="h-4 w-4 animate-spin" />
                                                                            ) : (
                                                                                <CheckCircle className="h-4 w-4" />
                                                                            )}
                                                                            Setujui
                                                                        </Button>
                                                                    )}
                                                                </Form>
                                                                <Form action={reject.form.post({ user: user.id }).action} method="post" className="inline">
                                                                    {({ processing }) => (
                                                                        <Button
                                                                            type="submit"
                                                                            size="sm"
                                                                            variant="destructive"
                                                                            disabled={processing}
                                                                            className="rounded-xl hover:bg-[#E11D48]"
                                                                        >
                                                                            {processing ? (
                                                                                <Loader2 className="h-4 w-4 animate-spin" />
                                                                            ) : (
                                                                                <XCircle className="h-4 w-4" />
                                                                            )}
                                                                            Tolak
                                                                        </Button>
                                                                    )}
                                                                </Form>
                                                            </>
                                                        )}
                                                        {user.approval_status !== 'pending' && (
                                                            <Badge className="text-xs font-medium bg-[#F1F5F9] text-[#64748B] border-[#E2E8F0]">
                                                                {user.approved_at ? (
                                                                    'Disetujui ' + new Date(user.approved_at).toLocaleDateString('id-ID')
                                                                ) : 'Ditolak'}
                                                            </Badge>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        {users.links.length > 0 && (
                            <div className="flex flex-col gap-3 border-t border-[#E2E8F0] p-4 sm:flex-row sm:items-center sm:justify-between">
                                <p className="text-sm text-[#64748B]">
                                    Menampilkan {((users.current_page - 1) * users.per_page) + 1} - {Math.min(users.current_page * users.per_page, users.total)} dari {users.total} pengajuan
                                </p>
                                <nav className="flex flex-wrap items-center gap-1" aria-label="Pagination">
                                    {users.links.map((link) => (
                                        <Link
                                            key={link.url ?? link.label}
                                            href={link.url ?? '#'}
                                            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                                                link.active
                                                    ? 'bg-[#059669] text-white'
                                                    : 'text-[#475569] hover:bg-[#F1F5F9]'
                                            } ${!link.url ? 'pointer-events-none opacity-50' : ''}`}
                                        >
                                            {paginationLabel(link.label)}
                                        </Link>
                                    ))}
                                </nav>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AdminLayout>
    );
}