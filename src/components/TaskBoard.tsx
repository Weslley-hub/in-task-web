import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import type { Task, TaskStatus } from '../api/tasks'
import { PlusIcon } from './icons'
import { TaskCard } from './TaskCard'

interface TaskBoardProps {
  tasks: Task[]
  onMove: (task: Task, status: TaskStatus) => void
  onCreate: () => void
  onEdit: (task: Task) => void
  onDelete: (task: Task) => void
}

interface DragState {
  task: Task
  x: number
  y: number
  offsetX: number
  offsetY: number
  width: number
}

const columns: { status: TaskStatus; title: string; emptyText: string }[] = [
  { status: 'pending', title: 'Pendentes', emptyText: 'Arraste tarefas para cá para reabri-las.' },
  { status: 'completed', title: 'Concluídas', emptyText: 'Arraste tarefas para cá para concluí-las.' },
]

const dragThreshold = 6
const touchHoldMs = 300

function columnAt(x: number, y: number): TaskStatus | null {
  const element = document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-status]')
  return (element?.dataset.status as TaskStatus | undefined) ?? null
}

export function TaskBoard({ tasks, onMove, onCreate, onEdit, onDelete }: TaskBoardProps) {
  const [drag, setDrag] = useState<DragState | null>(null)
  const [overColumn, setOverColumn] = useState<TaskStatus | null>(null)
  const cleanupRef = useRef<(() => void) | null>(null)

  useEffect(() => () => cleanupRef.current?.(), [])

  function startPointer(event: ReactPointerEvent<HTMLElement>, task: Task) {
    if (event.button !== 0 || (event.target as HTMLElement).closest('.check, .task-actions')) {
      return
    }

    const card = event.currentTarget.getBoundingClientRect()
    const startX = event.clientX
    const startY = event.clientY
    const touch = event.pointerType === 'touch'
    let armed = !touch
    let dragging = false
    let holdTimer = touch ? window.setTimeout(() => (armed = true), touchHoldMs) : 0

    const begin = (x: number, y: number) => {
      dragging = true
      setDrag({ task, x, y, offsetX: startX - card.left, offsetY: startY - card.top, width: card.width })
    }

    const onPointerMove = (move: PointerEvent) => {
      if (!dragging) {
        const moved = Math.hypot(move.clientX - startX, move.clientY - startY) > dragThreshold
        if (!armed) {
          if (moved) {
            cleanup()
          }
          return
        }
        if (!moved && !touch) {
          return
        }
        begin(move.clientX, move.clientY)
      }
      setDrag((current) => current && { ...current, x: move.clientX, y: move.clientY })
      const column = columnAt(move.clientX, move.clientY)
      setOverColumn(column !== task.status ? column : null)
    }

    const onTouchMove = (touchMove: TouchEvent) => {
      if (dragging || armed) {
        touchMove.preventDefault()
      }
    }

    const onPointerUp = (up: PointerEvent) => {
      if (dragging) {
        const column = columnAt(up.clientX, up.clientY)
        if (column && column !== task.status) {
          onMove(task, column)
        }
        const swallowClick = (click: MouseEvent) => click.stopPropagation()
        window.addEventListener('click', swallowClick, { capture: true, once: true })
        window.setTimeout(() => window.removeEventListener('click', swallowClick, { capture: true }), 0)
      }
      cleanup()
    }

    function cleanup() {
      window.clearTimeout(holdTimer)
      holdTimer = 0
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('pointercancel', cleanup)
      window.removeEventListener('touchmove', onTouchMove)
      cleanupRef.current = null
      setDrag(null)
      setOverColumn(null)
    }

    cleanupRef.current?.()
    cleanupRef.current = cleanup
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)
    window.addEventListener('pointercancel', cleanup)
    window.addEventListener('touchmove', onTouchMove, { passive: false })
  }

  return (
    <div className={drag ? 'board is-dragging' : 'board'}>
      {columns.map((column) => {
        const items = tasks.filter((task) => task.status === column.status)
        const canDrop = drag !== null && drag.task.status !== column.status
        const classes = ['board-column', canDrop && 'droppable', canDrop && overColumn === column.status && 'over']
          .filter(Boolean)
          .join(' ')

        return (
          <section key={column.status} className={classes} aria-label={column.title} data-status={column.status}>
            <header className="board-column-header">
              <span className={`status-dot ${column.status}`} aria-hidden="true" />
              <h2>{column.title}</h2>
              <span className="count">{items.length}</span>
              {column.status === 'pending' && (
                <button type="button" className="icon-button" onClick={onCreate} aria-label="Nova tarefa">
                  <PlusIcon width={18} height={18} />
                </button>
              )}
            </header>
            {items.length === 0 ? (
              <p className="board-empty">{column.emptyText}</p>
            ) : (
              <ul className="board-cards">
                {items.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    dragging={drag?.task.id === task.id}
                    onPointerDown={startPointer}
                    onToggle={(item) => onMove(item, item.status === 'completed' ? 'pending' : 'completed')}
                    onEdit={onEdit}
                    onDelete={onDelete}
                  />
                ))}
              </ul>
            )}
          </section>
        )
      })}

      {drag && (
        <div
          className="task-card drag-ghost"
          aria-hidden="true"
          style={{ left: drag.x - drag.offsetX, top: drag.y - drag.offsetY, width: drag.width }}
        >
          <span className="task-title">{drag.task.title}</span>
          {drag.task.description && <span className="task-card-description">{drag.task.description}</span>}
        </div>
      )}
    </div>
  )
}
