import { ensureDb } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET(request, { params }) {
  try {
    const db = await ensureDb();
    const { id } = await params;
    const result = await db.execute({ sql: 'SELECT * FROM long_term_memory WHERE id = ?', args: [id] });
    if (!result.rows[0]) return NextResponse.json({ error: 'Entry not found' }, { status: 404 });
    return NextResponse.json(result.rows[0]);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(request, { params }) {
  try {
    const db = await ensureDb();
    const { id } = await params;
    const body = await request.json();
    const { title, content } = body;

    const existing = await db.execute({ sql: 'SELECT * FROM long_term_memory WHERE id = ?', args: [id] });
    if (!existing.rows[0]) return NextResponse.json({ error: 'Entry not found' }, { status: 404 });
    const ex = existing.rows[0];

    await db.execute({
      sql: `UPDATE long_term_memory SET title = ?, content = ?, updated_at = datetime('now') WHERE id = ?`,
      args: [title ?? ex.title, content ?? ex.content, id],
    });

    const entry = await db.execute({ sql: 'SELECT * FROM long_term_memory WHERE id = ?', args: [id] });
    return NextResponse.json(entry.rows[0]);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const db = await ensureDb();
    const { id } = await params;
    await db.execute({ sql: 'DELETE FROM long_term_memory WHERE id = ?', args: [id] });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
