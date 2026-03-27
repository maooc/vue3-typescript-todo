<script setup lang="ts">
import { computed } from 'vue'
import { ElRadioGroup, ElRadioButton, ElCard, ElEmpty, ElInput, ElCheckbox, ElButton, ElMessage, ElTag } from 'element-plus'
import { Search } from '@element-plus/icons-vue'
import { useTaskStore } from './stores/taskStore'
import AddTask from './components/AddTask.vue'
import TodoItem from './components/TodoItem.vue'
import type { TaskCategory, FilterCategory, Priority } from './types'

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

const isAllSelected = computed(() => {
  return taskStore.filteredTasks.length > 0 && 
    taskStore.selectedCount === taskStore.filteredTasks.length
})

function handleAddTask(title: string, category: TaskCategory, priority: Priority, dueDate?: number) {
  taskStore.addTask(title, category, priority, dueDate)
  ElMessage.success('任务添加成功')
}

function handleToggleTask(id: string) {
  taskStore.toggleTask(id)
}

function handleDeleteTask(id: string) {
  taskStore.deleteTask(id)
  ElMessage.success('任务已删除')
}

function handleUpdateTask(id: string, title: string, category: TaskCategory, priority: Priority, dueDate?: number) {
  taskStore.updateTask(id, { title, category, priority, dueDate })
  ElMessage.success('任务已更新')
}

function handleFilterChange(value: string | number | boolean | undefined) {
  if (value === 'all' || value === 'work' || value === 'personal') {
    taskStore.setFilter(value)
  }
}

function handleSearch(value: string) {
  taskStore.setSearchKeyword(value)
}

function handleSelectTask(id: string) {
  taskStore.toggleSelect(id)
}

function handleSelectAll() {
  taskStore.selectAll()
}

function handleBatchComplete() {
  taskStore.batchComplete()
  ElMessage.success('已批量标记完成')
}

function handleBatchDelete() {
  taskStore.batchDelete()
  ElMessage.success('已批量删除')
}

function handleClearSelection() {
  taskStore.clearSelection()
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

      <div class="reminder-bar" v-if="taskStore.urgentTasks.length > 0 || taskStore.overdueTasks.length > 0">
        <el-tag v-if="taskStore.overdueTasks.length > 0" type="danger" class="reminder-tag">
          过期任务：{{ taskStore.overdueTasks.length }} 个
        </el-tag>
        <el-tag v-if="taskStore.urgentTasks.length > 0" type="warning" class="reminder-tag">
          即将到期：{{ taskStore.urgentTasks.length }} 个
        </el-tag>
      </div>

      <AddTask @add="handleAddTask" />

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
        <el-input
          v-model="taskStore.searchKeyword"
          :prefix-icon="Search"
          placeholder="搜索任务..."
          class="search-input"
          clearable
          @input="handleSearch"
        />
      </div>

      <div class="batch-bar" v-if="taskStore.filteredTasks.length > 0">
        <el-checkbox
          :model-value="isAllSelected"
          @change="handleSelectAll"
          class="select-all-checkbox"
        >
          全选
        </el-checkbox>
        <span class="selected-count" v-if="taskStore.hasSelected">
          已选择 {{ taskStore.selectedCount }} 项
        </span>
        <div class="batch-actions" v-if="taskStore.hasSelected">
          <el-button size="small" type="primary" @click="handleBatchComplete">
            标记完成
          </el-button>
          <el-button size="small" type="danger" @click="handleBatchDelete">
            删除
          </el-button>
          <el-button size="small" @click="handleClearSelection">
            取消选择
          </el-button>
        </div>
      </div>

      <div class="task-list">
        <template v-if="taskStore.filteredTasks.length > 0">
          <TodoItem
            v-for="task in taskStore.filteredTasks"
            :key="task.id"
            :task="task"
            :selected="taskStore.selectedIds.has(task.id)"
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
  max-width: 720px;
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

.reminder-bar {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
  flex-wrap: wrap;
}

.reminder-tag {
  cursor: pointer;
}

.filter-bar {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
  flex-wrap: wrap;
  align-items: center;
}

.search-input {
  width: 200px;
}

.batch-bar {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 12px;
  background: #f5f7fa;
  border-radius: 8px;
  margin-bottom: 16px;
  flex-wrap: wrap;
}

.selected-count {
  font-size: 14px;
  color: #409eff;
}

.batch-actions {
  display: flex;
  gap: 8px;
  margin-left: auto;
}

.task-list {
  min-height: 200px;
}

@media (max-width: 480px) {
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

  .filter-bar {
    flex-direction: column;
    align-items: stretch;
  }

  .search-input {
    width: 100%;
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
