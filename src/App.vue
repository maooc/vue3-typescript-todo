<script setup lang="ts">
import { computed } from 'vue'
import { ElRadioGroup, ElRadioButton, ElCard, ElEmpty, ElInput, ElButton, ElAlert, ElBadge } from 'element-plus'
import { Search } from '@element-plus/icons-vue'
import { useTaskStore } from './stores/taskStore'
import AddTask from './components/AddTask.vue'
import TodoItem from './components/TodoItem.vue'
import type { TaskCategory, TaskPriority } from './types'

const taskStore = useTaskStore()

const filterOptions: { label: string; value: 'all' | TaskCategory }[] = [
  { label: '全部', value: 'all' },
  { label: '工作', value: 'work' },
  { label: '个人', value: 'personal' }
]

const priorityOptions: { label: string; value: 'all' | TaskPriority }[] = [
  { label: '全部优先级', value: 'all' },
  { label: '高', value: 'high' },
  { label: '中', value: 'medium' },
  { label: '低', value: 'low' }
]

const progressPercent = computed(() => {
  if (taskStore.totalCount === 0) return 0
  return Math.round((taskStore.completedCount / taskStore.totalCount) * 100)
})

const allSelected = computed(() => {
  if (taskStore.filteredTasks.length === 0) return false
  return taskStore.filteredTasks.every(task => taskStore.selectedTasks.has(task.id))
})

function handleAddTask(title: string, category: TaskCategory, priority: TaskPriority, dueDate: string | null) {
  taskStore.addTask(title, category, priority, dueDate)
}

function handleToggleTask(id: string) {
  taskStore.toggleTask(id)
}

function handleDeleteTask(id: string) {
  taskStore.deleteTask(id)
}

function handleUpdateTask(id: string, title: string, category: TaskCategory, priority: TaskPriority, dueDate: string | null) {
  taskStore.updateTask(id, { title, category, priority, dueDate })
}

function handleFilterChange(value: string | number | boolean | undefined) {
  if (value === 'all' || value === 'work' || value === 'personal') {
    taskStore.setFilter(value)
  }
}

function handlePriorityFilterChange(value: string | number | boolean | undefined) {
  if (value === 'all' || value === 'high' || value === 'medium' || value === 'low') {
    taskStore.setPriorityFilter(value)
  }
}

function handleSearchChange(value: string) {
  taskStore.setSearchQuery(value)
}

function handleSelectTask(id: string) {
  taskStore.toggleTaskSelection(id)
}

function handleSelectAll() {
  taskStore.selectAllTasks()
}

function handleBatchComplete() {
  taskStore.batchComplete()
}

function handleBatchDelete() {
  taskStore.batchDelete()
}
</script>

<template>
  <div class="app-container">
    <el-card class="main-card">
      <template #header>
        <div class="card-header">
          <h1 class="title">
            待办事项
            <el-badge v-if="taskStore.upcomingTasks.length > 0" :value="taskStore.upcomingTasks.length" class="notification-badge" />
          </h1>
          <div class="stats">
            <span>已完成 {{ taskStore.completedCount }} / {{ taskStore.totalCount }}</span>
            <el-progress 
              :percentage="progressPercent" 
              :stroke-width="8"
              class="progress"
            />
          </div>
        </div>
      </template>

      <!-- 即将到期提醒 -->
      <el-alert
        v-if="taskStore.upcomingTasks.length > 0"
        :title="`有 ${taskStore.upcomingTasks.length} 个任务即将在24小时内到期`"
        type="warning"
        :closable="false"
        show-icon
        class="upcoming-alert"
      />

      <AddTask @add="handleAddTask" />

      <!-- 搜索和筛选栏 -->
      <div class="filter-bar">
        <el-input
          v-model="taskStore.searchQuery"
          placeholder="搜索任务..."
          :prefix-icon="Search"
          class="search-input"
          clearable
          @input="handleSearchChange"
        />
        <div class="filter-options">
          <el-radio-group 
            :model-value="taskStore.filter" 
            @change="handleFilterChange"
            size="small"
          >
            <el-radio-button 
              v-for="option in filterOptions" 
              :key="option.value" 
              :value="option.value"
            >
              {{ option.label }}
            </el-radio-button>
          </el-radio-group>
          <el-radio-group 
            :model-value="taskStore.priorityFilter" 
            @change="handlePriorityFilterChange"
            size="small"
          >
            <el-radio-button 
              v-for="option in priorityOptions" 
              :key="option.value" 
              :value="option.value"
            >
              {{ option.label }}
            </el-radio-button>
          </el-radio-group>
        </div>
      </div>

      <!-- 批量操作栏 -->
      <div v-if="taskStore.filteredTasks.length > 0" class="batch-bar">
        <el-checkbox
          :model-value="allSelected"
          @change="handleSelectAll"
          class="select-all-checkbox"
        >
          全选
        </el-checkbox>
        <span v-if="taskStore.hasSelection" class="selection-info">
          已选择 {{ taskStore.selectedCount }} 项
        </span>
        <div v-if="taskStore.hasSelection" class="batch-actions">
          <el-button size="small" type="success" @click="handleBatchComplete">
            批量完成
          </el-button>
          <el-button size="small" type="danger" @click="handleBatchDelete">
            批量删除
          </el-button>
        </div>
      </div>

      <div class="task-list">
        <template v-if="taskStore.filteredTasks.length > 0">
          <TodoItem
            v-for="task in taskStore.filteredTasks"
            :key="task.id"
            :task="task"
            :selected="taskStore.selectedTasks.has(task.id)"
            @toggle="handleToggleTask"
            @delete="handleDeleteTask"
            @update="handleUpdateTask"
            @select="handleSelectTask"
          />
        </template>
        <el-empty v-else description="暂无任务" />
      </div>
    </el-card>
  </div>
</template>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  min-height: 100vh;
  padding: 20px;
}

.app-container {
  max-width: 800px;
  margin: 0 auto;
}

.main-card {
  border-radius: 12px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}

.title {
  font-size: 24px;
  font-weight: 600;
  color: #333;
  display: flex;
  align-items: center;
  gap: 8px;
}

.notification-badge {
  margin-top: -10px;
}

.stats {
  display: flex;
  align-items: center;
  gap: 12px;
  color: #666;
  font-size: 14px;
}

.progress {
  width: 100px;
}

.upcoming-alert {
  margin-bottom: 16px;
}

.filter-bar {
  margin-bottom: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.search-input {
  max-width: 300px;
}

.filter-options {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.batch-bar {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  background: #f5f7fa;
  border-radius: 8px;
  margin-bottom: 16px;
  flex-wrap: wrap;
}

.select-all-checkbox {
  margin-right: 8px;
}

.selection-info {
  color: #606266;
  font-size: 14px;
}

.batch-actions {
  display: flex;
  gap: 8px;
  margin-left: auto;
}

.task-list {
  min-height: 200px;
}

@media (max-width: 768px) {
  body {
    padding: 12px;
  }

  .card-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .stats {
    width: 100%;
  }

  .progress {
    flex: 1;
  }

  .filter-options {
    flex-direction: column;
  }

  .search-input {
    max-width: 100%;
  }

  .batch-bar {
    flex-direction: column;
    align-items: flex-start;
  }

  .batch-actions {
    margin-left: 0;
    width: 100%;
  }
}
</style>
