import { describe, it, expect, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import TodoItem from './TodoItem.vue'
import type { Task } from '../types'

describe('TodoItem.vue', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  const createTask = (overrides: Partial<Task> = {}): Task => ({
    id: 'test-id',
    title: '测试任务',
    completed: false,
    category: 'work',
    priority: 'medium',
    createdAt: Date.now(),
    ...overrides
  })

  it('应该显示正确显示优先级颜色标识', () => {
    const task = createTask({ priority: 'high' })
    const wrapper = mount(TodoItem, {
      props: { task }
    })
    const priorityIndicator = wrapper.find('.priority-indicator')
    expect(priorityIndicator.exists()).toBe(true)
    expect(priorityIndicator.attributes('style')).toContain('background-color')
  })

  it('应该显示优先级标签', () => {
    const task = createTask({ priority: 'high' })
    const wrapper = mount(TodoItem, {
      props: { task }
    })
    expect(wrapper.text()).toContain('高')
  })

  it('不同优先级显示不同标签', () => {
    const highTask = createTask({ priority: 'high' })
    const lowTask = createTask({ priority: 'low' })
    
    const wrapperHigh = mount(TodoItem, { props: { task: highTask } })
    const wrapperLow = mount(TodoItem, { props: { task: lowTask } })
    
    expect(wrapperHigh.text()).toContain('高')
    expect(wrapperLow.text()).toContain('低')
  })

  it('应该显示截止日期', () => {
    const task = createTask({ dueDate: Date.now() + 86400000 })
    const wrapper = mount(TodoItem, {
      props: { task }
    })
    expect(wrapper.find('.due-date').exists()).toBe(true)
  })

  it('即将到期的任务显示警告标识', () => {
    const task = createTask({ dueDate: Date.now() + 43200000 })
    const wrapper = mount(TodoItem, {
      props: { task }
    })
    expect(wrapper.find('.due-date.urgent').exists()).toBe(true)
  })

  it('已过期的任务显示危险标识', () => {
    const task = createTask({ dueDate: Date.now() - 86400000 })
    const wrapper = mount(TodoItem, {
      props: { task }
    })
    expect(wrapper.find('.due-date.overdue').exists()).toBe(true)
  })

  it('选中状态下的视觉标识', () => {
    const task = createTask()
    const wrapper = mount(TodoItem, {
      props: { task, selected: true }
    })
    expect(wrapper.find('.task-item.selected').exists()).toBe(true)
  })

  it('点击选择框应该触发select事件', async () => {
    const task = createTask()
    const wrapper = mount(TodoItem, {
      props: { task }
    })
    const selectCheckbox = wrapper.findComponent({ name: 'ElCheckbox' })
    await selectCheckbox.vm.$emit('change')
    expect(wrapper.emitted('select')).toBeTruthy()
  })

  it('完成状态下显示删除线', () => {
    const task = createTask({ completed: true })
    const wrapper = mount(TodoItem, {
      props: { task }
    })
    expect(wrapper.find('.task-item.completed').exists()).toBe(true)
  })
})
