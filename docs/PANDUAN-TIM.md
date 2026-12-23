# Panduan Tim

Proyek: **BNCC Internal Event Feedback System** — kelompok 3 orang.

---

## Bagian 1 — Cara mengerjakan proyek (untuk semua anggota)

### Gambaran proyek dalam 1 menit

Kita bikin web feedback acara BNCC.

- User daftar dan login.
- User submit feedback, lalu bisa lihat, edit, dan hapus feedback miliknya sendiri.
- Admin bisa lihat dan hapus feedback siapa saja.
- Semua data disimpan di PostgreSQL.
- Frontend pakai React + Tailwind. Backend pakai Express. Keduanya ngobrol lewat JSON.

Satu baris: **React + Tailwind -> Express -> PostgreSQL**.

### Install alat (sekali saja)

| Alat           | Kenapa                     | Cek versi        |
| -------------- | -------------------------- | ---------------- |
| Node.js 18+    | Jalanin backend & frontend | `node -v`        |
| PostgreSQL 14+ | Simpan data                | `psql --version` |
| Git            | Kerja bareng               | `git --version`  |
| VS Code        | Editor                     | —                |

Setelah PostgreSQL terpasang, buat database:

```bash
psql -U postgres -c "CREATE DATABASE app_db;"
```

### Cara menjalankan proyek

**1. Clone repo**

```bash
git clone https://github.com/<org>/rw-rnd-38-kelompok-<angka>.git
cd rw-rnd-38-kelompok-<angka>
```

**2. Backend**

```bash
cd backend
npm install
cp .env.example .env         # Windows: copy .env.example .env
# edit .env: isi DATABASE_URL dan JWT_SECRET
npx prisma migrate dev       # buat tabel di PostgreSQL dari schema.prisma
npx prisma db seed           # isi akun demo + feedback contoh
npm run dev
```

Prisma bikin tabelnya sendiri dari `prisma/schema.prisma`, jadi tidak ada file `.sql` yang dijalankan manual. Perintah berguna lainnya: `npx prisma studio` (lihat isi database di browser), `npx prisma generate` (buat ulang client setelah ubah schema).

Backend jalan di `http://localhost:3000`. **Biarkan terminal ini tetap terbuka.**

**3. Frontend (terminal baru)**

```bash
cd frontend
npm install
cp .env.example .env        # isi VITE_API_URL=http://localhost:3000
npm run dev
```

Buka link yang muncul (biasanya `http://localhost:5173`).

Isi `.env` backend:

```
PORT=3000
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/app_db
JWT_SECRET=ganti-dengan-teks-acak-panjang
```

Akun demo (dari `prisma/seed.js`):

```
admin@bncc.test / admin123   (role ADMIN)
user@bncc.test  / user123    (role USER)
```

### Cara kerja dengan Git

**Aturan:** jangan push langsung ke `main`. Semua lewat branch + Pull Request.

Nama branch: `<tipe>/<nama>-<fitur>`, contoh `feat/budi-login`, `fix/sari-rating`.

Alur harian:

```bash
git checkout main
git pull origin main              # ambil versi terbaru dulu

git checkout -b feat/budi-login   # buat branch sendiri
# ... ngoding ...

git add .
git commit -m "feat: tambah halaman login"
git push origin feat/budi-login
```

Lalu buka Pull Request di GitHub. Minimal 1 teman review sebelum merge.

Pesan commit (Conventional Commits):

| Awalan      | Untuk                         |
| ----------- | ----------------------------- |
| `feat:`     | Fitur baru                    |
| `fix:`      | Perbaiki bug                  |
| `docs:`     | Dokumen / README              |
| `style:`    | Rapikan tampilan/format       |
| `refactor:` | Rapikan kode tanpa ubah fitur |

Kalau terjadi **conflict**:

```bash
git checkout main
git pull origin main
git checkout feat/budi-login
git merge main        # selesaikan konflik di editor, lalu commit
```

Yang **tidak boleh** di-commit: `node_modules/`, `.env`. Keduanya sudah ada di `.gitignore`.

---

## Bagian 2 — Pembagian tugas 3 anggota

| Anggota                         | Role                            | Tanggung jawab utama                                          |
| ------------------------------- | ------------------------------- | ------------------------------------------------------------- |
| **Anggota 1 (Kenji — selesai)** | Backend penuh                   | Auth, database (Prisma), feedback CRUD, pengaturan akses      |
| **Anggota 2**                   | Frontend — halaman user & login | Login, register, form feedback, list/edit/hapus milik sendiri |
| **Anggota 3**                   | Frontend — halaman admin        | List semua feedback, hapus feedback siapa saja                |

Milik bersama: `README.md`, screenshot, dan dokumen di `docs/`.

Backend sudah jadi, jadi Anggota 2 & 3 bisa langsung mulai. Urutan kerja:

```
Anggota 1: SELESAI (semua API siap dipakai)

Anggota 2  ||  Anggota 3   (jalan paralel)
  - login + register         - halaman admin
  - form feedback            - list semua feedback
  - list/edit/hapus milik     - tombol hapus

Lalu: tes bareng  ->  README + screenshot
```

Supaya tidak bentrok, Anggota 2 & 3 pakai bagian bersama ini (buat bersama dulu atau salah satu bikin lalu yang lain pull):
`main.jsx`, `App.jsx` (routing), `api/client.js`, `context/AuthContext.jsx`, `components/ProtectedRoute.jsx`, `components/Navbar.jsx`, `index.css`, config Tailwind.

---

## Bagian 3 — Panduan tiap anggota

### Anggota 1 — Backend penuh (Kenji — sudah selesai)

