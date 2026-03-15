import { ensureDb } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET(request) {
  try {
    const db = await ensureDb();
    const { searchParams } = new URL(request.url);
    const active = searchParams.get('active');

    let sql = 'SELECT * FROM projects';
    if (active === 'true') sql += ' WHERE archived = 0';
    sql += ' ORDER BY created_at DESC';

    const result = await db.execute(sql);

    const enriched = [];
    for (const p of result.rows) {
      const stats = await db.execute({
        sql: `SELECT 
          COUNT(*) as total,
          SUM(CASE WHEN status = 'terminado' THEN 1 ELSE 0 END) as completed,
          SUM(CASE WHEN status = 'pendiente' THEN 1 ELSE 0 END) as pending,
          MAX(CASE WHEN completed_at IS NOT NULL THEN completed_at ELSE created_at END) as last_activity
        FROM tasks WHERE project_id = ?`,
        args: [p.id],
      });
      const s = stats.rows[0];
      enriched.push({
        ...p,
        task_total: Number(s.total) || 0,
        task_completed: Number(s.completed) || 0,
        task_pending: Number(s.pending) || 0,
        last_activity: s.last_activity || p.created_at,
      });
    }

    return NextResponse.json(enriched);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const db = await ensureDb();
    const body = await request.json();
    const { name, description, color, icon } = body;

    if (!name) return NextResponse.json({ error: 'Name is required' }, { status: 400 });

    const result = await db.execute({
      sql: 'INSERT INTO projects (name, description, color, icon) VALUES (?, ?, ?, ?)',
      args: [name, description || '', color || '#6366f1', icon || 'folder'],
    });
    const project = await db.execute({ sql: 'SELECT * FROM projects WHERE id = ?', args: [result.lastInsertRowid] });
    return NextResponse.json(project.rows[0], { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
