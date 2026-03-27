<script setup lang="ts">
import { ref } from 'vue'
import { ElInput, ElSelect, ElOption, ElButton, ElDatePicker } from 'element-plus'
import type { TaskCategory, Priority } from '../types'

const emit = defineEmits<{
  add: [title: string, category: TaskCategory, priority: Priority, dueDate?: number]
}>()

const newTitle = ref('')
const newCategory = ref<TaskCategory>('personal')
const newPriority = ref<Priority>('medium')
const newDueDate = ref<Date | null>(null)

function handleAdd() {
  if (newTitle.value.trim()) {
    emit(
      'add',
      newTitle.value.trim(),
      newCategory.value,
      newPriority.value,
      newDueDate.value?.getTime()
    )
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
      <el-option label="高" value="high" />
      <el-option label="中" value="medium" />
      <el-option label="低" value="low" />
    </el-select>
    <el-date-picker
      v-model="newDueDate"
      type="date"
      placeholder="截止日期"
      class="date-picker"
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
  min-width: 180px;
}

.category-select,
.priority-select {
  width: 100px;
}

.date-picker {
  width: 140px;
}
</style>
