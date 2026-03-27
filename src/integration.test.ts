import { describe, it, expect, beforeEach } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useTaskStore } from './stores/taskStore'

describe('集成测试：完整功能流程', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
  })

  it('完整工作流测试：创建带优先级和截止日期的任务', () => {
    const store = useTaskStore()
    
    store.addTask('完成项目报告', 'work', 'high', Date.now() + 43200000)
    store.addTask('购买生活用品', 'personal', 'low')
    
    expect(store.totalCount).toBe(2)
    expect(store.urgentTasks.length).toBe(1)
    expect(store.urgentTasks[0].priority).toBe('high')
  })

  it('完整工作流测试：搜索、选择、批量完成', () => {
    const store = useTaskStore()
    
    store.addTask('买牛奶', 'personal', 'medium')
    store.addTask('买面包', 'personal', 'medium')
    store.addTask('写代码', 'work', 'high')
    store.addTask('开会', 'work', 'medium')

    store.setSearchKeyword('买')
    expect(store.filteredTasks.length).toBe(2)
    
    store.selectAll()
    expect(store.selectedCount).toBe(2)
    
    store.batchComplete()
    
    expect(store.completedCount).toBe(2)
    expect(store.totalCount).toBe(4)
  })

  it('完整工作流测试：批量删除', () => {
    const store = useTaskStore()
    
    store.addTask('任务1', 'work')
    store.addTask('任务2', 'work')
    store.addTask('任务3', 'personal')

    store.setFilter('work')
    store.selectAll()
    store.batchDelete()
    
    expect(store.totalCount).toBe(1)
    expect(store.tasks[0].title).toBe('任务3')
  })

  it('边界测试：过滤和搜索结合', () => {
    const store = useTaskStore()
    
    store.addTask('工作任务1', 'work', 'high')
    store.addTask('工作任务2', 'work', 'medium')
    store.addTask('个人任务1', 'personal', 'low')
    store.addTask('个人任务2', 'personal', 'high')

    store.setFilter('work')
    store.setSearchKeyword('任务1')
    
    expect(store.filteredTasks.length).toBe(1)
    expect(store.filteredTasks[0].title).toBe('工作任务1')
  })

  it('持久化测试：localStorage存储', async () => {
    const store1 = useTaskStore()
    store1.addTask('持久化测试任务', 'work', 'high')
    
    await new Promise(resolve => setTimeout(resolve, 10))
    
    const savedData = localStorage.getItem('todo-app-tasks')
    expect(savedData).not.toBeNull()
    
    const pinia2 = createPinia()
    setActivePinia(pinia2)
    const store2 = useTaskStore()
    
    expect(store2.totalCount).toBe(1)
    expect(store2.tasks[0].title).toBe('持久化测试任务')
    expect(store2.tasks[0].priority).toBe('high')
  })

  it('提醒功能测试', () => {
    const store = useTaskStore()
    
    const now = Date.now()
    store.addTask('今天到期', 'work', 'high', now + 1000)
    store.addTask('已过期', 'work', 'medium', now - 1000)
    store.addTask('明天到期', 'work', 'low', now + 100000000)
    
    expect(store.overdueTasks.length).toBe(1)
    expect(store.urgentTasks.length).toBe(1)
  })

  it('编辑任务时更新优先级和截止日期', () => {
    const store = useTaskStore()
    store.addTask('编辑测试', 'work', 'low')
    const taskId = store.tasks[0].id
    
    store.updateTask(taskId, { 
      priority: 'high',
      dueDate: Date.now() + 43200000
    })
    
    expect(store.tasks[0].priority).toBe('high')
    expect(store.urgentTasks.length).toBe(1)
  })
})
