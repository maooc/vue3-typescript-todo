export type TaskCategory = 'work' | 'personal'

export type Priority = 'high' | 'medium' | 'low'

export interface Task {
  id: string
  title: string
  completed: boolean
  category: TaskCategory
  priority: Priority
  dueDate?: number
  createdAt: number
}

export type FilterCategory = 'all' | TaskCategory
