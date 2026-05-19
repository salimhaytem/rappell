import { useState, useEffect, useCallback } from 'react'
import { Task } from '../types'
import * as database from '../services/database'

export function useTasks(userId: string) {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)

  const loadTasks = useCallback(async () => {
    try {
      const result = await database.getTasks(userId)
      setTasks(result)
    } catch (error) {
      console.error('Failed to load tasks:', error)
    } finally {
      setLoading(false)
    }
  }, [userId])

  useEffect(() => {
    loadTasks()
  }, [loadTasks])

  const createTask = useCallback(async (task: Omit<Task, 'createdAt' | 'updatedAt'>) => {
    await database.createTask(task)
    await loadTasks()
  }, [loadTasks])

  const toggleTask = useCallback(async (task: Task) => {
    const newStatus = task.status === 'done' ? 'pending' : 'done'
    await database.updateTaskStatus(task.id, newStatus)
    setTasks((prev) =>
      prev.map((t) => (t.id === task.id ? { ...t, status: newStatus } : t))
    )
  }, [])

  const removeTask = useCallback(async (id: string) => {
    await database.deleteTask(id)
    setTasks((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const getFilteredTasks = useCallback(
    (filter: 'today' | 'week' | 'all') => {
      const now = new Date()
      const today = now.toISOString().split('T')[0]

      const weekEnd = new Date(now)
      weekEnd.setDate(weekEnd.getDate() + 7)
      const weekEndStr = weekEnd.toISOString().split('T')[0]

      switch (filter) {
        case 'today':
          return tasks.filter(
            (t) => t.dueDate && t.dueDate.split('T')[0] === today
          )
        case 'week':
          return tasks.filter(
            (t) =>
              t.dueDate &&
              t.dueDate.split('T')[0] >= today &&
              t.dueDate.split('T')[0] <= weekEndStr
          )
        default:
          return tasks
      }
    },
    [tasks]
  )

  return {
    tasks,
    loading,
    createTask,
    toggleTask,
    removeTask,
    getFilteredTasks,
    refresh: loadTasks,
  }
}
