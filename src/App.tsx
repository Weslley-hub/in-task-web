import { useCallback, useEffect, useState } from 'react'
import {
  ApiError,
  createTask,
  deleteTask,
  listTasks,
  updateTask,
  type Task,
  type TaskInput,
  type TaskStatus,
} from './api/tasks'
import { ConfirmDeleteModal } from './components/ConfirmDeleteModal'
import { ClipboardIcon, CloudOffIcon, PlusIcon } from './components/icons'
import { TaskBoard } from './components/TaskBoard'
import { TaskFormModal } from './components/TaskFormModal'
import { TaskRow } from './components/TaskRow'
import { Toast, type ToastMessage } from './components/Toast'
import { ViewSwitch, type View } from './components/ViewSwitch'
import './App.css'

const viewStorageKey = 'intask.view'

type Filter = 'all' | TaskStatus
type ModalState = { kind: 'create' } | { kind: 'edit'; task: Task } | { kind: 'delete'; task: Task } | null

const filters: { value: Filter; label: string }[] = [
  { value: 'all', label: 'Todas' },
  { value: 'pending', label: 'Pendentes' },
  { value: 'completed', label: 'Concluídas' },
]

const emptyStates: Record<Filter, { title: string; text: string }> = {
  all: { title: 'Nenhuma tarefa ainda', text: 'Adicione sua primeira tarefa para começar a se organizar.' },
  pending: { title: 'Tudo em dia', text: 'Você não tem tarefas pendentes.' },
  completed: { title: 'Nada concluído ainda', text: 'As tarefas que você concluir aparecem aqui.' },
}

