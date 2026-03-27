import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import type { Task, TaskCategory, FilterCategory } from '../types'

const STORAGE_KEY = 'todo-app-tasks'

export const useTaskStore = defineStore('tasks', () => {
  const tasks = ref<Task[]>(loadTasks())
  const filter = ref<FilterCategory>('all')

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
    if (filter.value === 'all') {
      return tasks.value
    }
    return tasks.value.filter(task => task.category === filter.value)
  })

  const totalCount = computed(() => tasks.value.length)
  const completedCount = computed(() => tasks.value.filter(t => t.completed).length)

  function generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substring(2)
  }

  function addTask(title: string, category: TaskCategory) {
    const task: Task = {
      id: generateId(),
      title,
      completed: false,
      category,
      createdAt: Date.now()
    }
    tasks.value.unshift(task)
  }

  function deleteTask(id: string) {
    const index = tasks.value.findIndex(t => t.id === id)
    if (index !== -1) {
      tasks.value.splice(index, 1)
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

  return {
    tasks,
    filter,
    filteredTasks,
    totalCount,
    completedCount,
    addTask,
    deleteTask,
    updateTask,
    toggleTask,
    setFilter
  }
})
