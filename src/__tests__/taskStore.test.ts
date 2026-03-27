import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useTaskStore } from '../stores/taskStore'
import type { Task } from '../types'

describe('TaskStore - 新功能测试', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
  })

  describe('优先级功能', () => {
    it('应该能够创建带有高优先级的任务', () => {
      const store = useTaskStore()
      store.addTask('高优先级任务', 'work', 'high', null)
      
      expect(store.tasks.length).toBe(1)
      expect(store.tasks[0].priority).toBe('high')
    })

    it('应该能够创建带有中优先级的任务', () => {
      const store = useTaskStore()
      store.addTask('中优先级任务', 'work', 'medium', null)
      
      expect(store.tasks[0].priority).toBe('medium')
    })

    it('应该能够创建带有低优先级的任务', () => {
      const store = useTaskStore()
      store.addTask('低优先级任务', 'work', 'low', null)
      
      expect(store.tasks[0].priority).toBe('low')
    })

    it('默认优先级应该是中', () => {
      const store = useTaskStore()
      store.addTask('默认任务', 'work')
      
      expect(store.tasks[0].priority).toBe('medium')
    })

    it('应该能够更新任务的优先级', () => {
      const store = useTaskStore()
      store.addTask('测试任务', 'work', 'low', null)
      
      store.updateTask(store.tasks[0].id, { priority: 'high' })
      
      expect(store.tasks[0].priority).toBe('high')
    })
  })

  describe('截止日期功能', () => {
    it('应该能够创建带有截止日期的任务', () => {
      const store = useTaskStore()
      const dueDate = Date.now() + 86400000
      store.addTask('有截止日期的任务', 'work', 'medium', dueDate)
      
      expect(store.tasks[0].dueDate).toBe(dueDate)
    })

    it('应该能够创建没有截止日期的任务', () => {
      const store = useTaskStore()
      store.addTask('无截止日期任务', 'work', 'medium', null)
      
      expect(store.tasks[0].dueDate).toBeNull()
    })

    it('应该能够更新任务的截止日期', () => {
      const store = useTaskStore()
      const newDueDate = Date.now() + 172800000
      store.addTask('测试任务', 'work', 'medium', null)
      
      store.updateTask(store.tasks[0].id, { dueDate: newDueDate })
      
      expect(store.tasks[0].dueDate).toBe(newDueDate)
    })

    it('应该正确判断已过期的截止日期', () => {
      const store = useTaskStore()
      const pastDate = Date.now() - 86400000
      
      const status = store.getDueDateStatus(pastDate)
      
      expect(status).toBe('overdue')
    })

    it('应该正确判断即将到期的截止日期', () => {
      const store = useTaskStore()
      const nearFuture = Date.now() + 3600000
      
      const status = store.getDueDateStatus(nearFuture)
      
      expect(status).toBe('urgent')
    })

    it('应该正确判断正常的截止日期', () => {
      const store = useTaskStore()
      const futureDate = Date.now() + 172800000
      
      const status = store.getDueDateStatus(futureDate)
      
      expect(status).toBe('normal')
    })

    it('没有截止日期时应该返回 normal', () => {
      const store = useTaskStore()
      
      const status = store.getDueDateStatus(null)
      
      expect(status).toBe('normal')
    })
  })

  describe('搜索功能', () => {
    beforeEach(() => {
      const store = useTaskStore()
      store.addTask('完成项目报告', 'work', 'high', null)
      store.addTask('购买日用品', 'personal', 'low', null)
      store.addTask('完成代码审查', 'work', 'medium', null)
      store.addTask('预约医生', 'personal', 'high', null)
    })

    it('应该能够搜索任务标题', () => {
      const store = useTaskStore()
      store.setSearchQuery('完成')
      
      expect(store.filteredTasks.length).toBe(2)
      expect(store.filteredTasks.every((t: Task) => t.title.includes('完成'))).toBe(true)
    })

    it('搜索应该是大小写不敏感的', () => {
      const store = useTaskStore()
      store.setSearchQuery('项目')
      
      expect(store.filteredTasks.length).toBe(1)
      expect(store.filteredTasks[0].title).toBe('完成项目报告')
    })

    it('空搜索应该返回所有任务', () => {
      const store = useTaskStore()
      store.setSearchQuery('')
      
      expect(store.filteredTasks.length).toBe(4)
    })

    it('搜索应该与分类筛选同时工作', () => {
      const store = useTaskStore()
      store.setFilter('work')
      store.setSearchQuery('完成')
      
      expect(store.filteredTasks.length).toBe(2)
      expect(store.filteredTasks.every((t: Task) => t.category === 'work' && t.title.includes('完成'))).toBe(true)
    })

    it('没有匹配结果时应该返回空数组', () => {
      const store = useTaskStore()
      store.setSearchQuery('不存在的任务')
      
      expect(store.filteredTasks.length).toBe(0)
    })
  })

  describe('批量操作功能', () => {
    beforeEach(() => {
      const store = useTaskStore()
      store.addTask('任务1', 'work', 'high', null)
      store.addTask('任务2', 'work', 'medium', null)
      store.addTask('任务3', 'personal', 'low', null)
    })

    it('应该能够选择单个任务', () => {
      const store = useTaskStore()
      const taskId = store.tasks[0].id
      store.toggleSelectTask(taskId)
      
      expect(store.isTaskSelected(taskId)).toBe(true)
      expect(store.hasSelected).toBe(true)
    })

    it('应该能够取消选择任务', () => {
      const store = useTaskStore()
      const taskId = store.tasks[0].id
      store.toggleSelectTask(taskId)
      store.toggleSelectTask(taskId)
      
      expect(store.isTaskSelected(taskId)).toBe(false)
      expect(store.hasSelected).toBe(false)
    })

    it('应该能够全选', () => {
      const store = useTaskStore()
      store.toggleSelectAll()
      
      expect(store.isAllSelected).toBe(true)
      expect(store.selectedTaskIds.size).toBe(3)
    })

    it('应该能够取消全选', () => {
      const store = useTaskStore()
      store.toggleSelectAll()
      store.toggleSelectAll()
      
      expect(store.isAllSelected).toBe(false)
      expect(store.selectedTaskIds.size).toBe(0)
    })

    it('应该能够批量标记完成', () => {
      const store = useTaskStore()
      const taskIds = store.tasks.map((t: Task) => t.id)
      taskIds.forEach((id: string) => store.toggleSelectTask(id))
      store.batchComplete()
      
      expect(store.tasks.every((t: Task) => t.completed)).toBe(true)
      expect(store.selectedTaskIds.size).toBe(0)
    })

    it('应该能够批量删除', () => {
      const store = useTaskStore()
      const taskIds = store.tasks.slice(0, 2).map((t: Task) => t.id)
      taskIds.forEach((id: string) => store.toggleSelectTask(id))
      store.batchDelete()
      
      expect(store.tasks.length).toBe(1)
      expect(store.selectedTaskIds.size).toBe(0)
    })

    it('批量删除后应该清除选择', () => {
      const store = useTaskStore()
      store.toggleSelectTask(store.tasks[0].id)
      store.toggleSelectTask(store.tasks[1].id)
      store.batchDelete()
      
      expect(store.hasSelected).toBe(false)
    })

    it('批量完成后应该清除选择', () => {
      const store = useTaskStore()
      store.toggleSelectTask(store.tasks[0].id)
      store.batchComplete()
      
      expect(store.hasSelected).toBe(false)
    })

    it('isAllSelected 应该正确反映部分选择状态', () => {
      const store = useTaskStore()
      store.toggleSelectTask(store.tasks[0].id)
      
      expect(store.isAllSelected).toBe(false)
      expect(store.hasSelected).toBe(true)
    })

    it('clearSelection 应该清除所有选择', () => {
      const store = useTaskStore()
      store.toggleSelectAll()
      store.clearSelection()
      
      expect(store.selectedTaskIds.size).toBe(0)
      expect(store.hasSelected).toBe(false)
    })
  })

  describe('数据持久化', () => {
    it('任务应该保存到 localStorage', async () => {
      const store = useTaskStore()
      store.addTask('持久化测试', 'work', 'high', Date.now() + 86400000)
      
      await new Promise<void>(resolve => setTimeout(resolve, 100))
      
      const saved = JSON.parse(localStorage.getItem('todo-app-tasks') || '[]')
      expect(saved.length).toBe(1)
      expect(saved[0].priority).toBe('high')
      expect(saved[0].dueDate).toBeTruthy()
    })
  })
})
