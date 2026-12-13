import { ReactNode } from 'react';
import { usePage } from '@inertiajs/react';
import {
    LayoutDashboard,
    Calculator,
    Users,
    Megaphone,
    History,
    Settings,
    BarChart3,
} from 'lucide-react';
import {
    DashboardSidebar,
    type DashboardNavItem,
} from '@/components/dashboard-sidebar';

interface MerchantSidebarProps {
    activeItem: string;
    children: ReactNode;
}

const navItems: DashboardNavItem[] = [
    {
        href: '/merchant/dashboard',
        label: 'Ringkasan Dasbor',
        icon: LayoutDashboard,
    },
    { href: '/merchant/campaigns', label: 'Kampanye', icon: Megaphone },
    {
        href: '/merchant/applications',
        label: 'Pengajuan Influencer',
        icon: Users,
    },
    { href: '/merchant/finance', label: 'Escrow & Keuangan', icon: History },
    {
        href: '/merchant/analytics',
        label: 'Verifikasi Analitik',
        icon: BarChart3,
    },
    {
        href: '/merchant/ai-calculator',
        label: 'Kalkulator AI',
        icon: Calculator,
    },
    {
        href: '/merchant/settings',
        label: 'Pengaturan Merchant',
        icon: Settings,
    },
];

type SharedProps = {
    merchant?: { brand_name: string; category: string } | null;
};

export default function MerchantLayout({
    activeItem,
    children,
}: MerchantSidebarProps) {
    const { merchant } = usePage<SharedProps>().props;

    return (
        <DashboardSidebar
            role="merchant"
            roleBadge="Gerai"
            accountName={merchant?.brand_name ?? 'Merchant FoodFluence'}
            accountSubtitle={merchant?.category ?? 'Akun Gerai Terverifikasi'}
            activeItem={activeItem}
            navItems={navItems}
        >
            {children}
        </DashboardSidebar>
    );
}
