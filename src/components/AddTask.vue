<script setup lang="ts">
import { ref } from 'vue'
import { ElInput, ElSelect, ElOption, ElButton, ElDatePicker } from 'element-plus'
import type { TaskCategory, TaskPriority } from '../types'

const emit = defineEmits<{
  add: [title: string, category: TaskCategory, priority: TaskPriority, dueDate: string | null]
}>()

const newTitle = ref('')
const newCategory = ref<TaskCategory>('personal')
const newPriority = ref<TaskPriority>('medium')
const newDueDate = ref<string | null>(null)

function handleAdd() {
  if (newTitle.value.trim()) {
    emit('add', newTitle.value.trim(), newCategory.value, newPriority.value, newDueDate.value)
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
      <el-option label="高优先级" value="high" />
      <el-option label="中优先级" value="medium" />
      <el-option label="低优先级" value="low" />
    </el-select>
    <el-date-picker
      v-model="newDueDate"
      type="datetime"
      placeholder="截止日期"
      class="date-picker"
      value-format="YYYY-MM-DD HH:mm:ss"
      :clearable="true"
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

.date-picker {
  width: 180px;
}

@media (max-width: 768px) {
  .add-task-form {
    flex-direction: column;
  }
  
  .task-input,
  .category-select,
  .priority-select,
  .date-picker {
    width: 100%;
  }
}
</style>
