import { ensureDb } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET(request, { params }) {
  try {
    const db = await ensureDb();
    const { id } = await params;
    const result = await db.execute({
      sql: 'SELECT d.*, p.name as project_name, p.color as project_color FROM documents d LEFT JOIN projects p ON d.project_id = p.id WHERE d.id = ?',
      args: [id],
    });
    if (!result.rows[0]) return NextResponse.json({ error: 'Document not found' }, { status: 404 });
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
    const { title, content, category, project_id } = body;

    const existing = await db.execute({ sql: 'SELECT * FROM documents WHERE id = ?', args: [id] });
    if (!existing.rows[0]) return NextResponse.json({ error: 'Document not found' }, { status: 404 });
    const ex = existing.rows[0];

    await db.execute({
      sql: `UPDATE documents SET title = ?, content = ?, category = ?, project_id = ?, updated_at = datetime('now') WHERE id = ?`,
      args: [title ?? ex.title, content ?? ex.content, category ?? ex.category, project_id !== undefined ? project_id : ex.project_id, id],
    });

    const doc = await db.execute({
      sql: 'SELECT d.*, p.name as project_name, p.color as project_color FROM documents d LEFT JOIN projects p ON d.project_id = p.id WHERE d.id = ?',
      args: [id],
    });
    return NextResponse.json(doc.rows[0]);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const db = await ensureDb();
    const { id } = await params;
    await db.execute({ sql: 'DELETE FROM documents WHERE id = ?', args: [id] });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
