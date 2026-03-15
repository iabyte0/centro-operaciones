import { ensureDb } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET(request) {
  try {
    const db = await ensureDb();
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const project_id = searchParams.get('project_id');
    const search = searchParams.get('search');

    let sql = 'SELECT d.*, p.name as project_name, p.color as project_color FROM documents d LEFT JOIN projects p ON d.project_id = p.id WHERE 1=1';
    const args = [];

    if (category) { sql += ' AND d.category = ?'; args.push(category); }
    if (project_id) { sql += ' AND d.project_id = ?'; args.push(project_id); }
    if (search) { sql += ' AND (d.title LIKE ? OR d.content LIKE ?)'; args.push(`%${search}%`, `%${search}%`); }

    sql += ' ORDER BY d.updated_at DESC';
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
      sql: 'INSERT INTO documents (title, content, category, project_id) VALUES (?, ?, ?, ?)',
      args: [title, content || '', category || 'otro', project_id || null],
    });
    const doc = await db.execute({
      sql: 'SELECT d.*, p.name as project_name, p.color as project_color FROM documents d LEFT JOIN projects p ON d.project_id = p.id WHERE d.id = ?',
      args: [result.lastInsertRowid],
    });
    return NextResponse.json(doc.rows[0], { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
