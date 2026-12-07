import { useState, type FormEvent } from 'react'
import type { TaskInput } from '../api/tasks'
import { Modal } from './Modal'

interface TaskFormModalProps {
  initial?: TaskInput
  onSubmit: (input: TaskInput) => Promise<string | null>
  onClose: () => void
}

export function TaskFormModal({ initial, onSubmit, onClose }: TaskFormModalProps) {
  const [title, setTitle] = useState(initial?.title ?? '')
  const [description, setDescription] = useState(initial?.description ?? '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const editing = initial !== undefined

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setSaving(true)
    setError(null)
    const failure = await onSubmit({ title: title.trim(), description: description.trim() })
    setSaving(false)
    if (failure) {
      setError(failure)
    }
  }

  return (
    <Modal title={editing ? 'Editar tarefa' : 'Nova tarefa'} onClose={onClose}>
      <form className="form" onSubmit={handleSubmit}>
        <label className="field">
          <span>Título</span>
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Ex.: Pagar a conta de luz"
            maxLength={120}
            required
          />
        </label>
        <label className="field">
          <span>Descrição</span>
          <textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Detalhes que ajudam a lembrar do que fazer"
            rows={4}
            required
          />
        </label>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <footer className="modal-footer">
          <button type="button" className="button ghost" onClick={onClose}>
            Cancelar
          </button>
          <button type="submit" className="button primary" disabled={saving}>
            {saving ? 'Salvando…' : editing ? 'Salvar alterações' : 'Adicionar tarefa'}
          </button>
        </footer>
      </form>
    </Modal>
  )
}
