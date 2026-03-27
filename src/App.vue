<script setup lang="ts">
import { computed } from 'vue'
import { ElRadioGroup, ElRadioButton, ElCard, ElEmpty } from 'element-plus'
import { useTaskStore } from './stores/taskStore'
import AddTask from './components/AddTask.vue'
import TodoItem from './components/TodoItem.vue'
import type { TaskCategory, FilterCategory } from './types'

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

function handleAddTask(title: string, category: TaskCategory) {
  taskStore.addTask(title, category)
}

function handleToggleTask(id: string) {
  taskStore.toggleTask(id)
}

function handleDeleteTask(id: string) {
  taskStore.deleteTask(id)
}

function handleUpdateTask(id: string, title: string, category: TaskCategory) {
  taskStore.updateTask(id, { title, category })
}

function handleFilterChange(value: string | number | boolean | undefined) {
  if (value === 'all' || value === 'work' || value === 'personal') {
    taskStore.setFilter(value)
  }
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

      <div class="task-list">
        <template v-if="taskStore.filteredTasks.length > 0">
          <TodoItem
            v-for="task in taskStore.filteredTasks"
            :key="task.id"
            :task="task"
            @toggle="handleToggleTask"
            @delete="handleDeleteTask"
            @update="handleUpdateTask"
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
  max-width: 640px;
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

.filter-bar {
  margin-bottom: 16px;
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
}
</style>
