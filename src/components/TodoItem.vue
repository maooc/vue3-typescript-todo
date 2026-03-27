<script setup lang="ts">
import { ref, computed } from 'vue'
import { ElCheckbox, ElButton, ElInput, ElTag, ElPopconfirm, ElSelect, ElOption, ElDatePicker } from 'element-plus'
import type { Task, TaskCategory, TaskPriority } from '../types'

const props = defineProps<{
  task: Task
  selected?: boolean
}>()

const emit = defineEmits<{
  toggle: [id: string]
  delete: [id: string]
  update: [id: string, title: string, category: TaskCategory, priority: TaskPriority, dueDate: string | null]
  select: [id: string]
}>()

const isEditing = ref(false)
const editTitle = ref('')
const editCategory = ref<TaskCategory>('personal')
const editPriority = ref<TaskPriority>('medium')
const editDueDate = ref<string | null>(null)

const categoryLabel = computed(() => {
  return props.task.category === 'work' ? '工作' : '个人'
})

const categoryType = computed(() => {
  return props.task.category === 'work' ? 'danger' : 'success'
})

const priorityLabel = computed(() => {
  const labels: Record<TaskPriority, string> = {
    high: '高',
    medium: '中',
    low: '低'
  }
  return labels[props.task.priority]
})

const priorityType = computed((): 'danger' | 'warning' | 'info' => {
  const types: Record<TaskPriority, 'danger' | 'warning' | 'info'> = {
    high: 'danger',
    medium: 'warning',
    low: 'info'
  }
  return types[props.task.priority]
})

// 检查是否即将到期（24小时内）
const isUpcoming = computed(() => {
  if (props.task.completed || !props.task.dueDate) return false
  const now = new Date()
  const due = new Date(props.task.dueDate)
  const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000)
  return due <= tomorrow && due >= now
})

// 检查是否已过期
const isOverdue = computed(() => {
  if (props.task.completed || !props.task.dueDate) return false
  const now = new Date()
  const due = new Date(props.task.dueDate)
  return due < now
})

const dueDateText = computed(() => {
  if (!props.task.dueDate) return ''
  const date = new Date(props.task.dueDate)
  return date.toLocaleString('zh-CN', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
})

function startEdit() {
  editTitle.value = props.task.title
  editCategory.value = props.task.category
  editPriority.value = props.task.priority
  editDueDate.value = props.task.dueDate
  isEditing.value = true
}

function saveEdit() {
  if (editTitle.value.trim()) {
    emit('update', props.task.id, editTitle.value.trim(), editCategory.value, editPriority.value, editDueDate.value)
  }
  isEditing.value = false
}

function cancelEdit() {
  isEditing.value = false
}

function handleSelect() {
  emit('select', props.task.id)
}
</script>

<template>
  <div class="task-item" :class="{ completed: task.completed, upcoming: isUpcoming, overdue: isOverdue }">
    <template v-if="!isEditing">
      <el-checkbox
        :model-value="selected"
        @change="handleSelect"
        class="select-checkbox"
      />
      <el-checkbox
        :model-value="task.completed"
        @change="emit('toggle', task.id)"
        class="task-checkbox"
      />
      <div class="task-content">
        <div class="task-main">
          <span class="task-title">{{ task.title }}</span>
          <div class="task-tags">
            <el-tag :type="categoryType" size="small" class="task-tag">
              {{ categoryLabel }}
            </el-tag>
            <el-tag :type="priorityType" size="small" class="task-tag">
              {{ priorityLabel }}
            </el-tag>
            <el-tag
              v-if="dueDateText"
              :type="isOverdue ? 'danger' : isUpcoming ? 'warning' : 'info'"
              size="small"
              class="task-tag"
            >
              <span v-if="isOverdue">⚠️ 已过期</span>
              <span v-else-if="isUpcoming">⏰ {{ dueDateText }}</span>
              <span v-else>{{ dueDateText }}</span>
            </el-tag>
          </div>
        </div>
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
        <el-select v-model="editPriority" class="edit-select">
          <el-option label="高优先级" value="high" />
          <el-option label="中优先级" value="medium" />
          <el-option label="低优先级" value="low" />
        </el-select>
        <el-date-picker
          v-model="editDueDate"
          type="datetime"
          placeholder="截止日期"
          class="edit-date-picker"
          value-format="YYYY-MM-DD HH:mm:ss"
          :clearable="true"
        />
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
  border-left: 4px solid transparent;
}

.task-item:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.12);
}

.task-item.completed .task-title {
  text-decoration: line-through;
  color: #999;
}

.task-item.upcoming {
  border-left-color: #e6a23c;
  background: #fdf6ec;
}

.task-item.overdue {
  border-left-color: #f56c6c;
  background: #fef0f0;
}

.select-checkbox {
  margin-right: 8px;
}

.task-checkbox {
  margin-right: 12px;
}

.task-content {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.task-main {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.task-title {
  font-size: 14px;
  color: #333;
  word-break: break-all;
}

.task-tags {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.task-tag {
  flex-shrink: 0;
}

.task-actions {
  display: flex;
  gap: 8px;
  margin-left: 12px;
  flex-shrink: 0;
}

.edit-form {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  flex-wrap: wrap;
}

.edit-input {
  flex: 1;
  min-width: 150px;
}

.edit-select {
  width: 100px;
}

.edit-date-picker {
  width: 160px;
}

@media (max-width: 768px) {
  .task-item {
    flex-wrap: wrap;
  }

  .task-actions {
    width: 100%;
    margin-left: 0;
    margin-top: 8px;
    justify-content: flex-end;
  }

  .edit-form {
    flex-direction: column;
    align-items: stretch;
  }

  .edit-input,
  .edit-select,
  .edit-date-picker {
    width: 100%;
  }
}
</style>
