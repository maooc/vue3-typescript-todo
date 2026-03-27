<script setup lang="ts">
import { ref, computed } from 'vue'
import { ElCheckbox, ElButton, ElInput, ElTag, ElPopconfirm, ElSelect, ElOption, ElDatePicker } from 'element-plus'
import type { Task, TaskCategory, TaskPriority } from '../types'

const props = defineProps<{
  task: Task
  selected: boolean
}>()

const emit = defineEmits<{
  toggle: [id: string]
  delete: [id: string]
  update: [id: string, title: string, category: TaskCategory, priority: TaskPriority, dueDate: number | null]
  select: [id: string]
}>()

const isEditing = ref(false)
const editTitle = ref('')
const editCategory = ref<TaskCategory>('personal')
const editPriority = ref<TaskPriority>('medium')
const editDueDate = ref<Date | null>(null)

const categoryLabel = computed(() => {
  return props.task.category === 'work' ? '工作' : '个人'
})

const categoryType = computed(() => {
  return props.task.category === 'work' ? 'danger' : 'success'
})

const priorityLabel = computed(() => {
  const labels = { high: '高', medium: '中', low: '低' }
  return labels[props.task.priority]
})

const priorityType = computed((): 'danger' | 'warning' | 'success' => {
  const types: Record<TaskPriority, 'danger' | 'warning' | 'success'> = { 
    high: 'danger', 
    medium: 'warning', 
    low: 'success' 
  }
  return types[props.task.priority]
})

const dueDateStatus = computed(() => {
  if (!props.task.dueDate) return null
  
  const now = Date.now()
  const oneDayMs = 24 * 60 * 60 * 1000
  const diff = props.task.dueDate - now
  
  if (diff < 0) return 'overdue'
  if (diff < oneDayMs) return 'urgent'
  return 'normal'
})

const formattedDueDate = computed(() => {
  if (!props.task.dueDate) return ''
  const date = new Date(props.task.dueDate)
  return date.toLocaleString('zh-CN', {
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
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
    const dueDateTimestamp = editDueDate.value ? editDueDate.value.getTime() : null
    emit('update', props.task.id, editTitle.value.trim(), editCategory.value, editPriority.value, dueDateTimestamp)
  }
  isEditing.value = false
}

function cancelEdit() {
  isEditing.value = false
}
</script>

<template>
  <div class="task-item" :class="{ completed: task.completed, overdue: dueDateStatus === 'overdue' }">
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
      <div class="task-content">
        <span class="task-title">{{ task.title }}</span>
        <div class="task-tags">
          <el-tag :type="categoryType" size="small" class="task-tag">
            {{ categoryLabel }}
          </el-tag>
          <el-tag :type="priorityType" size="small" class="task-tag">
            {{ priorityLabel }}优先
          </el-tag>
          <el-tag 
            v-if="task.dueDate" 
            :type="dueDateStatus === 'overdue' ? 'danger' : dueDateStatus === 'urgent' ? 'warning' : 'info'" 
            size="small"
            class="task-tag due-tag"
          >
            {{ dueDateStatus === 'overdue' ? '已过期: ' : dueDateStatus === 'urgent' ? '即将到期: ' : '' }}{{ formattedDueDate }}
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
          <el-option label="高优先级" value="high" />
          <el-option label="中优先级" value="medium" />
          <el-option label="低优先级" value="low" />
        </el-select>
        <el-date-picker
          v-model="editDueDate"
          type="datetime"
          placeholder="截止日期"
          class="edit-date-picker"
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
  transition: all 0.3s ease;
  border-left: 3px solid transparent;
}

.task-item:hover {
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.12);
}

.task-item.completed {
  opacity: 0.6;
  background: #f5f5f5;
}

.task-item.completed .task-title {
  text-decoration: line-through;
  color: #999;
}

.task-item.overdue {
  border-left-color: #f56c6c;
  background: #fff5f5;
}

.select-checkbox {
  margin-right: 8px;
}

.task-checkbox {
  margin-right: 12px;
}

.task-content {
  flex: 1;
  min-width: 0;
}

.task-title {
  display: block;
  font-size: 15px;
  color: #333;
  margin-bottom: 6px;
  word-break: break-word;
}

.task-tags {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.task-tag {
  font-size: 12px;
}

.due-tag {
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.7; }
}

.task-actions {
  display: flex;
  gap: 8px;
  margin-left: 12px;
}

.edit-form {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  width: 100%;
  align-items: center;
}

.edit-input {
  flex: 1;
  min-width: 150px;
}

.edit-select {
  width: 100px;
}

.edit-date-picker {
  width: 180px;
}
</style>
