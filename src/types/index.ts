export type TaskCategory = 'work' | 'personal'

export interface Task {
  id: string
  title: string
  completed: boolean
  category: TaskCategory
  createdAt: number
}

export type FilterCategory = 'all' | TaskCategory