Semua backend sudah jadi: auth, database (Prisma), feedback CRUD, dan pengaturan akses. Bagian ini jadi catatan apa yang sudah ada, supaya Anggota 2 & 3 tahu API yang bisa dipakai.

File: `server.js`, `config/env.js`, `prisma/schema.prisma`, `prisma/seed.js`, `lib/prisma.js`, `middleware/*`, `controllers/authController.js`, `controllers/feedbackController.js`, `routes/auth.js`, `routes/feedback.js`, `utils/validate.js`.

Yang sudah berjalan:

1. Auth: `POST /api/auth/register` dan `POST /api/auth/login` (login balas JWT berisi `{ id, role }`).
2. Database Prisma: model `User` & `Feedback`, tabel dibuat lewat `npx prisma migrate dev`, data demo lewat `npx prisma db seed`.
3. Feedback CRUD (semua butuh login):
   - `POST /api/feedback` — buat feedback.
   - `GET /api/feedback` — user lihat miliknya, admin lihat semua.
   - `GET /api/feedback/:id` — pemilik/admin saja.
   - `PUT /api/feedback/:id` — pemilik; bisa ubah `status` dan field lain.
   - `DELETE /api/feedback/:id` — pemilik atau admin.
4. Pengaturan akses: cek pemilik di controller; non-pemilik & non-admin dapat **404**.

Akun demo: `admin@bncc.test / admin123` (ADMIN), `user@bncc.test / user123` (USER).

**Anggota 2 & 3 tinggal panggil API di atas.** Kontrak lengkap ada di `docs/ARSITEKTUR.md`.

### Anggota 2 — Frontend: Halaman Pengguna Biasa & Login

Tujuan: user bisa login/daftar, submit feedback, lalu lihat/edit/hapus feedback miliknya.

File yang kamu pegang: `pages/LoginPage.jsx`, `pages/MyFeedbackPage.jsx`, `components/FeedbackForm.jsx`, `components/FeedbackCard.jsx`.
Bagian bersama (`api/client.js`, `context/AuthContext.jsx`, `ProtectedRoute.jsx`, `Navbar.jsx`, routing, Tailwind) dibuat bareng Anggota 3 — lihat Bagian 2.

Langkah:

1. Scaffold (kalau belum): `npm create vite@latest frontend -- --template react`, lalu pasang Tailwind:
   ```bash
   npm install -D tailwindcss postcss autoprefixer
   npx tailwindcss init -p
   ```
   Isi `content` di `tailwind.config.js` dengan `./index.html` dan `./src/**/*.{js,jsx}`, dan taruh 3 baris `@tailwind` di `src/index.css`. Install router: `npm install react-router-dom`.
2. `LoginPage.jsx`: form login + register. Kalau berhasil, simpan token lewat `AuthContext.login()`, lalu arahkan ke halaman feedback user.
3. `FeedbackForm.jsx`: input `name`, `eventName`, `rating` (1–5), `comment`. Dipakai untuk create dan edit.
4. `MyFeedbackPage.jsx`:
   - `GET /api/feedback` → tampilkan daftar feedback milik user (pakai `FeedbackCard`).
   - Submit form → `POST /api/feedback`.
   - Edit → `PUT /api/feedback/:id`.
   - Hapus → `DELETE /api/feedback/:id`.
5. Halaman ini dibungkus `ProtectedRoute` (wajib login).
6. Styling pakai class Tailwind, rapi dan konsisten.
7. Di akhir: ambil **screenshot** halaman Form untuk README.

Selesai kalau: login dengan `user@bncc.test` berhasil, bisa submit, dan hanya lihat feedback sendiri.

### Anggota 3 — Frontend: Halaman Admin

Tujuan: admin bisa lihat semua feedback dan hapus feedback siapa saja.

File yang kamu pegang: `pages/AdminPage.jsx` (dan boleh pakai ulang `components/FeedbackCard.jsx` buatan Anggota 2).
Bagian bersama sama seperti Anggota 2 — lihat Bagian 2.

Langkah:

1. Pastikan bagian bersama sudah ada (routing, `api/client.js`, `AuthContext`, `ProtectedRoute`, Tailwind). Kalau belum, buat bareng Anggota 2.
2. `AdminPage.jsx`:
   - `GET /api/feedback` sebagai admin → dapat **semua** feedback dari semua user.
   - Tampilkan dalam tabel/daftar: nama, event, rating, status, pemilik.
   - Tombol **Hapus** tiap baris → `DELETE /api/feedback/:id`.
   - Opsional: filter berdasar `status` (open/resolved) atau pencarian sederhana.
3. Bungkus halaman dengan `ProtectedRoute` yang cek `user.role === 'ADMIN'`. Kalau bukan admin → arahkan keluar.
4. Styling pakai class Tailwind, rapi dan konsisten.
5. Di akhir: ambil **screenshot** halaman Admin untuk README.

Selesai kalau: login dengan `admin@bncc.test` berhasil, lihat feedback semua user, dan bisa hapus salah satunya.

---

## Checklist pengumpulan (dari docx)

- [ ] Repo GitHub **Public**, nama `rw-rnd-38-kelompok-<angka>`
- [ ] README: nama anggota & pembagian tugas
- [ ] README: instruksi run lokal (`npm i`, `npm run dev`)
- [ ] README: arsitektur mini (React -> Express -> PostgreSQL)
- [ ] README: screenshot 2 halaman (Form & Admin)
- [ ] Kumpulkan link lewat `bncc.in/PengumpulanRoWeekRnD38` (perwakilan kelompok)
- [ ] **Deadline: Rabu, 23 Desember 2026, 23.59 WIB**
