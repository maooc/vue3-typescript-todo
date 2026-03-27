<script setup lang="ts">
import { computed } from 'vue'
import { ElRadioGroup, ElRadioButton, ElCard, ElEmpty, ElInput, ElButton, ElCheckbox, ElPopconfirm } from 'element-plus'
import { Search } from '@element-plus/icons-vue'
import { useTaskStore } from './stores/taskStore'
import AddTask from './components/AddTask.vue'
import TodoItem from './components/TodoItem.vue'
import type { TaskCategory, FilterCategory, TaskPriority } from './types'

const taskStore = useTaskStore()

const filterOptions: { label: string; value: FilterCategory }[] = [
  { label: '全部', value: 'all' },
  { label: '工作', value: 'work' },
  { label: '个人', value: 'personal' }
]

const progressPercent = computed(() => {
  if (taskStore.totalCount === 0) return 0
  return Math.round((taskStore.completedCount / taskStore.totalCount) * 100)
})

function handleAddTask(title: string, category: TaskCategory, priority: TaskPriority, dueDate: number | null) {
  taskStore.addTask(title, category, priority, dueDate)
}

function handleToggleTask(id: string) {
  taskStore.toggleTask(id)
}

function handleDeleteTask(id: string) {
  taskStore.deleteTask(id)
}

function handleUpdateTask(id: string, title: string, category: TaskCategory, priority: TaskPriority, dueDate: number | null) {
  taskStore.updateTask(id, { title, category, priority, dueDate })
}

function handleFilterChange(value: string | number | boolean | undefined) {
  if (value === 'all' || value === 'work' || value === 'personal') {
    taskStore.setFilter(value)
  }
}

function handleSearchChange(value: string) {
  taskStore.setSearchQuery(value)
}

function handleSelectTask(id: string) {
  taskStore.toggleSelectTask(id)
}

function handleSelectAll() {
  taskStore.toggleSelectAll()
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
          <h1 class="title">待办事项</h1>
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

      <AddTask @add="handleAddTask" />

      <div class="toolbar">
        <div class="search-bar">
          <el-input
            :model-value="taskStore.searchQuery"
            placeholder="搜索任务..."
            :prefix-icon="Search"
            clearable
            @input="handleSearchChange"
            class="search-input"
          />
        </div>
        
        <div class="filter-bar">
          <el-radio-group 
            :model-value="taskStore.filter" 
            @change="handleFilterChange"
          >
            <el-radio-button 
              v-for="option in filterOptions" 
              :key="option.value" 
              :value="option.value"
            >
              {{ option.label }}
            </el-radio-button>
          </el-radio-group>
        </div>
      </div>

      <div v-if="taskStore.filteredTasks.length > 0" class="batch-actions">
        <div class="select-all">
          <el-checkbox
            :model-value="taskStore.isAllSelected"
            :indeterminate="taskStore.hasSelected && !taskStore.isAllSelected"
            @change="handleSelectAll"
          >
            全选
          </el-checkbox>
          <span v-if="taskStore.hasSelected" class="selected-count">
            已选择 {{ taskStore.selectedTaskIds.size }} 项
          </span>
        </div>
        <div v-if="taskStore.hasSelected" class="batch-buttons">
          <el-button size="small" type="success" @click="handleBatchComplete">
            批量完成
          </el-button>
          <el-popconfirm
            title="确定要删除选中的任务吗？"
            @confirm="handleBatchDelete"
          >
            <template #reference>
              <el-button size="small" type="danger">批量删除</el-button>
            </template>
          </el-popconfirm>
        </div>
      </div>

      <div class="task-list">
        <template v-if="taskStore.filteredTasks.length > 0">
          <TodoItem
            v-for="task in taskStore.filteredTasks"
            :key="task.id"
            :task="task"
            :selected="taskStore.isTaskSelected(task.id)"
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

.toolbar {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
  flex-wrap: wrap;
}

.search-bar {
  flex: 1;
  min-width: 200px;
}

.search-input {
  width: 100%;
}

.filter-bar {
  flex-shrink: 0;
}

.batch-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: #f5f7fa;
  border-radius: 8px;
  margin-bottom: 12px;
}

.select-all {
  display: flex;
  align-items: center;
  gap: 12px;
}

.selected-count {
  color: #909399;
  font-size: 13px;
}

.batch-buttons {
  display: flex;
  gap: 8px;
}

.task-list {
  min-height: 200px;
}

@media (max-width: 600px) {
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

  .toolbar {
    flex-direction: column;
  }

  .search-bar {
    width: 100%;
  }

  .filter-bar {
    width: 100%;
  }

  .filter-bar .el-radio-group {
    width: 100%;
    display: flex;
  }

  .filter-bar .el-radio-button {
    flex: 1;
  }

  .batch-actions {
    flex-direction: column;
    gap: 12px;
    align-items: flex-start;
  }

  .batch-buttons {
    width: 100%;
  }

  .batch-buttons .el-button {
    flex: 1;
  }
}
</style>
