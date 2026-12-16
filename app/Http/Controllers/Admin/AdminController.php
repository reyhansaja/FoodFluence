<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Campaign;
use App\Models\CouponRedemption;
use App\Models\PaymentTransaction;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class AdminController extends Controller
{
    // Dashboard
    public function index(Request $request): Response
    {
        $status = $request->input('status', 'all');
        $search = trim((string) $request->input('search', ''));

        $query = User::whereIn('role', ['merchant', 'creator'])->with(['merchant', 'creator']);

        if ($search !== '') {
            $query->where(function ($query) use ($search) {
                $query->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%");
            });
        }

        if ($status === 'pending') {
            $query->where('approval_status', 'pending');
        } elseif ($status === 'approved') {
            $query->where('approval_status', 'approved');
        } elseif ($status === 'rejected') {
            $query->where('approval_status', 'rejected');
        }

        $users = $query->latest()->paginate(10)->withQueryString();

        return Inertia::render('admin/dashboard', [
            'users' => $users,
            'filters' => [
                'status' => $status,
                'search' => $search,
            ],
            'counts' => [
                'pending' => User::whereIn('role', ['merchant', 'creator'])->where('approval_status', 'pending')->count(),
                'approved' => User::whereIn('role', ['merchant', 'creator'])->where('approval_status', 'approved')->count(),
                'rejected' => User::whereIn('role', ['merchant', 'creator'])->where('approval_status', 'rejected')->count(),
                'total' => User::whereIn('role', ['merchant', 'creator'])->count(),
            ],
        ]);
    }

    // Users Management
    public function users(Request $request): Response
    {
        $search = $request->input('search');
        $role = $request->input('role', 'all');
        $status = $request->input('status', 'all');

        $query = User::with(['merchant', 'creator']);

        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%");
            });
        }

        if ($role !== 'all') {
            $query->where('role', $role);
        }

        if ($status !== 'all') {
            $query->where('approval_status', $status);
        }

        $users = $query->latest()->paginate(15)->withQueryString();

        return Inertia::render('admin/users', [
            'users' => $users,
            'filters' => ['search' => $search, 'role' => $role, 'status' => $status],
            'counts' => [
                'total' => User::count(),
                'merchants' => User::where('role', 'merchant')->count(),
                'creators' => User::where('role', 'creator')->count(),
                'admins' => User::where('role', 'admin')->count(),
                'pending' => User::where('approval_status', 'pending')->count(),
            ],
        ]);
    }

    // Approvals (dedicated page)
    public function approvals(Request $request): Response
    {
        $status = $request->input('status', 'pending');

        $query = User::whereIn('role', ['merchant', 'creator'])->with(['merchant', 'creator']);

        if ($status !== 'all') {
            $query->where('approval_status', $status);
        }

        $users = $query->latest()->paginate(15)->withQueryString();

        return Inertia::render('admin/approvals', [
            'users' => $users,
            'filters' => ['status' => $status],
            'counts' => [
                'pending' => User::whereIn('role', ['merchant', 'creator'])->where('approval_status', 'pending')->count(),
                'approved' => User::whereIn('role', ['merchant', 'creator'])->where('approval_status', 'approved')->count(),
                'rejected' => User::whereIn('role', ['merchant', 'creator'])->where('approval_status', 'rejected')->count(),
                'total' => User::whereIn('role', ['merchant', 'creator'])->count(),
            ],
        ]);
    }

    // Reports & Audit
    public function reports(Request $request): Response
    {
        $period = $request->input('period', '30');

        $totalUsers = User::count();
        $totalMerchants = User::where('role', 'merchant')->count();
        $totalCreators = User::where('role', 'creator')->count();
        $totalCampaigns = Campaign::count();
        $activeCampaigns = Campaign::where('status', 'active')->count();
        $totalCoupons = CouponRedemption::count();
        $totalRevenue = PaymentTransaction::where('status', 'paid')->sum('amount');
        $totalCommissions = PaymentTransaction::where('type', 'commission')->where('status', 'completed')->sum('amount');

        $dailyStats = [];
        for ($i = $period - 1; $i >= 0; $i--) {
            $date = now()->subDays($i);
            $dailyStats[] = [
                'date' => $date->format('Y-m-d'),
                'new_users' => User::whereDate('created_at', $date)->count(),
                'new_campaigns' => Campaign::whereDate('created_at', $date)->count(),
                'redemptions' => CouponRedemption::whereDate('created_at', $date)->count(),
                'revenue' => PaymentTransaction::where('status', 'paid')->whereDate('paid_at', $date)->sum('amount'),
            ];
        }

        return Inertia::render('admin/reports', [
            'stats' => [
                'total_users' => $totalUsers,
                'total_merchants' => $totalMerchants,
                'total_creators' => $totalCreators,
                'total_campaigns' => $totalCampaigns,
                'active_campaigns' => $activeCampaigns,
                'total_coupons' => $totalCoupons,
                'total_revenue' => $totalRevenue,
                'total_commissions' => $totalCommissions,
            ],
            'daily_stats' => $dailyStats,
            'filters' => ['period' => $period],
        ]);
    }

    // Settings
    public function settings(Request $request): Response
    {
        return Inertia::render('admin/settings', [
            'settings' => [
                'app_name' => config('app.name'),
                'app_env' => config('app.env'),
                'app_debug' => config('app.debug'),
                'app_url' => config('app.url'),
                'default_locale' => config('app.locale'),
                'timezone' => config('app.timezone'),
                'mail_driver' => config('mail.default'),
                'queue_driver' => config('queue.default'),
                'cache_driver' => config('cache.default'),
                'session_driver' => config('session.driver'),
            ],
        ]);
    }

    // Approve/Reject actions
    public function approve(User $user): RedirectResponse
    {
        $user->update([
            'approval_status' => 'approved',
            'approved_at' => now(),
        ]);

        Inertia::flash('toast', ['type' => 'success', 'message' => "Akun {$user->name} berhasil disetujui."]);

        return back();
    }

    public function reject(User $user): RedirectResponse
    {
        $user->update([
            'approval_status' => 'rejected',
            'approved_at' => null,
        ]);

        Inertia::flash('toast', ['type' => 'success', 'message' => "Akun {$user->name} ditolak."]);

        return back();
    }

    // User Detail
    public function show(Request $request, User $user): Response
    {
        $user->load([
            'merchant:id,user_id,owner_name,email,phone,brand_name,category,area,description,logo_path,photos,province,city,district,village,address,postal_code',
            'creator:id,user_id,username_social,base_dp_rate,portofolio_url,photos,province,city,district,village,address,postal_code',
        ]);

        $merchant = $user->merchant;
        $creator = $user->creator;
        $profilePhotoUrls = static fn (?array $photos): array => array_values(array_map(
            static fn (string $path): string => Storage::disk('public')->url($path),
            array_filter($photos ?? [], static fn (mixed $path): bool => is_string($path) && $path !== ''),
        ));
        $source = $request->query('source');
        $source = in_array($source, ['dashboard', 'approvals'], true) ? $source : 'users';

        return Inertia::render('admin/users/show', [
            'backUrl' => match ($source) {
                'dashboard' => route('admin.dashboard', absolute: false),
                'approvals' => route('admin.approvals', absolute: false),
                default => route('admin.users', absolute: false),
            },
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'phone' => $user->phone,
                'role' => $user->role,
                'approval_status' => $user->approval_status,
                'email_verified_at' => $user->email_verified_at,
                'approved_at' => $user->approved_at,
                'created_at' => $user->created_at,
                'merchant' => $merchant ? [
                    'owner_name' => $merchant->owner_name,
                    'email' => $merchant->email,
                    'phone' => $merchant->phone,
                    'brand_name' => $merchant->brand_name,
                    'category' => $merchant->category,
                    'area' => $merchant->area,
                    'description' => $merchant->description,
                    'province' => $merchant->province,
                    'city' => $merchant->city,
                    'district' => $merchant->district,
                    'village' => $merchant->village,
                    'address' => $merchant->address,
                    'postal_code' => $merchant->postal_code,
                    'photos' => $profilePhotoUrls($merchant->photos),
                ] : null,
                'creator' => $creator ? [
                    'username_social' => $creator->username_social,
                    'base_dp_rate' => $creator->base_dp_rate,
                    'portofolio_url' => $creator->portofolio_url,
                    'province' => $creator->province,
                    'city' => $creator->city,
                    'district' => $creator->district,
                    'village' => $creator->village,
                    'address' => $creator->address,
                    'postal_code' => $creator->postal_code,
                    'photos' => $profilePhotoUrls($creator->photos),
                ] : null,
            ],
        ]);
    }
}
