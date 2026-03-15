import { ensureDb } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET(request) {
  try {
    const db = await ensureDb();
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const assignee = searchParams.get('assignee');
    const project_id = searchParams.get('project_id');

    let sql = 'SELECT t.*, p.name as project_name, p.color as project_color FROM tasks t LEFT JOIN projects p ON t.project_id = p.id WHERE 1=1';
    const args = [];

    if (status) { sql += ' AND t.status = ?'; args.push(status); }
    if (assignee) { sql += ' AND t.assignee = ?'; args.push(assignee); }
    if (project_id) { sql += ' AND t.project_id = ?'; args.push(project_id); }

    sql += ' ORDER BY t.created_at DESC';
    const result = await db.execute({ sql, args });
    return NextResponse.json(result.rows);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const db = await ensureDb();
    const body = await request.json();
    const { title, description, status, priority, assignee, project_id } = body;

    if (!title) return NextResponse.json({ error: 'Title is required' }, { status: 400 });

    const result = await db.execute({
      sql: `INSERT INTO tasks (title, description, status, priority, assignee, project_id) VALUES (?, ?, ?, ?, ?, ?)`,
      args: [title, description || '', status || 'pendiente', priority || 'media', assignee || 'yo', project_id || null],
    });

    const task = await db.execute({
      sql: 'SELECT t.*, p.name as project_name, p.color as project_color FROM tasks t LEFT JOIN projects p ON t.project_id = p.id WHERE t.id = ?',
      args: [result.lastInsertRowid],
    });
    return NextResponse.json(task.rows[0], { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
