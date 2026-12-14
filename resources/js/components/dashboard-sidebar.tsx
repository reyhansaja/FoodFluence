import { ReactNode, useState, useEffect } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import { Menu, X, LogOut, type LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';

export interface DashboardNavItem {
    href: string;
    label: string;
    icon: LucideIcon;
}

export interface DashboardSidebarProps {
    role: 'merchant' | 'creator' | 'admin';
    roleBadge?: string;
    accountName?: string;
    accountSubtitle?: string;
    activeItem: string;
    navItems: DashboardNavItem[];
    children: ReactNode;
}

export function DashboardSidebar({
    role,
    roleBadge,
    accountName,
    accountSubtitle,
    activeItem,
    navItems,
    children,
}: DashboardSidebarProps) {
    const [mobileOpen, setMobileOpen] = useState(false);

    // Lock body scrolling when mobile drawer is open
    useEffect(() => {
        if (mobileOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
        return () => {
            document.body.style.overflow = '';
        };
    }, [mobileOpen]);

    const isMerchant = role === 'merchant';
    const isAdmin = role === 'admin';
    const isGreenRole = isMerchant || isAdmin;
    const brandColor = isGreenRole ? 'text-[#059669]' : 'text-[#EA580C]';
    const badgeStyle = isGreenRole
        ? 'bg-[#ECFDF5] text-[#059669] border-[#059669]/20'
        : 'bg-[#FFF7ED] text-[#EA580C] border-[#EA580C]/20';
    const activeItemStyle = isGreenRole
        ? 'bg-[#ECFDF5] text-[#059669] font-bold shadow-xs'
        : 'bg-[#FFF7ED] text-[#EA580C] font-bold shadow-xs';
    const homeUrl = isAdmin
        ? '/admin'
        : isMerchant
            ? '/merchant/dashboard'
            : '/creator/dashboard';
    const { auth } = usePage().props;
    const displayName = auth?.user?.name ?? accountName;

    const renderBrandLogo = (showBadge = true) => (
        <Link
            href={homeUrl}
            className={`text-xl font-bold ${brandColor} flex items-center gap-2`}
        >
            <svg
                className="h-7 w-7 flex-shrink-0"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
            >
                <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"
                />
            </svg>
            <span className="tracking-tight">FoodFluence</span>
            {showBadge && roleBadge && (
                <span
                    className={`text-[10px] ${badgeStyle} ml-1 rounded-full border px-2 py-0.5 font-bold tracking-wider uppercase`}
                >
                    {roleBadge}
                </span>
            )}
        </Link>
    );

    const renderNavItems = () => (
        <nav className="flex-1 space-y-1.5 overflow-y-auto">
            {navItems.map((item) => {
                const isActive = activeItem === item.href;
                const IconComponent = item.icon;
                return (
                    <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                            isActive
                                ? activeItemStyle
                                : 'text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A]'
                        }`}
                    >
                        <IconComponent className="h-5 w-5 flex-shrink-0" />
                        <span>{item.label}</span>
                    </Link>
                );
            })}
        </nav>
    );

    const renderAccountFooter = () => (
        <div className="mt-auto flex items-center gap-2 border-t border-[#E2E8F0] pt-4">
            <div className="min-w-0 flex-1 text-xs text-[#64748B]">
                {displayName && (
                    <p className="truncate font-semibold text-[#0F172A]">
                        {displayName}
                    </p>
                )}
                {accountSubtitle && (
                    <p
                        className={`mt-0.5 truncate text-[11px] font-medium ${brandColor}`}
                    >
                        {accountSubtitle}
                    </p>
                )}
            </div>
            <button
                type="button"
                onClick={() => router.post('/logout')}
                title="Keluar"
                aria-label="Keluar"
                className="flex-shrink-0 rounded-xl p-2 text-[#94A3B8] transition-colors hover:bg-[#FEF2F2] hover:text-[#B91C1C]"
            >
                <LogOut className="h-4 w-4" />
            </button>
        </div>
    );

    return (
        <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-[#0F172A] md:flex-row">
            {/* Sticky Mobile Top Header with Hamburger Button */}
            <header className="sticky top-0 z-40 flex items-center justify-between border-b border-[#E2E8F0] bg-white px-4 py-3 shadow-xs md:hidden">
                {renderBrandLogo(true)}

                <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setMobileOpen(true)}
                    className="h-10 w-10 rounded-xl p-2 text-[#0F172A] hover:bg-[#F1F5F9] focus:outline-none"
                    aria-label="Buka Menu Navigasi"
                >
                    <Menu className="h-6 w-6" />
                </Button>
            </header>

            {/* Mobile Slide-Over Drawer with Backdrop Overlay */}
            {mobileOpen && (
                <div className="fixed inset-0 z-50 md:hidden">
                    {/* Backdrop */}
                    <div
                        className="animate-fadeIn fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity"
                        onClick={() => setMobileOpen(false)}
                        aria-hidden="true"
                    />

                    {/* Drawer Content */}
                    <aside className="fixed inset-y-0 left-0 z-10 flex w-72 animate-in flex-col bg-white p-6 shadow-2xl duration-200 slide-in-from-left">
                        <div className="mb-4 flex items-center justify-between border-b border-[#E2E8F0] pb-5">
                            {renderBrandLogo(false)}
                            <button
                                onClick={() => setMobileOpen(false)}
                                className="rounded-lg p-1.5 text-[#64748B] transition-colors hover:bg-[#F1F5F9] hover:text-[#0F172A]"
                                aria-label="Tutup Menu"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        {renderNavItems()}
                        {renderAccountFooter()}
                    </aside>
                </div>
            )}

            {/* Desktop Fixed/Docked Left Sidebar */}
            <aside className="sticky top-0 hidden h-screen min-h-screen w-64 shrink-0 flex-col border-r border-[#E2E8F0] bg-white p-6 md:flex">
                <div className="mb-8">{renderBrandLogo(true)}</div>
                {renderNavItems()}
                {renderAccountFooter()}
            </aside>

            {/* Main Page Content */}
            <main className="min-w-0 flex-1 overflow-auto">{children}</main>
        </div>
    );
}

export default DashboardSidebar;
