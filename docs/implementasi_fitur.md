# Dokumentasi Implementasi Fitur FoodFluence

Acuan: `PRD_FoodFluencer_Pengembangan_Fitur.txt` v1.0 (FR-06 s.d. FR-10).
Status: diimplementasikan bertahap di atas project Laravel 13 + Inertia v3 + React 19 yang sudah ada.

## 1. Ringkasan per fitur

| FR    | Fitur                           | Endpoint utama                                                                                                                                                     | Status                                         |
| :---- | :------------------------------ | :----------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------- |
| FR-06 | Creator Marketplace & pengajuan | `GET /creator/marketplace`, `POST /creator/marketplace/{campaign}/apply`, `GET /creator/applications`, `POST /creator/applications/{bid}/withdraw`                 | Selesai                                        |
| FR-06 | Persetujuan UMKM                | `GET /merchant/campaigns/bids`, `POST /merchant/applications/{bid}/accept`, `.../reject`                                                                           | Selesai                                        |
| FR-07 | Dashboard & Analytics           | `GET /creator/dashboard`, `GET/POST /creator/analytics`, `GET /merchant/analytics`, `POST /merchant/analytics/{report}/verify`                                     | Selesai                                        |
| FR-08 | Coupon System                   | `GET /coupons`, `GET /c/{slug}`, `POST /c/{slug}/claim`, `GET /coupon/{token}`, `GET /coupon/{token}/qr.svg`                                                       | Selesai                                        |
| FR-09 | Cashier Module                  | `GET /cashier/login`, `POST /cashier/login`, `GET /cashier/scanner`, `POST /cashier/coupons/validate`, `.../validate-manual`, `.../redeem`, `GET /cashier/history` | Selesai                                        |
| FR-10 | Withdrawal System               | `GET /creator/withdrawals`, `POST /creator/payouts`, `POST /webhooks/xendit/payout`                                                                                | Selesai (mode dry-run tanpa kredensial Xendit) |

## 2. Keputusan desain dan penyimpangan yang disengaja

1. **Prefix route UMKM** memakai `/merchant` (konvensi project) alih-alih `/umkm` pada PRD.
2. **`bids` dipakai ulang** sebagai `campaign_applications` (PRD §6: hindari tabel duplikat).
   Status `withdrawn` disimpan lewat kolom `withdrawn_at` agar enum lama tidak perlu diubah;
   model mengekspos `display_status` = `withdrawn` bila kolom tersebut terisi.
3. **`campaigns.creator_id`** tetap dipakai sebagai kreator yang diterima (satu per kampanye pada MVP),
   sementara banyak pelamar dicatat di `bids`. `max_creators` default 1.
4. **Token kupon**: `coupons.token_hash` menyimpan SHA-256 token QR. Kolom `token` lama dibuat nullable
   dan tidak dipakai lagi. Kode manual (`FFC-XXXXXX`) **tidak disimpan**; nilainya diturunkan dari
   token via HMAC + `APP_KEY` (`CouponService::displayCode`), hash-nya disimpan di `public_code_hash`.
   Konsekuensi: memperbarui `APP_KEY` membatalkan kode manual kupon lama.
5. **Autentikasi kasir** memakai sesi terpisah (kode gerai + PIN 6 digit), bukan akun `users`,
   karena tabel `cashiers` memang tidak punya `user_id`. PIN disimpan sebagai hash (cast `hashed`).
6. **Saldo kreator**: `wallet_ledgers` adalah sumber kebenaran; `creators.wallet_balance` hanya
   materialisasi yang diperbarui dalam transaksi yang sama.
7. **Xendit Payout**: klien memakai `POST /v2/payouts` + header `idempotency-key` (channel_code bank/e-wallet).
   Bila `XENDIT_SECRET_KEY` kosong, pengajuan tetap dicatat sebagai `pending` — sistem tidak
   pernah menandai pencairan sukses tanpa callback.
8. **Grafik** pada dashboard/analytics memakai SVG/CSS sederhana (tanpa menambah library chart).

