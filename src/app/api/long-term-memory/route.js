import { ensureDb } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const db = await ensureDb();
    const result = await db.execute('SELECT * FROM long_term_memory ORDER BY updated_at DESC');
    return NextResponse.json(result.rows);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const db = await ensureDb();
    const body = await request.json();
    const { title, content } = body;

    if (!title) return NextResponse.json({ error: 'Title is required' }, { status: 400 });

    const result = await db.execute({
      sql: 'INSERT INTO long_term_memory (title, content) VALUES (?, ?)',
      args: [title, content || ''],
    });
    const entry = await db.execute({ sql: 'SELECT * FROM long_term_memory WHERE id = ?', args: [result.lastInsertRowid] });
    return NextResponse.json(entry.rows[0], { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
