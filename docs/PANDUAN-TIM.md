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

| Alat | Kenapa | Cek versi |
|------|--------|-----------|
| Node.js 18+ | Jalanin backend & frontend | `node -v` |
| PostgreSQL 14+ | Simpan data | `psql --version` |
| Git | Kerja bareng | `git --version` |
| VS Code | Editor | — |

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

| Awalan | Untuk |
|--------|------|
| `feat:` | Fitur baru |
| `fix:` | Perbaiki bug |
| `docs:` | Dokumen / README |
| `style:` | Rapikan tampilan/format |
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

| Anggota | Role | Tanggung jawab utama |
|---------|------|----------------------|
| **Anggota 1** | Backend — Auth & Database | Setup Express, PostgreSQL, register/login, JWT, middleware |
| **Anggota 2** | Backend — Feedback & aturan akses | CRUD feedback, cek pemilik, akses admin |
| **Anggota 3** | Frontend — React + Tailwind | Semua halaman, form, sambungkan ke API |

Milik bersama: `README.md`, screenshot, dan dokumen di `docs/`.

Urutan kerja supaya tidak saling tunggu:

```
Hari 1: Anggota 1 setup server + DB + auth  ->  Anggota 2 & 3 bisa mulai
Hari 2: Anggota 2 CRUD feedback   ||  Anggota 3 halaman login + form (pakai data dummy dulu)
Hari 3: Anggota 3 sambungkan frontend ke API asli  ->  tes bareng  ->  README + screenshot
```

---

## Bagian 3 — Panduan tiap anggota

### Anggota 1 — Backend: Auth & Database

Tujuan: orang bisa daftar, login, dan tiap request tahu siapa yang login.

File yang kamu pegang: `server.js`, `config/env.js`, `prisma/schema.prisma`, `prisma/seed.js`, `lib/prisma.js`, `middleware/auth.js`, `middleware/requireRole.js`, `middleware/errorHandler.js`, `controllers/authController.js`, `routes/auth.js`.

Langkah:

1. `npm init -y`, lalu install: `express bcrypt jsonwebtoken dotenv cors` dan Prisma: `npm install @prisma/client` + `npm install -D prisma`. Jalankan `npx prisma init` sekali (bikin kerangka `prisma/` + `.env`).
2. `prisma/schema.prisma`: set `datasource db { provider = "postgresql"; url = env("DATABASE_URL") }`, lalu tulis model `User` dan `Feedback` plus `enum Role` & `enum Status` (lihat ARSITEKTUR.md). Jalankan `npx prisma migrate dev --name init` untuk bikin tabel.
3. `prisma/seed.js`: pakai `PrismaClient` untuk buat 1 admin + 1 user (password di-hash bcrypt) + beberapa feedback contoh. Daftarkan di `package.json`: `"prisma": { "seed": "node prisma/seed.js" }`.
4. `lib/prisma.js`: buat dan ekspor satu instance `new PrismaClient()` (jangan bikin banyak instance).
5. `authController.js`:
   - `register`: validasi email+password, hash dengan bcrypt, simpan, balas sukses.
   - `login`: cari user, bandingkan password, kalau cocok buat JWT berisi `{ id, role }`.
6. `middleware/auth.js`: baca header `Authorization: Bearer <token>`, verifikasi, isi `req.user`. Kalau gagal balas 401.
7. `middleware/requireRole.js`: fungsi yang menolak kalau `req.user.role !== 'ADMIN'`.
8. `server.js`: pasang `cors`, `express.json()`, route `/api/auth`, error handler paling akhir.

Selesai kalau: register lalu login lewat Postman/Thunder Client membalas token.

### Anggota 2 — Backend: Feedback & aturan akses

Tujuan: CRUD feedback jalan, dan aturan pemilik/admin ditegakkan.

File yang kamu pegang: `controllers/feedbackController.js`, `routes/feedback.js`, `utils/validate.js`.
Kamu pakai `auth.js` buatan Anggota 1.

Langkah:

Kamu pakai `lib/prisma.js` dan `auth.js` buatan Anggota 1.

1. `validate.js`: cek `rating` 1–5, `name` & `eventName` tidak kosong, `status` hanya `open`/`resolved`.
2. `feedbackController.js` (semua query lewat `prisma` dari `lib/prisma.js`):
   - `create`: `prisma.feedback.create({ data: { ...body, userId: req.user.id } })`.
   - `list`: kalau admin -> `prisma.feedback.findMany()`. Kalau user -> `findMany({ where: { userId: req.user.id } })`.
   - `getOne`: `findUnique({ where: { id } })`; kalau bukan pemilik & bukan admin -> balas **404**.
   - `update`: hanya pemilik; `prisma.feedback.update(...)`; wajib bisa ubah `status`, boleh field lain.
   - `remove`: pemilik atau admin; `prisma.feedback.delete(...)`.
3. `routes/feedback.js`: semua route pakai `auth` dulu. DELETE & list jalankan aturan admin/pemilik di controller.
4. Prisma sudah aman dari SQL injection (query berparameter otomatis). Jangan pakai `queryRaw` dengan string yang disambung manual.

Selesai kalau: user A tidak bisa lihat/hapus feedback user B (dapat 404), tapi admin bisa.

### Anggota 3 — Frontend: React + Tailwind

Tujuan: tampilan jalan dan tersambung ke backend.

File yang kamu pegang: seluruh `frontend/src/`.

Langkah:

1. Scaffold: `npm create vite@latest frontend -- --template react`, lalu pasang Tailwind:
   ```bash
   npm install -D tailwindcss postcss autoprefixer
   npx tailwindcss init -p
   ```
   Isi `content` di `tailwind.config.js` dengan `./index.html` dan `./src/**/*.{js,jsx}`, dan taruh 3 baris `@tailwind` di `src/index.css`.
2. `api/client.js`: wrapper `fetch` yang otomatis sisipkan header token dari localStorage; set base URL dari `VITE_API_URL`.
3. `context/AuthContext.jsx`: simpan `user` + `token`, sediakan `login()`, `logout()`.
4. `components/ProtectedRoute.jsx`: kalau belum login -> arahkan ke `/login`; untuk halaman admin cek `user.role === 'ADMIN'`.
5. Halaman:
   - `LoginPage`: form login + register.
   - `MyFeedbackPage`: form submit + daftar feedback sendiri + tombol edit/hapus.
   - `AdminPage`: daftar semua feedback + tombol hapus (hanya muncul untuk admin).
6. Styling pakai class Tailwind. Jaga rapi dan konsisten.
7. Di akhir: ambil **screenshot** halaman Form & Admin untuk README.

Selesai kalау: login dengan akun demo berhasil, user lihat feedbacknya, admin lihat semua.

---

## Checklist pengumpulan (dari docx)

- [ ] Repo GitHub **Public**, nama `rw-rnd-38-kelompok-<angka>`
- [ ] README: nama anggota & pembagian tugas
- [ ] README: instruksi run lokal (`npm i`, `npm run dev`)
- [ ] README: arsitektur mini (React -> Express -> PostgreSQL)
- [ ] README: screenshot 2 halaman (Form & Admin)
- [ ] Kumpulkan link lewat `bncc.in/PengumpulanRoWeekRnD38` (perwakilan kelompok)
- [ ] **Deadline: Rabu, 23 Desember 2026, 23.59 WIB**
