import { Pool } from 'pg';

const connString = process.env.DATABASE_URL?.includes('sslmode') 
  ? process.env.DATABASE_URL 
  : `${process.env.DATABASE_URL}?sslmode=require`;

const pool = new Pool({
  connectionString: connString,
});

export default pool;