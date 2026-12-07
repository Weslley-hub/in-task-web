import type { Task } from '../api/tasks'
import { formatRelative } from '../formatRelative'
import { CheckIcon, PencilIcon, TrashIcon } from './icons'

interface TaskRowProps {
  task: Task
  onToggle: (task: Task) => void
  onEdit: (task: Task) => void
  onDelete: (task: Task) => void
}

export function TaskRow({ task, onToggle, onEdit, onDelete }: TaskRowProps) {
  const completed = task.status === 'completed'

  return (
    <li className={completed ? 'task-row completed' : 'task-row'}>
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
        {task.description && <span className="task-description">{task.description}</span>}
      </button>
      <time className="task-date" dateTime={task.updatedAt} title={new Date(task.updatedAt).toLocaleString('pt-BR')}>
        {formatRelative(task.updatedAt)}
      </time>
      <div className="task-actions">
        <button type="button" className="icon-button" onClick={() => onEdit(task)} aria-label={`Editar "${task.title}"`}>
          <PencilIcon width={18} height={18} />
        </button>
        <button
          type="button"
          className="icon-button danger"
          onClick={() => onDelete(task)}
          aria-label={`Excluir "${task.title}"`}
        >
          <TrashIcon width={18} height={18} />
        </button>
      </div>
    </li>
  )
}
