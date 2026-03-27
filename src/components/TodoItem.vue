<script setup lang="ts">
import { ref, computed } from 'vue'
import { ElCheckbox, ElButton, ElInput, ElTag, ElPopconfirm } from 'element-plus'
import type { Task, TaskCategory } from '../types'

const props = defineProps<{
  task: Task
}>()

const emit = defineEmits<{
  toggle: [id: string]
  delete: [id: string]
  update: [id: string, title: string, category: TaskCategory]
}>()

const isEditing = ref(false)
const editTitle = ref('')
const editCategory = ref<TaskCategory>('personal')

const categoryLabel = computed(() => {
  return props.task.category === 'work' ? '工作' : '个人'
})

const categoryType = computed(() => {
  return props.task.category === 'work' ? 'danger' : 'success'
})

function startEdit() {
  editTitle.value = props.task.title
  editCategory.value = props.task.category
  isEditing.value = true
}

function saveEdit() {
  if (editTitle.value.trim()) {
    emit('update', props.task.id, editTitle.value.trim(), editCategory.value)
  }
  isEditing.value = false
}

function cancelEdit() {
  isEditing.value = false
}
</script>

<template>
  <div class="task-item" :class="{ completed: task.completed }">
    <template v-if="!isEditing">
      <el-checkbox
        :model-value="task.completed"
        @change="emit('toggle', task.id)"
        class="task-checkbox"
      />
      <div class="task-content">
        <span class="task-title">{{ task.title }}</span>
        <el-tag :type="categoryType" size="small" class="task-tag">
          {{ categoryLabel }}
        </el-tag>
      </div>
      <div class="task-actions">
        <el-button size="small" @click="startEdit">编辑</el-button>
        <el-popconfirm
          title="确定删除这个任务吗？"
          @confirm="emit('delete', task.id)"
        >
          <template #reference>
            <el-button size="small" type="danger">删除</el-button>
          </template>
        </el-popconfirm>
      </div>
    </template>
    <template v-else>
      <div class="edit-form">
        <el-input
          v-model="editTitle"
          placeholder="任务标题"
          class="edit-input"
          @keyup.enter="saveEdit"
          @keyup.escape="cancelEdit"
        />
        <el-select v-model="editCategory" class="edit-select">
          <el-option label="工作" value="work" />
          <el-option label="个人" value="personal" />
        </el-select>
        <el-button size="small" type="primary" @click="saveEdit">保存</el-button>
        <el-button size="small" @click="cancelEdit">取消</el-button>
      </div>
    </template>
  </div>
</template>

<style scoped>
.task-item {
  display: flex;
  align-items: center;
  padding: 12px 16px;
  background: #fff;
  border-radius: 8px;
  margin-bottom: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
  transition: all 0.2s ease;
}

.task-item:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.12);
}

.task-item.completed .task-title {
  text-decoration: line-through;
  color: #999;
}

.task-checkbox {
  margin-right: 12px;
}

.task-content {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 8px;
}

.task-title {
  font-size: 14px;
  color: #333;
  word-break: break-all;
}

.task-tag {
  flex-shrink: 0;
}

.task-actions {
  display: flex;
  gap: 8px;
  margin-left: 12px;
}

.edit-form {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
}

.edit-input {
  flex: 1;
}

.edit-select {
  width: 100px;
}
</style>
