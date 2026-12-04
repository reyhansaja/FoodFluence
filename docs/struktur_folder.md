# Struktur Folder Proyek FoodFluence

Dokumen ini memetakan struktur direktori dan organisasi kode sumber aplikasi **FoodFluence** (Laravel 12 + Inertia React + TypeScript + Tailwind CSS v4).

---

## 1. Ikhtisar Arsitektur Direktori

```text
foodfluence/
├── app/                                 # Logika backend PHP & Domain Models
│   ├── Actions/Fortify/                 # Aksi registrasi & manajemen akun (Laravel Fortify)
│   ├── Concerns/                        # Trait & reusable validation rules
│   ├── Http/                            # Controller & Middleware Inertia/Appearance
│   ├── Models/                          # 9 Eloquent Models (UMKM, Kreator, Kampanye, dll.)
│   └── Providers/                       # Service providers Laravel
├── bootstrap/                           # Bootstrap aplikasi & konfigurasi framework
├── config/                              # File konfigurasi Laravel (auth, session, fortify, dll.)
├── database/                            # Migrasi skema database, seeders & factories
│   ├── factories/                       # Factory data dummy untuk testing
│   ├── migrations/                      # Migrasi tabel sistem & 8 tabel domain F&B
│   └── seeders/                         # Seeder database awal
├── docs/                                # Dokumentasi resmi proyek & PRD
│   ├── design_system_ui_ux_...md        # Spesifikasi UI/UX & Design Tokens (Google Stitch)
│   ├── prd_foodfluencer.md              # Product Requirements Document (PRD) v2.0
│   └── struktur_folder.md               # Peta struktur folder aplikasi ini
├── public/                              # Entry point web server & aset statis publik
├── resources/                           # Aset Frontend (React, Inertia, Tailwind CSS)
│   ├── css/                             # Konfigurasi Tailwind CSS v4 (@theme & tokens)
│   ├── js/                              # Kode sumber TypeScript/React
│   │   ├── actions/                     # Generated route actions (Laravel Wayfinder)
│   │   ├── components/                  # Komponen UI (shadcn/ui, sidebar, icon, dialog)
│   │   ├── hooks/                       # React custom hooks (appearance, clipboard, dll.)
│   │   ├── layouts/                     # Master layout (Merchant, Creator, App, Auth)
│   │   ├── lib/                         # Utilitas helper (cn / classnames merge)
│   │   ├── pages/                       # Halaman aplikasi berbasis Inertia.js
│   │   │   ├── auth/                    # Halaman autentikasi & reset password
│   │   │   ├── cashier/                 # Terminal scan QR & login kasir fisik kedai
│   │   │   ├── coupon/                  # Halaman klaim tiket QR dinamis pelanggan
│   │   │   ├── creator/                 # Dasbor, bursa, kampanye, dompet kreator
│   │   │   ├── merchant/                # Dasbor, kalkulator AI, seleksi bid, escrow
│   │   │   └── settings/                # Pengaturan profil, keamanan, preferensi
│   │   ├── routes/                      # Typed route helper (Laravel Wayfinder)
│   │   └── types/                       # Definisi antarmuka TypeScript (.d.ts)
│   └── views/                           # Root Blade template (app.blade.php)
├── routes/                              # Definisi rute aplikasi (web, settings, console)
├── tests/                               # Test suite berbasis Pest PHP
│   ├── Feature/                         # Feature test autentikasi & dasbor
│   └── Unit/                            # Unit test logika spesifik
├── UI/                                  # Referensi tangkapan layar desain mockup UI
├── AGENTS.md                            # Panduan & aturan instruksi AI coding agent
├── composer.json                        # Dependensi backend PHP
├── package.json                         # Dependensi frontend Node.js / React
├── tsconfig.json                        # Konfigurasi TypeScript
└── vite.config.ts                       # Konfigurasi Vite & Wayfinder bundler
```

---

## 2. Rincian Direktori Penting

### 2.0. Database

Aplikasi memakai **MySQL 8.0** (`DB_CONNECTION=mysql`, database `foodfluence`). Test suite default memakai SQLite `:memory:` agar cepat dan aman di CI; untuk memvalidasi query terhadap MySQL (mis. `ONLY_FULL_GROUP_BY`), jalankan:

```bash
DB_CONNECTION=mysql DB_DATABASE=foodfluence_test php artisan test
```

### 2.1. Backend (`app/`)

