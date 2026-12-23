### 1. Pembagian Tugas

| Anggota              | Role                             | Tanggung jawab utama                                            |
| -------------------- | -------------------------------- | --------------------------------------------------------------- |
| **Kenji Luman**      | Backend penuh                    | Auth, database (Prisma), feedback CRUD, pengaturan akses        |
| **Stefanie Elysia**  | Frontend — halaman user          | Form feedback, list/edit/hapus milik sendiri                    |
| **Marcellino Moses** | Frontend — halaman admin & login | Login, register, list semua feedback, hapus feedback siapa saja |

### 2. Instruksi run lokal

**Syarat:** Node.js 18+, PostgreSQL 14+, Git.

Buat database:

```bash
psql -U postgres -c "CREATE DATABASE app_db;"
```

**Backend** (terminal 1):

```bash
cd backend
npm install
cp .env.example .env         # Windows: copy .env.example .env
# edit .env: isi DATABASE_URL dan JWT_SECRET
npx prisma migrate dev       # buat tabel di PostgreSQL
npx prisma db seed           # isi akun demo + feedback contoh
npm run dev
```

Backend jalan di `http://localhost:3000`. Biarkan terminal ini tetap terbuka.

**Frontend** (terminal 2):

```bash
cd frontend
npm install
cp .env.example .env         # isi VITE_API_URL=http://localhost:3000
npm run dev
```

Buka link yang muncul (biasanya `http://localhost:5173`).

Isi `.env` backend:

```
PORT=3000
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/app_db
JWT_SECRET=ganti-dengan-teks-acak-panjang
```

Akun demo:

```
admin@bncc.test / password123   (ADMIN)
user@bncc.test  / password123    (USER)
```

### 3. Arsitektur mini

React + Tailwind (browser) <-> Express.js (API) <-> PostgreSQL

### 4. Screenshot halaman

![Halaman Login](screenshots/login_page.png)
![Halaman Register](screenshots/register_page.png)
![Halaman Pengguna Biasa](screenshots/regular_user_page.png)
![Halaman Admin](screenshots/admin_page.png)
