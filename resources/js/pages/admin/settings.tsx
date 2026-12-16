import { Head } from '@inertiajs/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
    Settings,
    Shield,
    Database,
    Mail,
    Globe,
    Clock,
    Server,
} from 'lucide-react';
import AdminLayout from '@/layouts/admin-layout';

type Props = {
    settings: {
        app_name: string;
        app_env: string;
        app_debug: boolean;
        app_url: string;
        default_locale: string;
        timezone: string;
        mail_driver: string;
        queue_driver: string;
        cache_driver: string;
        session_driver: string;
    };
};

export default function AdminSettings({ settings }: Props) {
    return (
        <AdminLayout activeItem="/admin/settings">
            <Head title="Pengaturan Sistem - Panel Admin" />

            <div className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
                <header className="mb-6 sm:mb-8">
                    <h1 className="text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">Pengaturan Sistem</h1>
                    <p className="mt-1 text-sm text-[#475569]">
                        Lihat konfigurasi aplikasi dan status lingkungan server
                    </p>
                </header>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    {/* General Application Settings */}
                    <Card className="rounded-2xl border-[#E2E8F0] bg-white shadow-sm">
                        <CardHeader className="border-b border-[#E2E8F0] pb-4">
                            <div className="flex items-center gap-2">
                                <Globe className="h-5 w-5 text-[#059669]" />
                                <div>
                                    <CardTitle className="text-base">Konfigurasi Aplikasi</CardTitle>
                                    <CardDescription>Nama, URL, dan identitas global</CardDescription>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-5 p-5 sm:p-6">
                            <div className="space-y-2">
                                <Label htmlFor="app_name">Nama Aplikasi</Label>
                                <Input id="app_name" value={settings.app_name} readOnly className="bg-[#F8FAFC]" />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="app_url">Base URL</Label>
                                <Input id="app_url" value={settings.app_url} readOnly className="bg-[#F8FAFC]" />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="locale">Default Locale</Label>
                                    <Input id="locale" value={settings.default_locale} readOnly className="bg-[#F8FAFC]" />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="timezone">Timezone</Label>
                                    <Input id="timezone" value={settings.timezone} readOnly className="bg-[#F8FAFC]" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Environment Settings */}
                    <Card className="rounded-2xl border-[#E2E8F0] bg-white shadow-sm">
                        <CardHeader className="border-b border-[#E2E8F0] pb-4">
                            <div className="flex items-center gap-2">
                                <Shield className="h-5 w-5 text-[#059669]" />
                                <div>
                                    <CardTitle className="text-base">Keamanan & Environment</CardTitle>
                                    <CardDescription>Status pengembangan dan proteksi</CardDescription>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-5 p-5 sm:p-6">
                            <div className="flex items-center justify-between">
                                <div className="space-y-1">
                                    <Label>Environment</Label>
                                    <p className="text-xs text-[#64748B]">Mode lingkungan eksekusi Laravel</p>
                                </div>
                                <Badge className={settings.app_env === 'production' ? 'bg-[#ECFDF5] text-[#059669]' : 'bg-[#FEF3C7] text-[#D97706]'}>
                                    {settings.app_env.toUpperCase()}
                                </Badge>
                            </div>
                            <div className="flex items-center justify-between">
                                <div className="space-y-1">
                                    <Label>Debug Mode</Label>
                                    <p className="text-xs text-[#64748B]">Menampilkan detail error teknis</p>
                                </div>
                                <Badge className={settings.app_debug ? 'bg-[#FFF1F2] text-[#E11D48]' : 'bg-[#ECFDF5] text-[#059669]'}>
                                    {settings.app_debug ? 'ACTIVE' : 'DISABLED'}
                                </Badge>
                            </div>
                            <div className="space-y-2">
                                <Label>App Secret Key</Label>
                                <Input type="password" value="••••••••••••••••••••••••••••••••" readOnly className="bg-[#F8FAFC]" />
                            </div>
                        </CardContent>
                    </Card>

                    {/* Infrastructure Settings */}
                    <Card className="rounded-2xl border-[#E2E8F0] bg-white shadow-sm lg:col-span-2">
                        <CardHeader className="border-b border-[#E2E8F0] pb-4">
                            <div className="flex items-center gap-2">
                                <Server className="h-5 w-5 text-[#059669]" />
                                <div>
                                    <CardTitle className="text-base">Infrastruktur & Driver</CardTitle>
                                    <CardDescription>Koneksi database, cache, dan antrean</CardDescription>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent className="p-5 sm:p-6">
                            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
                                <div className="rounded-xl border border-[#E2E8F0] p-4">
                                    <div className="mb-2 flex items-center gap-2 text-[#475569]">
                                        <Mail className="h-4 w-4" />
                                        <span className="text-xs font-bold uppercase tracking-wider">Mail Driver</span>
                                    </div>
                                    <p className="font-semibold text-[#0F172A]">{settings.mail_driver}</p>
                                </div>
                                <div className="rounded-xl border border-[#E2E8F0] p-4">
                                    <div className="mb-2 flex items-center gap-2 text-[#475569]">
                                        <Database className="h-4 w-4" />
                                        <span className="text-xs font-bold uppercase tracking-wider">Queue Driver</span>
                                    </div>
                                    <p className="font-semibold text-[#0F172A]">{settings.queue_driver}</p>
                                </div>
                                <div className="rounded-xl border border-[#E2E8F0] p-4">
                                    <div className="mb-2 flex items-center gap-2 text-[#475569]">
                                        <span className="text-xs font-bold uppercase tracking-wider">Cache Driver</span>
                                    </div>
                                    <p className="font-semibold text-[#0F172A]">{settings.cache_driver}</p>
                                </div>
                                <div className="rounded-xl border border-[#E2E8F0] p-4">
                                    <div className="mb-2 flex items-center gap-2 text-[#475569]">
                                        <Clock className="h-4 w-4" />
                                        <span className="text-xs font-bold uppercase tracking-wider">Session Driver</span>
                                    </div>
                                    <p className="font-semibold text-[#0F172A]">{settings.session_driver}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AdminLayout>
    );
}