function friendlyError(error: unknown, action: string): string {
  if (error instanceof ApiError) {
    if (error.status === 0) {
      return 'Sem conexão com o servidor. Verifique sua internet e tente novamente.'
    }
    if (error.status === 400) {
      return 'Confira o título e a descrição e tente novamente.'
    }
    if (error.status === 404) {
      return 'Essa tarefa não existe mais.'
    }
  }
  return `Não foi possível ${action}. Tente novamente em instantes.`
}

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [filter, setFilter] = useState<Filter>('all')
  const [loading, setLoading] = useState(true)
  const [loadFailed, setLoadFailed] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)
  const [modal, setModal] = useState<ModalState>(null)
  const [toast, setToast] = useState<ToastMessage | null>(null)
  const [view, setView] = useState<View>(() => (localStorage.getItem(viewStorageKey) === 'board' ? 'board' : 'list'))
  const queryFilter: Filter = view === 'board' ? 'all' : filter

  useEffect(() => {
    let cancelled = false
    listTasks(queryFilter === 'all' ? undefined : queryFilter)
      .then(
        (items) => {
          if (!cancelled) {
            setTasks(items)
            setLoadFailed(false)
          }
        },
        () => {
          if (!cancelled) {
            setTasks([])
            setLoadFailed(true)
          }
        },
      )
      .finally(() => {
        if (!cancelled) {
          setLoading(false)
        }
      })
    return () => {
      cancelled = true
    }
  }, [queryFilter, reloadKey])

  const reload = useCallback(() => setReloadKey((key) => key + 1), [])
  const dismissToast = useCallback(() => setToast(null), [])
  const notify = (kind: ToastMessage['kind'], text: string) => setToast({ id: Date.now(), kind, text })

  function changeFilter(value: Filter) {
    if (value !== filter) {
      setLoading(true)
      setFilter(value)
    }
  }

  function changeView(next: View) {
    if (next === view) {
      return
    }
    if ((next === 'board' ? 'all' : filter) !== queryFilter) {
      setLoading(true)
    }
    localStorage.setItem(viewStorageKey, next)
    setView(next)
  }

  async function handleCreate(input: TaskInput): Promise<string | null> {
    try {
      await createTask(input)
      setModal(null)
      notify('success', 'Tarefa adicionada.')
      reload()
      return null
    } catch (error) {
      return friendlyError(error, 'adicionar a tarefa')
    }
  }

  async function handleEdit(task: Task, input: TaskInput): Promise<string | null> {
    try {
      const updated = await updateTask(task.id, { ...input, status: task.status })
      setModal(null)
      if (updated) {
        setTasks((current) => current.map((item) => (item.id === task.id ? updated : item)))
      } else {
        reload()
      }
      notify('success', 'Alterações salvas.')
      return null
    } catch (error) {
      return friendlyError(error, 'salvar as alterações')
    }
  }

  async function changeStatus(task: Task, status: TaskStatus) {
    if (task.status === status) {
      return
    }
    setTasks((current) => current.map((item) => (item.id === task.id ? { ...item, status } : item)))
    try {
      const updated = await updateTask(task.id, { title: task.title, description: task.description, status })
      if (updated) {
        setTasks((current) => current.map((item) => (item.id === task.id ? updated : item)))
      }
      if (queryFilter !== 'all') {
        setTasks((current) => current.filter((item) => item.id !== task.id))
      }
      notify('success', status === 'completed' ? 'Tarefa concluída.' : 'Tarefa reaberta.')
    } catch (error) {
      setTasks((current) => current.map((item) => (item.id === task.id ? task : item)))
      notify('error', friendlyError(error, 'atualizar a tarefa'))
    }
  }

  async function handleDelete(task: Task) {
    try {
      await deleteTask(task.id)
      setTasks((current) => current.filter((item) => item.id !== task.id))
      notify('success', 'Tarefa excluída.')
    } catch (error) {
      notify('error', friendlyError(error, 'excluir a tarefa'))
    } finally {
      setModal(null)
    }
  }

  const pendingCount = tasks.filter((task) => task.status === 'pending').length
  const empty = emptyStates[filter]
  const openCreate = () => setModal({ kind: 'create' })
  const openEdit = (task: Task) => setModal({ kind: 'edit', task })
  const openDelete = (task: Task) => setModal({ kind: 'delete', task })
  const toggle = (task: Task) => changeStatus(task, task.status === 'completed' ? 'pending' : 'completed')

  function renderContent() {
    if (loadFailed && !loading) {
      return (
        <section className="panel">
          <div className="state">
            <CloudOffIcon width={40} height={40} />
            <h2>Não foi possível carregar suas tarefas</h2>
            <p>Verifique sua conexão e tente novamente.</p>
            <button
              type="button"
              className="button ghost"
              onClick={() => {
                setLoading(true)
                reload()
              }}
            >
              Tentar novamente
            </button>
          </div>
        </section>
      )
    }

    if (view === 'board') {
      if (loading) {
        return (
          <div className="board" aria-busy="true" aria-label="Carregando tarefas">
            {[3, 2].map((count, column) => (
              <section key={column} className="board-column">
                <span className="skeleton-line short" />
                <ul className="board-cards">
                  {Array.from({ length: count }, (_, index) => (
                    <li key={index} className="task-card skeleton">
                      <span className="skeleton-line" />
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )
      }
      return <TaskBoard tasks={tasks} onMove={changeStatus} onCreate={openCreate} onEdit={openEdit} onDelete={openDelete} />
    }

    return (
      <section className="panel" aria-busy={loading}>
        {loading ? (
          <ul className="task-list" aria-label="Carregando tarefas">
            {[0, 1, 2].map((index) => (
              <li key={index} className="task-row skeleton">
                <span className="check" />
                <span className="skeleton-line" />
              </li>
            ))}
          </ul>
        ) : tasks.length === 0 ? (
          <div className="state">
            <ClipboardIcon width={40} height={40} />
            <h2>{empty.title}</h2>
            <p>{empty.text}</p>
            {filter === 'all' && (
              <button type="button" className="button primary" onClick={openCreate}>
                <PlusIcon width={18} height={18} />
                Nova tarefa
              </button>
            )}
          </div>
        ) : (
          <ul className="task-list">
            {tasks.map((task) => (
              <TaskRow key={task.id} task={task} onToggle={toggle} onEdit={openEdit} onDelete={openDelete} />
            ))}
          </ul>
        )}
      </section>
    )
  }

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            ✓
          </span>
          InTask
        </div>
      </header>

      <main className={view === 'board' ? 'page wide' : 'page'}>
        <div className="page-header">
          <div>
            <h1>Minhas tarefas</h1>
            {!loading && !loadFailed && queryFilter === 'all' && tasks.length > 0 && (
              <p className="subtitle">
                {pendingCount === 0
                  ? 'Tudo concluído'
                  : `${pendingCount} ${pendingCount === 1 ? 'tarefa pendente' : 'tarefas pendentes'}`}
              </p>
            )}
          </div>
          <button type="button" className="button primary" onClick={openCreate}>
            <PlusIcon width={18} height={18} />
            Nova tarefa
          </button>
        </div>

        <div className="toolbar">
          {view === 'list' && (
            <div className="segmented" role="tablist" aria-label="Filtrar tarefas">
              {filters.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  role="tab"
                  aria-selected={filter === option.value}
                  className="segment"
                  onClick={() => changeFilter(option.value)}
                >
                  {option.label}
                </button>
              ))}
            </div>
          )}
          <ViewSwitch view={view} onChange={changeView} />
        </div>

        {renderContent()}
      </main>

      {modal?.kind === 'create' && <TaskFormModal onSubmit={handleCreate} onClose={() => setModal(null)} />}
      {modal?.kind === 'edit' && (
        <TaskFormModal
          initial={modal.task}
          onSubmit={(input) => handleEdit(modal.task, input)}
          onClose={() => setModal(null)}
        />
      )}
      {modal?.kind === 'delete' && (
        <ConfirmDeleteModal
          taskTitle={modal.task.title}
          onConfirm={() => handleDelete(modal.task)}
          onClose={() => setModal(null)}
        />
      )}
      {toast && <Toast key={toast.id} toast={toast} onDismiss={dismissToast} />}
    </div>
  )
}
