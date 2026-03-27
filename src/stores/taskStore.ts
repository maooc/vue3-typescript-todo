import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import type { Task, TaskCategory, TaskPriority, FilterCategory } from '../types'

const STORAGE_KEY = 'todo-app-tasks'

export const useTaskStore = defineStore('tasks', () => {
  const tasks = ref<Task[]>(loadTasks())
  const filter = ref<FilterCategory>('all')
  const priorityFilter = ref<'all' | TaskPriority>('all')
  const searchQuery = ref('')
  const selectedTasks = ref<Set<string>>(new Set())

  function loadTasks(): Task[] {
    const data = localStorage.getItem(STORAGE_KEY)
    if (data) {
      try {
        const parsed = JSON.parse(data)
        return parsed.map((task: any) => ({
          ...task,
          priority: task.priority || 'medium',
          dueDate: task.dueDate || null
        }))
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

    // 分类筛选
    if (filter.value !== 'all') {
      result = result.filter(task => task.category === filter.value)
    }

    // 优先级筛选
    if (priorityFilter.value !== 'all') {
      result = result.filter(task => task.priority === priorityFilter.value)
    }

    // 搜索筛选
    if (searchQuery.value.trim()) {
      const query = searchQuery.value.toLowerCase().trim()
      result = result.filter(task => task.title.toLowerCase().includes(query))
    }

    return result
  })

  const totalCount = computed(() => tasks.value.length)
  const completedCount = computed(() => tasks.value.filter(t => t.completed).length)

  // 获取即将到期的任务（24小时内）
  const upcomingTasks = computed(() => {
    const now = new Date()
    const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000)
    return tasks.value.filter(task => {
      if (task.completed || !task.dueDate) return false
      const due = new Date(task.dueDate)
      return due <= tomorrow && due >= now
    })
  })

  function generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substring(2)
  }

  function addTask(title: string, category: TaskCategory, priority: TaskPriority = 'medium', dueDate: string | null = null) {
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
    selectedTasks.value.delete(id)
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

  function setPriorityFilter(newFilter: 'all' | TaskPriority) {
    priorityFilter.value = newFilter
  }

  function setSearchQuery(query: string) {
    searchQuery.value = query
  }

  // 批量操作
  function toggleTaskSelection(id: string) {
    if (selectedTasks.value.has(id)) {
      selectedTasks.value.delete(id)
    } else {
      selectedTasks.value.add(id)
    }
  }

  function selectAllTasks() {
    const allIds = filteredTasks.value.map(t => t.id)
    const allSelected = allIds.every(id => selectedTasks.value.has(id))
    if (allSelected) {
      allIds.forEach(id => selectedTasks.value.delete(id))
    } else {
      allIds.forEach(id => selectedTasks.value.add(id))
    }
  }

  function clearSelection() {
    selectedTasks.value.clear()
  }

  function batchComplete() {
    selectedTasks.value.forEach(id => {
      const task = tasks.value.find(t => t.id === id)
      if (task) {
        task.completed = true
      }
    })
    clearSelection()
  }

  function batchDelete() {
    tasks.value = tasks.value.filter(t => !selectedTasks.value.has(t.id))
    clearSelection()
  }

  const hasSelection = computed(() => selectedTasks.value.size > 0)
  const selectedCount = computed(() => selectedTasks.value.size)

  return {
    tasks,
    filter,
    priorityFilter,
    searchQuery,
    selectedTasks,
    filteredTasks,
    totalCount,
    completedCount,
    upcomingTasks,
    hasSelection,
    selectedCount,
    addTask,
    deleteTask,
    updateTask,
    toggleTask,
    setFilter,
    setPriorityFilter,
    setSearchQuery,
    toggleTaskSelection,
    selectAllTasks,
    clearSelection,
    batchComplete,
    batchDelete
  }
})