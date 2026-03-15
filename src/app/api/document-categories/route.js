import { ensureDb } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const db = await ensureDb();
    const result = await db.execute('SELECT * FROM document_categories ORDER BY name ASC');
    return NextResponse.json(result.rows);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const db = await ensureDb();
    const body = await request.json();
    const { name } = body;

    if (!name) return NextResponse.json({ error: 'Name is required' }, { status: 400 });

    await db.execute({ sql: 'INSERT OR IGNORE INTO document_categories (name) VALUES (?)', args: [name.toLowerCase()] });
    const cat = await db.execute({ sql: 'SELECT * FROM document_categories WHERE name = ?', args: [name.toLowerCase()] });
    return NextResponse.json(cat.rows[0], { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
