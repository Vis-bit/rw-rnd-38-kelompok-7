# Draft Arsitektur Proyek

Proyek: **BNCC Internal Event Feedback System**

## Arsitektur mini (satu baris)

```
React + Tailwind (browser)  <->  Express.js (API)  <->  PostgreSQL
```

## Gambar aliran data

```
┌──────────────────────────┐        HTTP + JSON        ┌──────────────────────────┐        SQL        ┌──────────────┐
│  FRONTEND                 │   (Authorization: Bearer) │  BACKEND                  │                   │  DATABASE    │
│  React + Vite + Tailwind  │ ────────────────────────> │  Express.js + Prisma      │ ────────────────> │  PostgreSQL  │
│                           │ <──────────────────────── │                           │ <──────────────── │              │
│  pages, components        │        JSON result        │  routes -> middleware     │       rows        │  users       │
│  AuthContext (token)      │                           │  -> controllers -> prisma │                   │  feedback    │
└──────────────────────────┘                           └──────────────────────────┘                   └──────────────┘
```

## Satu permintaan, langkah demi langkah

Contoh: user mengedit feedbacknya.

```
1. User klik "Simpan" di FeedbackForm (React)
2. client.js kirim  PUT /api/feedback/:id  + header token
3. middleware auth.js  -> baca token -> tahu siapa user
4. feedbackController.js -> prisma.feedback.findUnique(...) ambil feedback
5. Cek pemilik: feedback.userId == req.user.id ?  (atau admin)
   - bukan pemilik & bukan admin -> balas 404
6. prisma.feedback.update(...) -> Prisma jalankan UPDATE ke PostgreSQL
7. Balas JSON feedback baru -> React tampilkan ulang
```

## Siapa boleh apa (aturan akses)

| Aksi                     | User biasa     | Admin          |
| ------------------------ | -------------- | -------------- |
| Submit feedback (Create) | Ya             | Ya             |
| Lihat feedback           | Hanya miliknya | Semua feedback |
| Edit feedback            | Hanya miliknya | — (opsional)   |
| Hapus feedback           | Hanya miliknya | Semua feedback |

Akses ke feedback orang lain membalas **404** (bukan 403), supaya keberadaan data tidak bocor.

## Bagian backend dan tugasnya

| Bagian                              | Tugas                                                            |
| ----------------------------------- | ---------------------------------------------------------------- |
| `server.js`                         | Nyalakan Express, pasang CORS, JSON parser, route, error handler |
| `middleware/auth.js`                | Baca header token, verifikasi JWT, isi `req.user`                |
| `middleware/requireRole.js`         | Tolak kalau role bukan ADMIN                                     |
| `controllers/authController.js`     | `register` (hash password), `login` (cek password, buat JWT)     |
| `controllers/feedbackController.js` | CRUD + cek pemilik (pakai `prisma`)                              |
| `lib/prisma.js`                     | Satu instance `PrismaClient` dipakai semua controller            |
| `prisma/schema.prisma`              | Definisi model User & Feedback (sumber tabel)                    |

## Kontrak API

Auth:

| Method | Path                 | Guna               | Akses  |
| ------ | -------------------- | ------------------ | ------ |
| POST   | `/api/auth/register` | Daftar akun baru   | Publik |
| POST   | `/api/auth/login`    | Login, balas token | Publik |

Feedback:

| Method | Path                | Guna                                         | Akses           |
| ------ | ------------------- | -------------------------------------------- | --------------- |
| POST   | `/api/feedback`     | Buat feedback                                | Login           |
| GET    | `/api/feedback`     | List: user lihat miliknya, admin lihat semua | Login           |
| GET    | `/api/feedback/:id` | Detail 1 feedback                            | Pemilik / admin |
| PUT    | `/api/feedback/:id` | Update (termasuk `status`)                   | Pemilik         |
| DELETE | `/api/feedback/:id` | Hapus                                        | Pemilik / admin |

Bentuk feedback (JSON):

```json
{
  "id": "47d0aa94-1107-40a4-a326-e16dc0c070b3",
  "name": "Budi",
  "eventName": "Workshop React",
  "rating": 5,
  "comment": "Mantap",
  "status": "open",
  "userId": 3,
  "createdAt": "2026-12-22T10:00:00Z"
}
```

## Tumpukan teknologi

| Lapisan  | Alat                                           |
| -------- | ---------------------------------------------- |
| Frontend | React 18, Vite, Tailwind CSS, React Router     |
| Backend  | Node.js, Express.js                            |
| Auth     | JWT (jsonwebtoken), bcrypt untuk hash password |
| Database | PostgreSQL                                     |
| ORM      | Prisma (`@prisma/client` + `prisma` CLI)       |
| Env      | `dotenv`                                       |

## Keputusan penting (dan alasannya)

1. **JWT, bukan session.** Backend tidak simpan status login. Token dibawa tiap request. Lebih simpel untuk demo dan mudah dipakai React.
2. **Password di-hash bcrypt.** Password asli tidak pernah masuk database.
3. **Cek pemilik di backend, bukan frontend.** Frontend bisa dibohongi; backend yang wajib menolak.
4. **Non-pemilik dapat 404.** Supaya tidak bisa menebak id feedback orang lain.
5. **`.env` tidak di-commit.** Password database dan secret JWT keluar dari kode.
6. **Prisma sebagai ORM.** Skema jadi sumber kebenaran tunggal (`schema.prisma`); tabel dibuat lewat `prisma migrate`, query ditulis sebagai `prisma.feedback.findMany(...)` bukan SQL mentah, jadi lebih aman dari SQL injection dan lebih mudah dibaca.