- **`app/Models/`**: Berisi seluruh representasi data entitas utama F&B Marketing:
    - `Merchant.php` : Profil kedai UMKM F&B (pemilik, brand, kategori, deskripsi, alamat lengkap, koordinat).
    - `MerchantBankAccount.php` : Rekening bank merchant untuk refund/disbursement (nomor selalu tersamar di response).
    - `MerchantActivityLog.php` : Audit log aktivitas merchant untuk feed dashboard.
    - `Creator.php` : Profil influencer lokal (handle media sosial, estimasi base DP, rate card).
    - `Campaign.php` : Data kampanye promosi kuliner, anggaran escrow, jadwal konten, status siklus dana.
    - `Bid.php` : Penawaran/pengajuan kolaborasi kreator (`pending`/`accepted`/`rejected`).
    - `CampaignPerformanceDaily.php` : Agregasi harian klaim, redeem, penjualan, dan komisi per kampanye.
    - `Coupon.php` : Kupon promosi dinamis sekali pakai, token alfanumerik, dan batas waktu aktif.
    - `CouponRedemption.php` : Catatan transaksi pemindaian kupon di kasir toko (nomor struk, total belanja).
    - `EscrowTransaction.php` : Buku besar (wallet ledger) mutasi dana escrow, pencairan DP, komisi, dan refund.
    - `MidtransTransaction.php` : Transaksi Midtrans Snap (deposit) dan Iris (refund) beserta status & payload.
    - `Cashier.php` : Kredensial terminal kasir fisik (Kode Gerai & PIN 6-digit).
    - `User.php` : Model akun pengguna utama terintegrasi Laravel Fortify (Multi-role).

- **`app/Services/`**: Logika domain modul Merchant:
    - `CampaignService.php` : Kalkulasi `Total Escrow = DP + (Q × K) + F`, BEP, proyeksi profit, ROI; create/update/cancel kampanye.
    - `EscrowService.php` : Saldo escrow, pencatatan ledger, apply deposit idempotent, pembuatan & update status refund.
    - `DashboardService.php` : Agregasi statistik, series penjualan, performa kampanye, dan aktivitas terbaru.
    - `MidtransService.php` : Snap create transaction, verifikasi `signature_key` SHA512, disbursement Iris.

- **`app/Http/Controllers/Merchant/`**: Controller per fitur PRD (Dashboard, Campaign, Application, Finance, Settings) + `app/Http/Controllers/Webhooks/MidtransController.php` untuk notifikasi Snap & callback Iris.
- **`app/Http/Requests/Merchant/`**: Validasi `CampaignRequest`, `ProfileRequest`, `AddressRequest`, `BankAccountRequest`, `RefundRequest`.
- **`app/Http/Middleware/EnsureMerchant.php`**: Middleware alias `merchant` — menolak user tanpa profil merchant (403).

---

### 2.2. Database & Migrasi (`database/`)

- **`database/migrations/`**:
    - `2026_11_26_152249_create_merchants_table.php` : Tabel profil gerai UMKM.
    - `2026_11_26_152250_create_creators_table.php` : Tabel kreator/influencer.
    - `2026_11_26_152251_create_campaigns_table.php` : Tabel kampanye promosi F&B.
    - `2026_11_26_152255_create_bids_table.php` : Tabel lamaran/bidding kreator.
    - `2026_11_26_152256_create_coupons_table.php` : Tabel tiket QR kupon pelanggan.
    - `2026_11_26_152257_create_escrow_transactions_table.php` : Tabel buku besar escrow.
    - `2026_11_26_152301_create_cashiers_table.php` : Tabel autentikasi kasir gerai.
    - `2026_11_26_152302_create_coupon_redemptions_table.php` : Tabel validasi nota kasir.
    - `2026_12_04_000001_add_business_profile_fields_to_merchants_table.php` : Profil bisnis + alamat + koordinat merchant.
    - `2026_12_04_000002_add_detail_fields_to_campaigns_table.php` : Deskripsi, kategori, foto, jadwal, jumlah konten, total anggaran, `cancelled_at`.
    - `2026_12_04_000003_add_review_fields_to_bids_table.php` : `reviewed_at` + unique (`campaign_id`, `creator_id`).
    - `2026_12_04_000004_create_campaign_performance_daily_table.php` : Agregasi performa harian.
    - `2026_12_04_000005_create_merchant_activity_logs_table.php` : Audit log aktivitas merchant.
    - `2026_12_04_000006_create_merchant_bank_accounts_table.php` : Rekening bank merchant.
    - `2026_12_04_000007_create_midtrans_transactions_table.php` : Transaksi Snap/Iris (order_id unik).

---

### 2.3. Frontend (`resources/js/pages/`)

