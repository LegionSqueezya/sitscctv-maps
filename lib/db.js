import { Pool } from 'pg';

let connString = process.env.DATABASE_URL;

// SAFETY CHECK: Pastikan URL tidak undefined
if (!connString) {
  throw new Error("DATABASE_URL belum diset di .env atau Vercel Environment Variables!");
}

// FIX UTAMA: Tambahkan config SSL yang agresif agar Supabase mau menerima koneksi
const pool = new Pool({
  connectionString: connString,
  ssl: {
    rejectUnauthorized: false, // Ini kuncinya! Supabase butuh ini untuk raw connection
  },
  max: 10, // Limit connection agar tidak jebol
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

export default pool;
