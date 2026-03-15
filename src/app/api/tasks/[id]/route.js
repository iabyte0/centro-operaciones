import { ensureDb } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET(request, { params }) {
  try {
    const db = await ensureDb();
    const { id } = await params;
    const result = await db.execute({
      sql: 'SELECT t.*, p.name as project_name, p.color as project_color FROM tasks t LEFT JOIN projects p ON t.project_id = p.id WHERE t.id = ?',
      args: [id],
    });
    if (!result.rows[0]) return NextResponse.json({ error: 'Task not found' }, { status: 404 });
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
    const { title, description, status, priority, assignee, project_id } = body;

    const existing = await db.execute({ sql: 'SELECT * FROM tasks WHERE id = ?', args: [id] });
    if (!existing.rows[0]) return NextResponse.json({ error: 'Task not found' }, { status: 404 });
    const ex = existing.rows[0];

    let completed_at = ex.completed_at;
    if (status === 'terminado' && ex.status !== 'terminado') {
      completed_at = new Date().toISOString().replace('T', ' ').substring(0, 19);
    } else if (status && status !== 'terminado') {
      completed_at = null;
    }

    await db.execute({
      sql: `UPDATE tasks SET title = ?, description = ?, status = ?, priority = ?, assignee = ?, project_id = ?, completed_at = ? WHERE id = ?`,
      args: [
        title ?? ex.title, description ?? ex.description, status ?? ex.status,
        priority ?? ex.priority, assignee ?? ex.assignee,
        project_id !== undefined ? project_id : ex.project_id, completed_at, id,
      ],
    });

    const task = await db.execute({
      sql: 'SELECT t.*, p.name as project_name, p.color as project_color FROM tasks t LEFT JOIN projects p ON t.project_id = p.id WHERE t.id = ?',
      args: [id],
    });
    return NextResponse.json(task.rows[0]);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PATCH(request, { params }) {
  try {
    const db = await ensureDb();
    const { id } = await params;
    const body = await request.json();
    const { status } = body;

    const existing = await db.execute({ sql: 'SELECT * FROM tasks WHERE id = ?', args: [id] });
    if (!existing.rows[0]) return NextResponse.json({ error: 'Task not found' }, { status: 404 });
    const ex = existing.rows[0];

    let completed_at = ex.completed_at;
    if (status === 'terminado' && ex.status !== 'terminado') {
      completed_at = new Date().toISOString().replace('T', ' ').substring(0, 19);
    } else if (status && status !== 'terminado') {
      completed_at = null;
    }

    await db.execute({ sql: 'UPDATE tasks SET status = ?, completed_at = ? WHERE id = ?', args: [status, completed_at, id] });
    const task = await db.execute({
      sql: 'SELECT t.*, p.name as project_name, p.color as project_color FROM tasks t LEFT JOIN projects p ON t.project_id = p.id WHERE t.id = ?',
      args: [id],
    });
    return NextResponse.json(task.rows[0]);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const db = await ensureDb();
    const { id } = await params;
    const existing = await db.execute({ sql: 'SELECT * FROM tasks WHERE id = ?', args: [id] });
    if (!existing.rows[0]) return NextResponse.json({ error: 'Task not found' }, { status: 404 });
    await db.execute({ sql: 'DELETE FROM tasks WHERE id = ?', args: [id] });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
