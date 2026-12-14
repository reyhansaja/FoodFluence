import { ReactNode } from 'react';
import { usePage } from '@inertiajs/react';
import {
    LayoutDashboard,
    Users,
    ShieldCheck,
    Settings,
    FileText,
} from 'lucide-react';
import {
    DashboardSidebar,
    type DashboardNavItem,
} from '@/components/dashboard-sidebar';

interface AdminSidebarProps {
    activeItem: string;
    children: ReactNode;
}

const navItems: DashboardNavItem[] = [
    {
        href: '/admin',
        label: 'Ringkasan',
        icon: LayoutDashboard,
    },
    {
        href: '/admin/users',
        label: 'Kelola Pengguna',
        icon: Users,
    },
    {
        href: '/admin/approvals',
        label: 'Persetujuan Akun',
        icon: ShieldCheck,
    },
    {
        href: '/admin/reports',
        label: 'Laporan & Audit',
        icon: FileText,
    },
    {
        href: '/admin/settings',
        label: 'Pengaturan Sistem',
        icon: Settings,
    },
];

type SharedProps = {
    auth?: { user?: { name: string; email: string; role: string } } | null;
};

export default function AdminLayout({ activeItem, children }: AdminSidebarProps) {
    const { auth } = usePage<SharedProps>().props;

    return (
        <DashboardSidebar
            role="admin"
            roleBadge="Admin"
            accountName={auth?.user?.name ?? 'Admin FoodFluence'}
            accountSubtitle="Panel Administrasi Sistem"
            activeItem={activeItem}
            navItems={navItems}
        >
            {children}
        </DashboardSidebar>
    );
}