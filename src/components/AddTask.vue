<script setup lang="ts">
import { ref } from 'vue'
import { ElInput, ElSelect, ElOption, ElButton, ElDatePicker } from 'element-plus'
import type { TaskCategory, TaskPriority } from '../types'

const emit = defineEmits<{
  add: [title: string, category: TaskCategory, priority: TaskPriority, dueDate: number | null]
}>()

const newTitle = ref('')
const newCategory = ref<TaskCategory>('personal')
const newPriority = ref<TaskPriority>('medium')
const newDueDate = ref<Date | null>(null)

function handleAdd() {
  if (newTitle.value.trim()) {
    const dueDateTimestamp = newDueDate.value ? newDueDate.value.getTime() : null
    emit('add', newTitle.value.trim(), newCategory.value, newPriority.value, dueDateTimestamp)
    newTitle.value = ''
    newCategory.value = 'personal'
    newPriority.value = 'medium'
    newDueDate.value = null
  }
}
</script>

<template>
  <div class="add-task-form">
    <el-input
      v-model="newTitle"
      placeholder="添加新任务..."
      class="task-input"
      @keyup.enter="handleAdd"
    />
    <el-select v-model="newCategory" class="category-select">
      <el-option label="工作" value="work" />
      <el-option label="个人" value="personal" />
    </el-select>
    <el-select v-model="newPriority" class="priority-select">
      <el-option label="高优先级" value="high">
        <span class="priority-option">
          <span class="priority-dot high"></span>高
        </span>
      </el-option>
      <el-option label="中优先级" value="medium">
        <span class="priority-option">
          <span class="priority-dot medium"></span>中
        </span>
      </el-option>
      <el-option label="低优先级" value="low">
        <span class="priority-option">
          <span class="priority-dot low"></span>低
        </span>
      </el-option>
    </el-select>
    <el-date-picker
      v-model="newDueDate"
      type="datetime"
      placeholder="截止日期"
      class="due-date-picker"
      :disabled-date="(time: Date) => time.getTime() < Date.now() - 86400000"
    />
    <el-button type="primary" @click="handleAdd">添加</el-button>
  </div>
</template>

<style scoped>
.add-task-form {
  display: flex;
  gap: 12px;
  margin-bottom: 24px;
  flex-wrap: wrap;
}

.task-input {
  flex: 1;
  min-width: 200px;
}

.category-select {
  width: 100px;
}

.priority-select {
  width: 110px;
}

.due-date-picker {
  width: 180px;
}

.priority-option {
  display: flex;
  align-items: center;
  gap: 6px;
}

.priority-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
}

.priority-dot.high {
  background-color: #f56c6c;
}

.priority-dot.medium {
  background-color: #e6a23c;
}

.priority-dot.low {
  background-color: #67c23a;
}
</style>
