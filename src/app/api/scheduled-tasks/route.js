import { ensureDb } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET(request) {
  try {
    const db = await ensureDb();
    const { searchParams } = new URL(request.url);
    const date = searchParams.get('date');

    let result;
    if (date) {
      const d = new Date(date);
      result = await db.execute({
        sql: `SELECT * FROM scheduled_tasks 
          WHERE active = 1 AND (
            (frequency = 'unica' AND scheduled_date = ?) OR
            frequency = 'diaria' OR
            (frequency = 'semanal' AND day_of_week = ?) OR
            (frequency = 'mensual' AND day_of_month = ?) OR
            frequency = 'personalizada'
          )
          ORDER BY scheduled_time ASC`,
        args: [date, d.getDay(), d.getDate()],
      });
    } else {
      result = await db.execute('SELECT * FROM scheduled_tasks ORDER BY created_at DESC');
    }
    return NextResponse.json(result.rows);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const db = await ensureDb();
    const body = await request.json();
    const { name, description, frequency, cron_expression, scheduled_time, scheduled_date, day_of_week, day_of_month } = body;

    if (!name) return NextResponse.json({ error: 'Name is required' }, { status: 400 });

    const result = await db.execute({
      sql: `INSERT INTO scheduled_tasks (name, description, frequency, cron_expression, scheduled_time, scheduled_date, day_of_week, day_of_month)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [name, description || '', frequency || 'unica', cron_expression || '', scheduled_time || '09:00', scheduled_date || null, day_of_week ?? null, day_of_month ?? null],
    });

    const task = await db.execute({ sql: 'SELECT * FROM scheduled_tasks WHERE id = ?', args: [result.lastInsertRowid] });
    return NextResponse.json(task.rows[0], { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
