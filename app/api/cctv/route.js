import { NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function GET(request) {
  const query = `
    SELECT 
      id, 
      name, 
      lokasi, 
      rtsp_url,
      ST_X(location::geometry) as longitude, 
      ST_Y(location::geometry) as latitude
    FROM cctv  -- <--- FIXED: Correct table name
    LIMIT 1000; 
  `;

  try {
    const result = await pool.query(query);
    
    return NextResponse.json(result.rows, {
      headers: {
        'Cache-Control': 'no-store, max-age=0',
      },
    });

  } catch (error) {
    console.error('Database Error:', error);
    return NextResponse.json({ error: 'Server Error' }, { status: 500 });
  }
}