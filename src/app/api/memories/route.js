import { ensureDb } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET(request) {
  try {
    const db = await ensureDb();
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const project_id = searchParams.get('project_id');
    const from = searchParams.get('from');
    const to = searchParams.get('to');
    const search = searchParams.get('search');

    let sql = 'SELECT m.*, p.name as project_name, p.color as project_color FROM memories m LEFT JOIN projects p ON m.project_id = p.id WHERE 1=1';
    const args = [];

    if (category) { sql += ' AND m.category = ?'; args.push(category); }
    if (project_id) { sql += ' AND m.project_id = ?'; args.push(project_id); }
    if (from) { sql += ' AND m.created_at >= ?'; args.push(from); }
    if (to) { sql += ' AND m.created_at <= ?'; args.push(to + ' 23:59:59'); }
    if (search) { sql += ' AND (m.title LIKE ? OR m.content LIKE ?)'; args.push(`%${search}%`, `%${search}%`); }

    sql += ' ORDER BY m.created_at DESC';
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
    const { title, content, category, project_id } = body;

    if (!title) return NextResponse.json({ error: 'Title is required' }, { status: 400 });

    const result = await db.execute({
      sql: 'INSERT INTO memories (title, content, category, project_id) VALUES (?, ?, ?, ?)',
      args: [title, content || '', category || 'nota', project_id || null],
    });
    const memory = await db.execute({
      sql: 'SELECT m.*, p.name as project_name, p.color as project_color FROM memories m LEFT JOIN projects p ON m.project_id = p.id WHERE m.id = ?',
      args: [result.lastInsertRowid],
    });
    return NextResponse.json(memory.rows[0], { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
