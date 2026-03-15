import { ensureDb } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET(request, { params }) {
  try {
    const db = await ensureDb();
    const { id } = await params;
    const result = await db.execute({ sql: 'SELECT * FROM scheduled_tasks WHERE id = ?', args: [id] });
    if (!result.rows[0]) return NextResponse.json({ error: 'Scheduled task not found' }, { status: 404 });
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
    const { name, description, frequency, cron_expression, scheduled_time, scheduled_date, day_of_week, day_of_month, active } = body;

    const existing = await db.execute({ sql: 'SELECT * FROM scheduled_tasks WHERE id = ?', args: [id] });
    if (!existing.rows[0]) return NextResponse.json({ error: 'Scheduled task not found' }, { status: 404 });
    const ex = existing.rows[0];

    await db.execute({
      sql: `UPDATE scheduled_tasks SET name = ?, description = ?, frequency = ?, cron_expression = ?, 
            scheduled_time = ?, scheduled_date = ?, day_of_week = ?, day_of_month = ?, active = ? WHERE id = ?`,
      args: [
        name ?? ex.name, description ?? ex.description, frequency ?? ex.frequency,
        cron_expression ?? ex.cron_expression, scheduled_time ?? ex.scheduled_time,
        scheduled_date !== undefined ? scheduled_date : ex.scheduled_date,
        day_of_week !== undefined ? day_of_week : ex.day_of_week,
        day_of_month !== undefined ? day_of_month : ex.day_of_month,
        active !== undefined ? (active ? 1 : 0) : ex.active, id,
      ],
    });

    const task = await db.execute({ sql: 'SELECT * FROM scheduled_tasks WHERE id = ?', args: [id] });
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

    if (body.execute) {
      await db.execute({ sql: `UPDATE scheduled_tasks SET last_executed = datetime('now') WHERE id = ?`, args: [id] });
      const task = await db.execute({ sql: 'SELECT * FROM scheduled_tasks WHERE id = ?', args: [id] });
      return NextResponse.json(task.rows[0]);
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const db = await ensureDb();
    const { id } = await params;
    await db.execute({ sql: 'DELETE FROM scheduled_tasks WHERE id = ?', args: [id] });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
