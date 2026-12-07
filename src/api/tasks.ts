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

export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

const baseUrl = (import.meta.env.VITE_API_URL ?? 'http://localhost:5080').replace(/\/$/, '')

async function request<T>(path: string, init?: RequestInit): Promise<T | null> {
  let response: Response
  try {
    response = await fetch(`${baseUrl}/api${path}`, {
      ...init,
      headers: { 'Content-Type': 'application/json', ...init?.headers },
    })
  } catch {
    throw new ApiError(0, 'Não foi possível conectar ao API Gateway.')
  }

  const text = await response.text()
  const body = text ? JSON.parse(text) : null
  if (!response.ok) {
    throw new ApiError(response.status, body?.message ?? body?.title ?? `Erro HTTP ${response.status}.`)
  }
  return body as T | null
}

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
