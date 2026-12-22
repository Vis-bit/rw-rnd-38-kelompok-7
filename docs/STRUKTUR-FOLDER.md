# Struktur Folder Proyek

Proyek: **RnD Rolling Week — BNCC Internal Event Feedback System**
Repo GitHub: `rw-rnd-38-kelompok-<angka>` (akses **Public**).

Catatan: Fitur yang kamu minta (login, role USER/ADMIN, kepemilikan feedback, PostgreSQL, React + Tailwind) lebih besar dari docx. Docx cuma minta 2 halaman HTML tanpa login dan array di memory. Struktur di bawah ikut permintaanmu.

```
rw-rnd-38-kelompok-<angka>/
├── README.md                     # dokumentasi utama (anggota, run, arsitektur, screenshot)
├── docs/                         # dokumen panduan (3 file ini)
│   ├── STRUKTUR-FOLDER.md
│   ├── ARSITEKTUR.md
│   └── PANDUAN-TIM.md
│
├── backend/                      # Express.js + PostgreSQL
│   ├── package.json
│   ├── .env.example              # contoh env (TANPA isi rahasia)
│   ├── .gitignore                # node_modules, .env
│   ├── server.js                 # entry point: pasang middleware + route
│   ├── db/
│   │   ├── pool.js               # koneksi pg Pool dari DATABASE_URL
│   │   ├── schema.sql            # CREATE TABLE users, feedback
│   │   └── seed.sql              # akun demo (admin + user) + feedback contoh
│   ├── config/
│   │   └── env.js                # baca & validasi environment variable
│   ├── middleware/
│   │   ├── auth.js               # verifikasi JWT -> isi req.user
│   │   ├── requireRole.js        # batasi akses admin
│   │   └── errorHandler.js       # format error JSON seragam
│   ├── controllers/
│   │   ├── authController.js     # register, login
│   │   └── feedbackController.js # create, list, update, delete + cek pemilik
│   ├── routes/
│   │   ├── auth.js               # /api/auth/*
│   │   └── feedback.js           # /api/feedback/*
│   └── utils/
│       └── validate.js           # validasi input (rating 1-5, dll)
│
└── frontend/                     # React.js + Vite + Tailwind CSS
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── .env.example              # VITE_API_URL
    ├── index.html                # root mount <div id="root">
    └── src/
        ├── main.jsx              # entry React + router
        ├── index.css             # @tailwind base/components/utilities
        ├── App.jsx               # definisi route
        ├── api/
        │   └── client.js         # fetch/axios wrapper + sisip token
        ├── context/
        │   └── AuthContext.jsx   # simpan user + token, login/logout
        ├── components/
        │   ├── Navbar.jsx
        │   ├── FeedbackForm.jsx  # form create/edit
        │   ├── FeedbackCard.jsx  # 1 item feedback
        │   └── ProtectedRoute.jsx# guard route berdasar login/role
        └── pages/
            ├── LoginPage.jsx     # login + register
            ├── MyFeedbackPage.jsx# user: list/edit/hapus feedback sendiri
            └── AdminPage.jsx     # admin: list semua + hapus
```

## Kenapa dibagi begini

| Folder | Tugas |
|--------|-------|
| `backend/routes` | Tentukan URL, sambung ke controller |
| `backend/controllers` | Logika: baca body, panggil db, kirim respon |
| `backend/middleware` | Cek token & role sebelum controller jalan |
| `backend/db` | Koneksi dan tabel PostgreSQL |
| `frontend/src/pages` | 1 layar penuh = 1 file |
| `frontend/src/components` | Potongan UI dipakai ulang |
| `frontend/src/context` | Simpan siapa yang login, dipakai semua halaman |
| `frontend/src/api` | Satu pintu untuk semua panggilan ke backend |

## Tabel database (ringkas)

```
users                         feedback
-----                         --------
id        (PK)                id         (PK)
email     (unik)              name
password  (hash)              event_name
role      (USER/ADMIN)        rating     (1-5)
created_at                    comment    (opsional)
                              status     (open/resolved, default open)
                              user_id    (FK -> users.id, pemilik)
                              created_at
```
