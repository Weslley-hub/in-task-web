import { ApiError, request } from './client'

export type TaskStatus = 'pending' | 'completed'

export interface Task {
  id: string
  title: string
  description: string
  status: TaskStatus
  createdAt: string
  updatedAt: string
}

export interface TaskInput {
  title: string
  description: string
}

export interface TaskUpdate extends TaskInput {
  status: TaskStatus
}

export { ApiError }

export async function listTasks(status?: TaskStatus): Promise<Task[]> {
  const query = status ? `?status=${status}` : ''
  const body = await request<{ items: Task[] }>(`/tasks${query}`)
  return body?.items ?? []
}

/** Returns the created task, or null while the gateway answers 202 without a body. */
export function createTask(input: TaskInput): Promise<Task | null> {
  return request<Task>('/tasks', {
    method: 'POST',
    headers: { 'Idempotency-Key': crypto.randomUUID() },
    body: JSON.stringify(input),
  })
}

export async function updateTask(id: string, update: TaskUpdate): Promise<Task | null> {
  return request<Task>(`/tasks/${id}`, { method: 'PUT', body: JSON.stringify(update) })
}

export async function deleteTask(id: string): Promise<void> {
  await request<null>(`/tasks/${id}`, { method: 'DELETE' })
}
