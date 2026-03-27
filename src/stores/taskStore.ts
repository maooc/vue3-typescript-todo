import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import type { Task, TaskCategory, FilterCategory, Priority } from '../types'

const STORAGE_KEY = 'todo-app-tasks'

export const useTaskStore = defineStore('tasks', () => {
  const tasks = ref<Task[]>(loadTasks())
  const filter = ref<FilterCategory>('all')
  const searchKeyword = ref('')
  const selectedIds = ref<Set<string>>(new Set())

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
    if (searchKeyword.value) {
      const keyword = searchKeyword.value.toLowerCase()
      result = result.filter(task => task.title.toLowerCase().includes(keyword))
    }
    return result
  })

  const totalCount = computed(() => tasks.value.length)
  const completedCount = computed(() => tasks.value.filter(t => t.completed).length)
  const selectedCount = computed(() => selectedIds.value.size)

  const hasSelected = computed(() => selectedIds.value.size > 0)

  const urgentTasks = computed(() => {
    const now = Date.now()
    const oneDay = 24 * 60 * 60 * 1000
    return tasks.value.filter(task => {
      if (task.completed || !task.dueDate) return false
      const diff = task.dueDate - now
      return diff > 0 && diff <= oneDay
    })
  })

  const overdueTasks = computed(() => {
    const now = Date.now()
    return tasks.value.filter(task => {
      if (task.completed || !task.dueDate) return false
      return task.dueDate < now
    })
  })

  function generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substring(2)
  }

  function addTask(title: string, category: TaskCategory, priority: Priority = 'medium', dueDate?: number) {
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
    }
    selectedIds.value.delete(id)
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

  function setSearchKeyword(keyword: string) {
    searchKeyword.value = keyword
  }

  function toggleSelect(id: string) {
    if (selectedIds.value.has(id)) {
      selectedIds.value.delete(id)
    } else {
      selectedIds.value.add(id)
    }
  }

  function selectAll() {
    if (selectedIds.value.size === filteredTasks.value.length) {
      selectedIds.value.clear()
    } else {
      selectedIds.value = new Set(filteredTasks.value.map(t => t.id))
    }
  }

  function clearSelection() {
    selectedIds.value.clear()
  }

  function batchComplete() {
    selectedIds.value.forEach(id => {
      const task = tasks.value.find(t => t.id === id)
      if (task) {
        task.completed = true
      }
    })
    selectedIds.value.clear()
  }

  function batchDelete() {
    tasks.value = tasks.value.filter(t => !selectedIds.value.has(t.id))
    selectedIds.value.clear()
  }

  return {
    tasks,
    filter,
    searchKeyword,
    selectedIds,
    filteredTasks,
    totalCount,
    completedCount,
    selectedCount,
    hasSelected,
    urgentTasks,
    overdueTasks,
    addTask,
    deleteTask,
    updateTask,
    toggleTask,
    setFilter,
    setSearchKeyword,
    toggleSelect,
    selectAll,
    clearSelection,
    batchComplete,
    batchDelete
  }
})
