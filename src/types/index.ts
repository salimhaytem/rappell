export type TaskPriority = 'urgent' | 'important' | 'later'
export type TaskStatus = 'pending' | 'done' | 'cancelled'
export type ReminderType = 'time' | 'geo'
export type GeoTriggerMode = 'enter' | 'exit' | 'dwell'

export interface Task {
  id: string
  userId: string
  title: string
  body?: string
  voiceUrl?: string
  transcript?: string
  dueDate?: string
  priority: TaskPriority
  category?: string
  status: TaskStatus
  createdAt: string
  updatedAt: string
  subtasks?: Subtask[]
  reminder?: Reminder
}

export interface Subtask {
  id: string
  taskId: string
  title: string
  completed: boolean
  sortOrder: number
}

export interface Reminder {
  id: string
  taskId: string
  type: ReminderType
  triggerTime?: string
  geoPlaceId?: string
  radiusM?: number
  triggerMode?: GeoTriggerMode
}

export interface GeoPlace {
  id: string
  userId: string
  name: string
  address?: string
  latitude: number
  longitude: number
  radiusM: number
}

export type TabName = 'home' | 'agenda' | 'tasks' | 'settings'
