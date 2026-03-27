import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useTaskStore } from './taskStore'
import type { Priority } from '../types'

describe('taskStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
  })

  describe('优先级功能', () => {
    it('应该创建带有默认优先级(medium)的任务', () => {
      const store = useTaskStore()
      store.addTask('测试任务', 'work')
      expect(store.tasks[0].priority).toBe('medium')
    })

    it('应该创建带有指定优先级(high)的任务', () => {
      const store = useTaskStore()
      store.addTask('高优先级任务', 'work', 'high')
      expect(store.tasks[0].priority).toBe('high')
    })

    it('应该创建带有指定优先级(low)的任务', () => {
      const store = useTaskStore()
      store.addTask('低优先级任务', 'work', 'low')
      expect(store.tasks[0].priority).toBe('low')
    })

    it('应该支持更新任务优先级', () => {
      const store = useTaskStore()
      store.addTask('测试任务', 'work', 'medium')
      const taskId = store.tasks[0].id
      store.updateTask(taskId, { priority: 'high' as Priority })
      expect(store.tasks[0].priority).toBe('high')
    })
  })

  describe('截止日期功能', () => {
    it('应该创建带有截止日期的任务', () => {
      const store = useTaskStore()
      const futureDate = Date.now() + 86400000
      store.addTask('带截止日期的任务', 'work', 'medium', futureDate)
      expect(store.tasks[0].dueDate).toBe(futureDate)
    })

    it('应该识别即将到期的任务(1天内)', () => {
      const store = useTaskStore()
      const futureDate = Date.now() + 43200000
      store.addTask('即将到期的任务', 'work', 'medium', futureDate)
      expect(store.urgentTasks.length).toBe(1)
      expect(store.urgentTasks[0].title).toBe('即将到期的任务')
    })

    it('应该识别已过期的任务', () => {
      const store = useTaskStore()
      const pastDate = Date.now() - 86400000
      store.addTask('已过期的任务', 'work', 'medium', pastDate)
      expect(store.overdueTasks.length).toBe(1)
      expect(store.overdueTasks[0].title).toBe('已过期的任务')
    })

    it('不应该将已完成的任务标记为即将到期或已过期', () => {
      const store = useTaskStore()
      const pastDate = Date.now() - 86400000
      store.addTask('已完成的过期任务', 'work', 'medium', pastDate)
      const taskId = store.tasks[0].id
      store.toggleTask(taskId)
      expect(store.overdueTasks.length).toBe(0)
      expect(store.urgentTasks.length).toBe(0)
    })
  })

  describe('搜索功能', () => {
    beforeEach(() => {
      const store = useTaskStore()
      store.addTask('买牛奶', 'personal')
      store.addTask('写报告', 'work')
      store.addTask('买面包', 'personal')
    })

    it('应该根据关键词搜索匹配的任务', () => {
      const store = useTaskStore()
      store.setSearchKeyword('买')
      expect(store.filteredTasks.length).toBe(2)
      expect(store.filteredTasks.map(t => t.title)).toEqual(expect.arrayContaining(['买牛奶', '买面包']))
    })

    it('搜索应该不区分大小写', () => {
      const store = useTaskStore()
      store.setSearchKeyword('报告')
      expect(store.filteredTasks.length).toBe(1)
      expect(store.filteredTasks[0].title).toBe('写报告')
    })

    it('搜索关键词为空时应该显示所有任务', () => {
      const store = useTaskStore()
      store.setSearchKeyword('')
      expect(store.filteredTasks.length).toBe(3)
    })

    it('没有匹配结果时应该返回空数组', () => {
      const store = useTaskStore()
      store.setSearchKeyword('不存在的任务')
      expect(store.filteredTasks.length).toBe(0)
    })
  })

  describe('批量操作功能', () => {
    beforeEach(() => {
      const store = useTaskStore()
      store.addTask('任务1', 'work')
      store.addTask('任务2', 'work')
      store.addTask('任务3', 'personal')
    })

    it('应该支持选择单个任务', () => {
      const store = useTaskStore()
      const taskId = store.tasks[0].id
      store.toggleSelect(taskId)
      expect(store.selectedIds.has(taskId)).toBe(true)
      expect(store.selectedCount).toBe(1)
      expect(store.hasSelected).toBe(true)
    })

    it('应该支持取消选择任务', () => {
      const store = useTaskStore()
      const taskId = store.tasks[0].id
      store.toggleSelect(taskId)
      store.toggleSelect(taskId)
      expect(store.selectedIds.has(taskId)).toBe(false)
      expect(store.selectedCount).toBe(0)
      expect(store.hasSelected).toBe(false)
    })

    it('应该支持全选所有过滤后的任务', () => {
      const store = useTaskStore()
      store.selectAll()
      expect(store.selectedCount).toBe(3)
    })

    it('应该支持取消全选', () => {
      const store = useTaskStore()
      store.selectAll()
      store.selectAll()
      expect(store.selectedCount).toBe(0)
    })

    it('应该支持批量标记任务为完成', () => {
      const store = useTaskStore()
      store.selectAll()
      store.batchComplete()
      expect(store.completedCount).toBe(3)
      expect(store.selectedCount).toBe(0)
    })

    it('应该支持批量删除任务', () => {
      const store = useTaskStore()
      store.selectAll()
      store.batchDelete()
      expect(store.totalCount).toBe(0)
      expect(store.selectedCount).toBe(0)
    })

    it('删除单个任务时应该从选中列表中移除', () => {
      const store = useTaskStore()
      const taskId = store.tasks[0].id
      store.toggleSelect(taskId)
      store.deleteTask(taskId)
      expect(store.selectedIds.has(taskId)).toBe(false)
      expect(store.totalCount).toBe(2)
    })

    it('应该支持清除所有选择', () => {
      const store = useTaskStore()
      store.selectAll()
      store.clearSelection()
      expect(store.selectedCount).toBe(0)
    })
  })

  describe('过滤与搜索结合', () => {
    beforeEach(() => {
      const store = useTaskStore()
      store.addTask('工作报告', 'work')
      store.addTask('个人计划', 'personal')
      store.addTask('工作会议', 'work')
    })

    it('应该同时支持分类过滤和搜索', () => {
      const store = useTaskStore()
      store.setFilter('work')
      store.setSearchKeyword('报告')
      expect(store.filteredTasks.length).toBe(1)
      expect(store.filteredTasks[0].title).toBe('工作报告')
    })
  })
})