Setiap halaman di bawah ini terhubung ke rute Inertia pada [routes/web.php](file:///media/febrian/Local%20Disk/Techcomfest/foodfluence/routes/web.php):

#### A. Gerai UMKM Kuliner (`pages/merchant/`)

- **`dashboard.tsx`** (`/merchant/dashboard`): 8 KPI (penjualan, kampanye, kupon redeemed, pengeluaran, profit, ROI, saldo escrow, pending payment), filter tanggal/kampanye/status, grafik sales harian, coupon analytics, tabel performa+ROI, dan feed aktivitas.
- **`campaigns.tsx`** (`/merchant/campaigns`): Daftar kampanye dengan tab status, pencarian, progres kupon, salin tautan kupon, aksi detail/edit/bayar/batalkan.
- **`campaigns/create.tsx`** & **`campaigns/edit.tsx`**: Form 5 tahap (informasi, harga & diskon, anggaran, jadwal, review) memakai komponen `components/merchant/campaign-form.tsx`; kalkulasi escrow/BEP/ROI live.
- **`campaigns/show.tsx`** (`/merchant/campaigns/{id}`): Rincian finansial, pengajuan influencer, performa harian, dokumen MOU, transaksi Midtrans, dan wallet ledger.
- **`bids.tsx`** (`/merchant/applications`): Daftar pengajuan influencer + approve/reject dan filter status/kampanye.
- **`applications/show.tsx`** (`/merchant/applications/{id}`): Detail profil & penawaran influencer, riwayat pengajuan, aksi keputusan.
- **`finance.tsx`** (`/merchant/finance`): Ringkasan deposit/escrow/used/refund/pending, filter riwayat transaksi, wallet ledger, form pengajuan refund, dan daftar rekening.
- **`settings.tsx`** (`/merchant/settings`): Profil bisnis, alamat (provinsi/kota/kecamatan/kodepos/koordinat), CRUD rekening bank dengan konfirmasi password, serta Kode Gerai + PIN kasir.
- **`escrow-checkout.tsx`** (`/merchant/campaigns/{id}/checkout`): MOU digital + checkout deposit Midtrans Snap (`snap.js`) dan polling status pembayaran.
- **`ai-calculator.tsx`** (`/merchant/ai-calculator`): Simulasi kelayakan margin F&B (HPP, diskon, BEP kupon, pencocokan kreator).

#### B. Content Creator (`pages/creator/`)

- **`dashboard.tsx`** (`/creator/dashboard`): Dompet saldo kreator (Saldo Dapat Ditarik vs Pending Escrow), tautan kupon unik, dan grafik konversi.
- **`marketplace.tsx`** (`/creator/marketplace`): Bursa lowongan F&B berdasarkan radius lokasi dan _Slide-Over Bid Drawer_ dengan _AI Pitch Advisor_.
- **`campaigns.tsx`** (`/creator/campaigns`): Kampanye aktif kreator, formulir pengiriman tautan video tayang untuk pencairan Base DP.
- **`withdrawals.tsx`** (`/creator/withdrawals`): Formulir penarikan saldo instan (_Instant Disbursement_) ke bank/e-wallet dan riwayat transfer.
- **`analytics.tsx`** (`/creator/analytics`): Analitik performa video, klik kupon, hingga grafik jam sibuk kasir toko (_walk-in peak hours_).

#### C. Staf Kasir & Terminal Toko (`pages/cashier/`)

- **`login.tsx`** (`/cashier/login`): Halaman otorisasi staf kasir via Kode Gerai & PIN 6-digit keypad.
- **`scanner.tsx`** (`/cashier/scanner`): Pemindai kamera browser berbingkai kontras tinggi, input nomor struk nota fisik, dan validasi syarat minimal belanja.

#### D. Pelanggan Akhir (`pages/coupon/`)

- **`claim.tsx`** (`/c/{slug?}`): Antarmuka _mobile-first_ tiket diskon dinamis dengan _live countdown timer_ (01:59:45) dan kode alfanumerik cadangan.

#### E. Publik & Autentikasi (`pages/auth/` & `welcome.tsx`)

- **`welcome.tsx`** (`/`): Landing page publik dengan kalkulator mockup AI, alur 4 langkah kerja, dan statistik dampak ekonomi SDG 8.
- **`auth/login.tsx`** (`/login`): Formulir masuk multi-peran dengan pintasan langsung ke terminal kasir.
- **`auth/register.tsx`** (`/register`): Registrasi adaptif dengan selektor peran interaktif (_Pemilik UMKM F&B_ vs _Influencer Lokal_).

---

### 2.4. Layouts & Navigasi (`resources/js/layouts/` & `resources/js/components/`)

- **`dashboard-sidebar.tsx`** (`resources/js/components/dashboard-sidebar.tsx`): Komponen master sidebar universal responsif (mobile topbar burger, drawer slide-over dengan backdrop, dan desktop sidebar).
- **`merchant-layout.tsx`**: Wrapper layout hijau zamrud (`#059669`) untuk gerai UMKM F&B berbasis `DashboardSidebar`.
- **`creator-layout.tsx`**: Wrapper layout oranye terakota (`#EA580C`) untuk content creator kuliner berbasis `DashboardSidebar`.
- **`auth-layout.tsx`**: Tata letak layar split-screen 50/50 untuk login dan registrasi.
- **`app-layout.tsx`**: Layout default fallback bawaan starter kit.

---

### 2.5. Dokumentasi (`docs/`)

- **`prd_foodfluencer.md`**: Dokumen persyaratan produk (PRD) v2.0 yang mencakup latar belakang, urgensi SDG 8, 5 fitur utama MVP, alur pengguna, dan aturan bisnis anti-boncos.
- **`design_system_ui_ux_specification_google_stitch_ready_foodfluence.md`**: Spesifikasi token warna, tipografi, ukuran, dan blueprint setiap layar aplikasi.
- **`struktur_folder.md`**: Peta struktur folder komprehensif ini.
