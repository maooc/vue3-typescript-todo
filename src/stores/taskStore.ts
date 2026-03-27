import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import type { Task, TaskCategory, TaskPriority, FilterCategory } from '../types'

const STORAGE_KEY = 'todo-app-tasks'

export const useTaskStore = defineStore('tasks', () => {
  const tasks = ref<Task[]>(loadTasks())
  const filter = ref<FilterCategory>('all')
  const searchQuery = ref('')
  const selectedTaskIds = ref<Set<string>>(new Set())

  function loadTasks(): Task[] {
    const data = localStorage.getItem(STORAGE_KEY)
    if (data) {
      try {
        return JSON.parse(data)
      } catch {
        return []
      }
    }
    return []
  }

  function saveTasks() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks.value))
  }

  watch(tasks, saveTasks, { deep: true })

  const filteredTasks = computed(() => {
    let result = tasks.value

    if (filter.value !== 'all') {
      result = result.filter(task => task.category === filter.value)
    }

    if (searchQuery.value.trim()) {
      const query = searchQuery.value.toLowerCase().trim()
      result = result.filter(task => task.title.toLowerCase().includes(query))
    }

    return result
  })

  const totalCount = computed(() => tasks.value.length)
  const completedCount = computed(() => tasks.value.filter(t => t.completed).length)

  const isAllSelected = computed(() => {
    return filteredTasks.value.length > 0 && 
           filteredTasks.value.every(task => selectedTaskIds.value.has(task.id))
  })

  const hasSelected = computed(() => selectedTaskIds.value.size > 0)

  function generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substring(2)
  }

  function addTask(
    title: string, 
    category: TaskCategory, 
    priority: TaskPriority = 'medium',
    dueDate: number | null = null
  ) {
    const task: Task = {
      id: generateId(),
      title,
      completed: false,
      category,
      priority,
      dueDate,
      createdAt: Date.now()
    }
    tasks.value.unshift(task)
  }

  function deleteTask(id: string) {
    const index = tasks.value.findIndex(t => t.id === id)
    if (index !== -1) {
      tasks.value.splice(index, 1)
      selectedTaskIds.value.delete(id)
    }
  }

  function updateTask(id: string, updates: Partial<Omit<Task, 'id' | 'createdAt'>>) {
    const task = tasks.value.find(t => t.id === id)
    if (task) {
      Object.assign(task, updates)
    }
  }

  function toggleTask(id: string) {
    const task = tasks.value.find(t => t.id === id)
    if (task) {
      task.completed = !task.completed
    }
  }

  function setFilter(newFilter: FilterCategory) {
    filter.value = newFilter
  }

  function setSearchQuery(query: string) {
    searchQuery.value = query
  }

  function toggleSelectTask(id: string) {
    if (selectedTaskIds.value.has(id)) {
      selectedTaskIds.value.delete(id)
    } else {
      selectedTaskIds.value.add(id)
    }
  }

  function toggleSelectAll() {
    if (isAllSelected.value) {
      selectedTaskIds.value.clear()
    } else {
      filteredTasks.value.forEach(task => {
        selectedTaskIds.value.add(task.id)
      })
    }
  }

  function clearSelection() {
    selectedTaskIds.value.clear()
  }

  function batchComplete() {
    selectedTaskIds.value.forEach(id => {
      const task = tasks.value.find(t => t.id === id)
      if (task && !task.completed) {
        task.completed = true
      }
    })
    selectedTaskIds.value.clear()
  }

  function batchDelete() {
    tasks.value = tasks.value.filter(task => !selectedTaskIds.value.has(task.id))
    selectedTaskIds.value.clear()
  }

  function isTaskSelected(id: string): boolean {
    return selectedTaskIds.value.has(id)
  }

  function getDueDateStatus(dueDate: number | null): 'overdue' | 'urgent' | 'normal' {
    if (!dueDate) return 'normal'
    
    const now = Date.now()
    const oneDayMs = 24 * 60 * 60 * 1000
    const diff = dueDate - now
    
    if (diff < 0) return 'overdue'
    if (diff < oneDayMs) return 'urgent'
    return 'normal'
  }

  return {
    tasks,
    filter,
    searchQuery,
    selectedTaskIds,
    filteredTasks,
    totalCount,
    completedCount,
    isAllSelected,
    hasSelected,
    addTask,
    deleteTask,
    updateTask,
    toggleTask,
    setFilter,
    setSearchQuery,
    toggleSelectTask,
    toggleSelectAll,
    clearSelection,
    batchComplete,
    batchDelete,
    isTaskSelected,
    getDueDateStatus
  }
})