## 3. Skema database baru

- `campaigns`: `description`, `deliverable_note`, `max_creators`, `application_deadline`,
  `content_deadline`, `starts_at`, `ends_at`.
- `bids`: `proposal`, `portfolio_url`, `estimated_delivery`, `reviewed_at`, `reviewed_by`,
  `withdrawn_at`, index (`campaign_id`, `creator_id`).
- `coupons`: `token_hash` (unique), `public_code_hash` (unique), `claimed_fingerprint`, `token` nullable.
- `coupon_redemptions`: `campaign_id`, `discount_amount`, `commission_amount`,
  unique (`campaign_id`, `receipt_number`).
- `coupon_redemption_attempts` (audit validasi), `wallet_ledgers`,
  `creator_content_analytics`, `withdrawal_requests`.

Semua perubahan bersifat aditif (tidak ada drop tabel/kolom berisi data lama).

## 4. Kontrol keamanan & integritas

- RBAC: middleware `role:merchant|creator` untuk semua route privat; `EnsureCashier` untuk modul kasir.
- Kupon: token 256-bit acak kriptografis, disimpan hashed, rate limit klaim `10/menit`,
  satu kupon aktif per fingerprint per kampanye, expiry 120 menit (config).
- Redemption: `DB::transaction` + `lockForUpdate()` pada kupon & kampanye, unique struk per kampanye,
  status kupon harus `claimed` (mencegah double redemption), audit attempt.
- Withdrawal: kunci saldo + validasi saldo di dalam transaksi, `reference_no` unik,
  callback diverifikasi lewat header `x-callback-token`, idempotent (status final tidak diproses ulang),
  reversal memakai entri ledger pembalik (bukan hapus histori).
- Kredensial Xendit hanya dibaca dari `config('services.xendit.*')` (env backend).

## 5. Konfigurasi `.env`

```
COUPON_QR_TTL_MINUTES=120
WITHDRAWAL_MIN_AMOUNT=50000
WITHDRAWAL_MAX_AMOUNT=5000000
XENDIT_SECRET_KEY=
XENDIT_CALLBACK_TOKEN=
XENDIT_BASE_URL=https://api.xendit.co
XENDIT_INVOICE_DURATION=86400
```

## 6. Menjalankan

```bash
php artisan migrate
php artisan db:seed
npm run dev            # atau: npm run build
php artisan serve
```

Akun demo (password `password123`):

| Peran   | Login                                             |
| :------ | :------------------------------------------------ |
| UMKM    | `merchant@example.com` (Kopi Kenangan - Sudirman) |
| Kreator | `foodiejkt@example.com`                           |
| Kasir   | kode gerai `KK-SDR-01`, PIN `123456`              |

Alur demo: kreator ajukan bid → UMKM terima (kampanye jadi `bid_accepted`) → pelanggan buka
`/c/{slug}` dan klaim kupon → kasir login dan scan/input kode → komisi masuk ke wallet kreator →
kreator ajukan pencairan di `/creator/withdrawals`.

## 7. Pengujian

`php artisan test` → 77 test lulus (349 assertion). Mencakup RBAC, duplikasi pengajuan, kapasitas
kampanye, hash token kupon, expiry, klaim ganda, validasi kasir lintas gerai, double redemption,
struk duplikat, minimum transaksi, kredit ledger, reserve/reversal saldo, dan idempotensi callback.

## 8. Belum dikerjakan / di luar scope pengembangan ini

- Halaman `creator/campaigns` dan `merchant/campaigns` masih tampilan statis (tidak termasuk 5 FR).
- Kalkulator ROI di `/merchant/ai-calculator` masih menghitung di klien; endpoint
  `POST /merchant/ai/recommend` sudah tersedia dan dapat disambungkan.
- Snap/escrow funding (PRD utama) belum ada; saldo kreator pada demo berasal dari komisi redemption.
- Integrasi API TikTok/Instagram (PRD menyebut pengembangan lanjutan).
- Upload foto menu belum ada pipeline storage.
