'use client';

import { useState, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight, Plus, Clock, Pause, Play, Pencil, Calendar as CalendarIcon } from 'lucide-react';
import ConfirmDialog from '@/components/ConfirmDialog';

const DAYS_ES = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
const MONTHS_ES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

function getDaysInMonth(year, month) {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const days = [];
  const startDow = firstDay.getDay();

  // Previous month days
  for (let i = startDow - 1; i >= 0; i--) {
    const d = new Date(year, month, -i);
    days.push({ date: d, otherMonth: true });
  }
  // Current month
  for (let i = 1; i <= lastDay.getDate(); i++) {
    days.push({ date: new Date(year, month, i), otherMonth: false });
  }
  // Next month to fill grid
  const remaining = 42 - days.length;
  for (let i = 1; i <= remaining; i++) {
    days.push({ date: new Date(year, month + 1, i), otherMonth: true });
  }
  return days;
}

function getWeekDays(date) {
  const start = new Date(date);
  start.setDate(start.getDate() - start.getDay());
  const days = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(start);
    d.setDate(d.getDate() + i);
    days.push(d);
  }
  return days;
}

function isToday(date) {
  const today = new Date();
  return date.getDate() === today.getDate() && date.getMonth() === today.getMonth() && date.getFullYear() === today.getFullYear();
}

function formatDateKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function matchesDate(task, dateKey) {
  const date = new Date(dateKey);
  if (task.frequency === 'unica') return task.scheduled_date === dateKey;
  if (task.frequency === 'diaria') return true;
  if (task.frequency === 'semanal') return task.day_of_week === date.getDay();
  if (task.frequency === 'mensual') return task.day_of_month === date.getDate();
  return true; // personalizada
}

function wasExecutedToday(task) {
  if (!task.last_executed) return false;
  const today = formatDateKey(new Date());
  return task.last_executed.startsWith(today);
}

