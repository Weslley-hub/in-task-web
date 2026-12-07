import type { PointerEvent } from 'react'
import type { Task } from '../api/tasks'
import { formatRelative } from '../formatRelative'
import { CheckIcon, PencilIcon, TrashIcon } from './icons'

interface TaskCardProps {
  task: Task
  dragging: boolean
  onPointerDown: (event: PointerEvent<HTMLElement>, task: Task) => void
  onToggle: (task: Task) => void
  onEdit: (task: Task) => void
  onDelete: (task: Task) => void
}

export function TaskCard({ task, dragging, onPointerDown, onToggle, onEdit, onDelete }: TaskCardProps) {
  const completed = task.status === 'completed'
  const classes = ['task-card', completed && 'completed', dragging && 'dragging'].filter(Boolean).join(' ')

  return (
    <li className={classes} onPointerDown={(event) => onPointerDown(event, task)}>
      <div className="task-card-top">
        <button
          type="button"
          className="check"
          role="checkbox"
          aria-checked={completed}
          aria-label={completed ? `Marcar "${task.title}" como pendente` : `Concluir "${task.title}"`}
          onClick={() => onToggle(task)}
        >
          {completed && <CheckIcon width={14} height={14} strokeWidth={3} />}
        </button>
        <button type="button" className="task-content" onClick={() => onEdit(task)}>
          <span className="task-title">{task.title}</span>
          {task.description && <span className="task-card-description">{task.description}</span>}
        </button>
      </div>
      <div className="task-card-footer">
        <time dateTime={task.updatedAt} title={new Date(task.updatedAt).toLocaleString('pt-BR')}>
          {formatRelative(task.updatedAt)}
        </time>
        <div className="task-actions">
          <button type="button" className="icon-button" onClick={() => onEdit(task)} aria-label={`Editar "${task.title}"`}>
            <PencilIcon width={16} height={16} />
          </button>
          <button
            type="button"
            className="icon-button danger"
            onClick={() => onDelete(task)}
            aria-label={`Excluir "${task.title}"`}
          >
            <TrashIcon width={16} height={16} />
          </button>
        </div>
      </div>
    </li>
  )
}
