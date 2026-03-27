<script setup lang="ts">
import { ref, computed } from 'vue'
import { ElCheckbox, ElButton, ElInput, ElTag, ElPopconfirm, ElSelect, ElOption, ElDatePicker, ElIcon } from 'element-plus'
import { Calendar } from '@element-plus/icons-vue'
import type { Task, TaskCategory, Priority } from '../types'

const props = defineProps<{
  task: Task
  selected?: boolean
}>()

const emit = defineEmits<{
  toggle: [id: string]
  delete: [id: string]
  update: [id: string, title: string, category: TaskCategory, priority: Priority, dueDate?: number]
  select: [id: string]
}>()

const isEditing = ref(false)
const editTitle = ref('')
const editCategory = ref<TaskCategory>('personal')
const editPriority = ref<Priority>('medium')
const editDueDate = ref<Date | null>(null)

const categoryLabel = computed(() => {
  return props.task.category === 'work' ? '工作' : '个人'
})

const categoryType = computed(() => {
  return props.task.category === 'work' ? 'danger' : 'success'
})

const priorityLabel = computed(() => {
  const labels: Record<Priority, string> = {
    high: '高',
    medium: '中',
    low: '低'
  }
  return labels[props.task.priority]
})

const priorityColor = computed(() => {
  const colors: Record<Priority, string> = {
    high: '#f56c6c',
    medium: '#e6a23c',
    low: '#909399'
  }
  return colors[props.task.priority]
})

const formattedDueDate = computed(() => {
  if (!props.task.dueDate) return null
  const date = new Date(props.task.dueDate)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
})

const dueStatus = computed(() => {
  if (!props.task.dueDate || props.task.completed) return null
  const now = Date.now()
  const diff = props.task.dueDate - now
  const oneDay = 24 * 60 * 60 * 1000
  
  if (diff < 0) return 'overdue'
  if (diff <= oneDay) return 'urgent'
  return null
})

const dueStatusText = computed(() => {
  if (dueStatus.value === 'overdue') return '已过期'
  if (dueStatus.value === 'urgent') return '即将到期'
  return null
})

function startEdit() {
  editTitle.value = props.task.title
  editCategory.value = props.task.category
  editPriority.value = props.task.priority
  editDueDate.value = props.task.dueDate ? new Date(props.task.dueDate) : null
  isEditing.value = true
}

function saveEdit() {
  if (editTitle.value.trim()) {
    emit(
      'update',
      props.task.id,
      editTitle.value.trim(),
      editCategory.value,
      editPriority.value,
      editDueDate.value?.getTime()
    )
  }
  isEditing.value = false
}

function cancelEdit() {
  isEditing.value = false
}
</script>

<template>
  <div class="task-item" :class="{ completed: task.completed, selected: selected }">
    <template v-if="!isEditing">
      <el-checkbox
        :model-value="selected"
        @change="emit('select', task.id)"
        class="select-checkbox"
      />
      <el-checkbox
        :model-value="task.completed"
        @change="emit('toggle', task.id)"
        class="task-checkbox"
      />
      <div class="priority-indicator" :style="{ backgroundColor: priorityColor }"></div>
      <div class="task-content">
        <span class="task-title">{{ task.title }}</span>
        <el-tag :type="categoryType" size="small" class="task-tag">
          {{ categoryLabel }}
        </el-tag>
        <el-tag size="small" class="priority-tag" :style="{ borderColor: priorityColor, color: priorityColor }">
          {{ priorityLabel }}
        </el-tag>
        <div v-if="formattedDueDate" class="due-date" :class="dueStatus">
          <el-icon><Calendar /></el-icon>
          <span>{{ formattedDueDate }}</span>
          <el-tag v-if="dueStatusText" size="small" :type="dueStatus === 'overdue' ? 'danger' : 'warning'">
            {{ dueStatusText }}
          </el-tag>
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
          <el-option label="高" value="high" />
          <el-option label="中" value="medium" />
          <el-option label="低" value="low" />
        </el-select>
        <el-date-picker
          v-model="editDueDate"
          type="date"
          placeholder="截止日期"
          class="edit-date"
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
}

.task-item:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.12);
}

.task-item.completed .task-title {
  text-decoration: line-through;
  color: #999;
}

.task-item.selected {
  background: #ecf5ff;
  border: 1px solid #409eff;
}

.select-checkbox {
  margin-right: 8px;
}

.task-checkbox {
  margin-right: 12px;
}

.priority-indicator {
  width: 4px;
  height: 20px;
  border-radius: 2px;
  margin-right: 12px;
}

.task-content {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.task-title {
  font-size: 14px;
  color: #333;
  word-break: break-all;
}

.task-tag,
.priority-tag {
  flex-shrink: 0;
}

.due-date {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: #909399;
  flex-shrink: 0;
}

.due-date.urgent {
  color: #e6a23c;
}

.due-date.overdue {
  color: #f56c6c;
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
  flex-wrap: wrap;
}

.edit-input {
  flex: 1;
  min-width: 120px;
}

.edit-select,
.edit-date {
  width: 100px;
}
</style>