function ScheduledTaskForm({ task, onSave, onClose }) {
  const [form, setForm] = useState({
    name: task?.name || '',
    description: task?.description || '',
    frequency: task?.frequency || 'unica',
    scheduled_time: task?.scheduled_time || '09:00',
    scheduled_date: task?.scheduled_date || formatDateKey(new Date()),
    day_of_week: task?.day_of_week ?? 1,
    day_of_month: task?.day_of_month ?? 1,
    active: task?.active !== undefined ? !!task.active : true,
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    onSave({
      ...form,
      active: form.active ? 1 : 0,
      day_of_week: form.frequency === 'semanal' ? parseInt(form.day_of_week) : null,
      day_of_month: form.frequency === 'mensual' ? parseInt(form.day_of_month) : null,
      scheduled_date: form.frequency === 'unica' ? form.scheduled_date : null,
    }, task?.id);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <h3>{task ? 'Editar tarea programada' : 'Nueva tarea programada'}</h3>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Nombre</label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Nombre de la tarea" autoFocus />
          </div>
          <div className="form-group">
            <label>Descripción</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Descripción" rows={2} />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Frecuencia</label>
              <select value={form.frequency} onChange={(e) => setForm({ ...form, frequency: e.target.value })}>
                <option value="unica">Única</option>
                <option value="diaria">Diaria</option>
                <option value="semanal">Semanal</option>
                <option value="mensual">Mensual</option>
                <option value="personalizada">Personalizada</option>
              </select>
            </div>
            <div className="form-group">
              <label>Hora</label>
              <input type="time" value={form.scheduled_time} onChange={(e) => setForm({ ...form, scheduled_time: e.target.value })} />
            </div>
          </div>
          {form.frequency === 'unica' && (
            <div className="form-group">
              <label>Fecha</label>
              <input type="date" value={form.scheduled_date} onChange={(e) => setForm({ ...form, scheduled_date: e.target.value })} />
            </div>
          )}
          {form.frequency === 'semanal' && (
            <div className="form-group">
              <label>Día de la semana</label>
              <select value={form.day_of_week} onChange={(e) => setForm({ ...form, day_of_week: e.target.value })}>
                {DAYS_ES.map((d, i) => <option key={i} value={i}>{d}</option>)}
              </select>
            </div>
          )}
          {form.frequency === 'mensual' && (
            <div className="form-group">
              <label>Día del mes</label>
              <input type="number" min="1" max="31" value={form.day_of_month} onChange={(e) => setForm({ ...form, day_of_month: e.target.value })} />
            </div>
          )}
          <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <input type="checkbox" id="active" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} style={{ width: 'auto' }} />
            <label htmlFor="active" style={{ margin: 0, textTransform: 'none', fontSize: '0.875rem' }}>Activa</label>
          </div>
          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancelar</button>
            <button type="submit" className="btn btn-primary">{task ? 'Guardar' : 'Crear'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function CalendarioPage() {
  const [tasks, setTasks] = useState([]);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState('month');
  const [selectedDay, setSelectedDay] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  const fetchTasks = useCallback(async () => {
    const res = await fetch('/api/scheduled-tasks');
    const data = await res.json();
    setTasks(data);
  }, []);

  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  const handleSave = async (form, taskId) => {
    if (taskId) {
      await fetch(`/api/scheduled-tasks/${taskId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
    } else {
      await fetch('/api/scheduled-tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
    }
    setShowForm(false);
    setEditingTask(null);
    fetchTasks();
  };

  const handleToggleActive = async (task) => {
    await fetch(`/api/scheduled-tasks/${task.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ active: !task.active }),
    });
    fetchTasks();
  };

  const handleExecute = async (task) => {
    await fetch(`/api/scheduled-tasks/${task.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ execute: true }),
    });
    fetchTasks();
  };

  const navigate = (dir) => {
    const d = new Date(currentDate);
    if (view === 'month') {
      d.setMonth(d.getMonth() + dir);
    } else {
      d.setDate(d.getDate() + dir * 7);
    }
    setCurrentDate(d);
  };

  const getTasksForDate = (dateKey) => {
    return tasks.filter(t => t.active && matchesDate(t, dateKey));
  };

  const monthDays = getDaysInMonth(currentDate.getFullYear(), currentDate.getMonth());
  const weekDays = getWeekDays(currentDate);
  const selectedDateKey = selectedDay ? formatDateKey(selectedDay) : null;
  const selectedDayTasks = selectedDateKey ? getTasksForDate(selectedDateKey) : [];

  const FREQ_LABELS = { unica: 'Única', diaria: 'Diaria', semanal: 'Semanal', mensual: 'Mensual', personalizada: 'Custom' };

  return (
    <>
      <div className="page-header">
        <h2>Calendario</h2>
        <div className="page-header-actions">
          <div className="view-toggle">
            <button className={view === 'month' ? 'active' : ''} onClick={() => setView('month')}>Mes</button>
            <button className={view === 'week' ? 'active' : ''} onClick={() => setView('week')}>Semana</button>
          </div>
          <button className="btn btn-primary" onClick={() => { setEditingTask(null); setShowForm(true); }}>
            <Plus size={16} /> Nueva tarea
          </button>
        </div>
      </div>

      <div className="calendar-container">
        <div className="calendar-main">
          <div className="calendar-nav">
            <button className="btn-icon" onClick={() => navigate(-1)}><ChevronLeft size={20} /></button>
            <h3>
              {view === 'month'
                ? `${MONTHS_ES[currentDate.getMonth()]} ${currentDate.getFullYear()}`
                : `Semana del ${weekDays[0].toLocaleDateString('es-ES', { day: '2-digit', month: 'short' })} al ${weekDays[6].toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })}`
              }
            </h3>
            <button className="btn-icon" onClick={() => navigate(1)}><ChevronRight size={20} /></button>
            <button className="btn btn-ghost btn-sm" onClick={() => setCurrentDate(new Date())}>Hoy</button>
          </div>

          {view === 'month' ? (
            <div className="calendar-grid">
              {DAYS_ES.map(d => <div key={d} className="calendar-day-header">{d}</div>)}
              {monthDays.map(({ date, otherMonth }, i) => {
                const dateKey = formatDateKey(date);
                const dayTasks = getTasksForDate(dateKey);
                const isSelected = selectedDateKey === dateKey;
                return (
                  <div
                    key={i}
                    className={`calendar-day ${otherMonth ? 'other-month' : ''} ${isToday(date) ? 'today' : ''}`}
                    onClick={() => setSelectedDay(date)}
                    style={isSelected ? { border: '1px solid var(--accent)', borderRadius: 0 } : {}}
                  >
                    <div className="calendar-day-number">{date.getDate()}</div>
                    {dayTasks.slice(0, 3).map(t => (
                      <div key={t.id} className={`calendar-event ${wasExecutedToday(t) ? 'executed' : ''}`}>
                        <Clock size={9} style={{ display: 'inline', marginRight: 3, verticalAlign: 'middle' }} />
                        {t.scheduled_time} {t.name}
                      </div>
                    ))}
                    {dayTasks.length > 3 && (
                      <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', paddingLeft: 6 }}>
                        +{dayTasks.length - 3} más
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="calendar-grid" style={{ gridTemplateColumns: `repeat(7, 1fr)` }}>
              {weekDays.map((date, i) => (
                <div key={i} className="calendar-day-header">
                  {DAYS_ES[date.getDay()]} {date.getDate()}
                </div>
              ))}
              {weekDays.map((date, i) => {
                const dateKey = formatDateKey(date);
                const dayTasks = getTasksForDate(dateKey);
                return (
                  <div
                    key={i}
                    className={`calendar-day ${isToday(date) ? 'today' : ''}`}
                    onClick={() => setSelectedDay(date)}
                    style={{ minHeight: 200 }}
                  >
                    {dayTasks.map(t => (
                      <div key={t.id} className={`calendar-event ${wasExecutedToday(t) ? 'executed' : ''}`}>
                        <Clock size={9} style={{ display: 'inline', marginRight: 3, verticalAlign: 'middle' }} />
                        {t.scheduled_time} {t.name}
                      </div>
                    ))}
                    {dayTasks.length === 0 && (
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', padding: '4px 0' }}>Sin eventos</div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className={`calendar-side-panel ${!selectedDay ? 'hidden' : ''}`}>
          {selectedDay && (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h4>{selectedDay.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })}</h4>
                <button className="btn-icon" onClick={() => setSelectedDay(null)}>✕</button>
              </div>
              {selectedDayTasks.length === 0 ? (
                <div className="empty-state" style={{ padding: '20px 0' }}>
                  <CalendarIcon size={32} />
                  <p>Sin tareas programadas</p>
                </div>
              ) : (
                selectedDayTasks.map(t => (
                  <div key={t.id} className="card" style={{ padding: 14 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.88rem', marginBottom: 4 }}>{t.name}</div>
                        {t.description && <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: 6 }}>{t.description}</div>}
                        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                          <span className="tag"><Clock size={10} /> {t.scheduled_time}</span>
                          <span className="tag">{FREQ_LABELS[t.frequency]}</span>
                          {wasExecutedToday(t) ? (
                            <span className="tag" style={{ color: 'var(--success)', borderColor: 'rgba(34,197,94,0.3)' }}>✓ Ejecutada</span>
                          ) : (
                            <span className="tag" style={{ color: 'var(--warning)', borderColor: 'rgba(245,158,11,0.3)' }}>Pendiente</span>
                          )}
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: 4 }}>
                        <button className="btn-icon" onClick={() => { setEditingTask(t); setShowForm(true); }}><Pencil size={14} /></button>
                        <button className="btn-icon" onClick={() => handleToggleActive(t)}>
                          {t.active ? <Pause size={14} /> : <Play size={14} />}
                        </button>
                        {!wasExecutedToday(t) && (
                          <button className="btn btn-sm btn-primary" onClick={() => handleExecute(t)} style={{ padding: '4px 8px' }}>
                            Ejecutar
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </>
          )}
        </div>
      </div>

      {showForm && (
        <ScheduledTaskForm
          task={editingTask}
          onSave={handleSave}
          onClose={() => { setShowForm(false); setEditingTask(null); }}
        />
      )}
    </>
  );
}
