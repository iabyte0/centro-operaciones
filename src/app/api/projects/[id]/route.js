import { ensureDb } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET(request, { params }) {
  try {
    const db = await ensureDb();
    const { id } = await params;
    const result = await db.execute({ sql: 'SELECT * FROM projects WHERE id = ?', args: [id] });
    if (!result.rows[0]) return NextResponse.json({ error: 'Project not found' }, { status: 404 });

    const tasks = await db.execute({
      sql: 'SELECT t.*, p.name as project_name, p.color as project_color FROM tasks t LEFT JOIN projects p ON t.project_id = p.id WHERE t.project_id = ? ORDER BY t.created_at DESC',
      args: [id],
    });
    const memories = await db.execute({
      sql: 'SELECT * FROM memories WHERE project_id = ? ORDER BY created_at DESC',
      args: [id],
    });
    const documents = await db.execute({
      sql: 'SELECT * FROM documents WHERE project_id = ? ORDER BY created_at DESC',
      args: [id],
    });

    return NextResponse.json({ ...result.rows[0], tasks: tasks.rows, memories: memories.rows, documents: documents.rows });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(request, { params }) {
  try {
    const db = await ensureDb();
    const { id } = await params;
    const body = await request.json();
    const { name, description, color, icon, archived } = body;

    const existing = await db.execute({ sql: 'SELECT * FROM projects WHERE id = ?', args: [id] });
    if (!existing.rows[0]) return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    const ex = existing.rows[0];

    await db.execute({
      sql: `UPDATE projects SET name = ?, description = ?, color = ?, icon = ?, archived = ?, updated_at = datetime('now') WHERE id = ?`,
      args: [
        name ?? ex.name, description ?? ex.description, color ?? ex.color,
        icon ?? ex.icon, archived !== undefined ? (archived ? 1 : 0) : ex.archived, id,
      ],
    });

    const project = await db.execute({ sql: 'SELECT * FROM projects WHERE id = ?', args: [id] });
    return NextResponse.json(project.rows[0]);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const db = await ensureDb();
    const { id } = await params;
    await db.execute({ sql: 'DELETE FROM projects WHERE id = ?', args: [id] });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
