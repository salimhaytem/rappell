import * as SQLite from 'expo-sqlite'
import { Task, Subtask, Reminder, GeoPlace } from '../types'

let db: SQLite.SQLiteDatabase

export async function initDatabase(): Promise<void> {
  db = await SQLite.openDatabaseAsync('rappell.db')

  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS tasks (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      title TEXT NOT NULL,
      body TEXT,
      voice_url TEXT,
      transcript TEXT,
      due_date TEXT,
      priority TEXT CHECK(priority IN ('urgent','important','later')) DEFAULT 'later',
      category TEXT,
      status TEXT CHECK(status IN ('pending','done','cancelled')) DEFAULT 'pending',
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS subtasks (
      id TEXT PRIMARY KEY,
      task_id TEXT NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      completed INTEGER DEFAULT 0,
      sort_order INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS reminders (
      id TEXT PRIMARY KEY,
      task_id TEXT NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
      type TEXT CHECK(type IN ('time','geo')) NOT NULL,
      trigger_time TEXT,
      geo_place_id TEXT,
      radius_m INTEGER,
      trigger_mode TEXT CHECK(trigger_mode IN ('enter','exit','dwell'))
    );

    CREATE TABLE IF NOT EXISTS geo_places (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      name TEXT NOT NULL,
      address TEXT,
      latitude REAL NOT NULL,
      longitude REAL NOT NULL,
      radius_m INTEGER DEFAULT 200
    );
  `)
}

export async function getTasks(userId: string): Promise<Task[]> {
  const rows = await db.getAllAsync<Record<string, any>>(
    'SELECT * FROM tasks WHERE user_id = ? ORDER BY created_at DESC',
    [userId]
  )
  return rows.map(mapToTask)
}

export async function createTask(task: Omit<Task, 'createdAt' | 'updatedAt'>): Promise<void> {
  await db.runAsync(
    `INSERT INTO tasks (id, user_id, title, body, voice_url, transcript, due_date, priority, category, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [task.id, task.userId, task.title, task.body ?? null, task.voiceUrl ?? null, task.transcript ?? null, task.dueDate ?? null, task.priority, task.category ?? null, task.status]
  )
}

export async function updateTaskStatus(id: string, status: Task['status']): Promise<void> {
  await db.runAsync(
    "UPDATE tasks SET status = ?, updated_at = datetime('now') WHERE id = ?",
    [status, id]
  )
}

export async function deleteTask(id: string): Promise<void> {
  await db.runAsync('DELETE FROM tasks WHERE id = ?', [id])
}

export async function getSubtasks(taskId: string): Promise<Subtask[]> {
  const rows = await db.getAllAsync<Record<string, any>>(
    'SELECT * FROM subtasks WHERE task_id = ? ORDER BY sort_order ASC',
    [taskId]
  )
  return rows.map(mapToSubtask)
}

export async function createSubtask(subtask: Omit<Subtask, 'sortOrder'> & { sortOrder?: number }): Promise<void> {
  await db.runAsync(
    'INSERT INTO subtasks (id, task_id, title, completed, sort_order) VALUES (?, ?, ?, ?, ?)',
    [subtask.id, subtask.taskId, subtask.title, subtask.completed ? 1 : 0, subtask.sortOrder ?? 0]
  )
}

export async function toggleSubtask(id: string, completed: boolean): Promise<void> {
  await db.runAsync(
    'UPDATE subtasks SET completed = ? WHERE id = ?',
    [completed ? 1 : 0, id]
  )
}

export async function deleteSubtask(id: string): Promise<void> {
  await db.runAsync('DELETE FROM subtasks WHERE id = ?', [id])
}

function mapToSubtask(row: Record<string, any>): Subtask {
  return {
    id: row.id,
    taskId: row.task_id,
    title: row.title,
    completed: row.completed === 1,
    sortOrder: row.sort_order,
  }
}

function mapToTask(row: Record<string, any>): Task {
  return {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    body: row.body,
    voiceUrl: row.voice_url,
    transcript: row.transcript,
    dueDate: row.due_date,
    priority: row.priority,
    category: row.category,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}
