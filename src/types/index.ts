export type TaskCategory = 'work' | 'personal'
export type TaskPriority = 'high' | 'medium' | 'low'

export interface Task {
  id: string
  title: string
  completed: boolean
  category: TaskCategory
  priority: TaskPriority
  dueDate: string | null
  createdAt: number
}

export type FilterCategory = 'all' | TaskCategory
export type FilterPriority = 'all' | TaskPriority