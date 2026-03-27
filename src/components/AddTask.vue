<script setup lang="ts">
import { ref } from 'vue'
import { ElInput, ElSelect, ElOption, ElButton } from 'element-plus'
import type { TaskCategory } from '../types'

const emit = defineEmits<{
  add: [title: string, category: TaskCategory]
}>()

const newTitle = ref('')
const newCategory = ref<TaskCategory>('personal')

function handleAdd() {
  if (newTitle.value.trim()) {
    emit('add', newTitle.value.trim(), newCategory.value)
    newTitle.value = ''
    newCategory.value = 'personal'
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
    <el-button type="primary" @click="handleAdd">添加</el-button>
  </div>
</template>

<style scoped>
.add-task-form {
  display: flex;
  gap: 12px;
  margin-bottom: 24px;
}

.task-input {
  flex: 1;
}

.category-select {
  width: 120px;
}
</style>
