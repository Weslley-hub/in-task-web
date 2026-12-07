import { useState } from 'react'
import { Modal } from './Modal'

interface ConfirmDeleteModalProps {
  taskTitle: string
  onConfirm: () => Promise<void>
  onClose: () => void
}

export function ConfirmDeleteModal({ taskTitle, onConfirm, onClose }: ConfirmDeleteModalProps) {
  const [deleting, setDeleting] = useState(false)

  async function confirm() {
    setDeleting(true)
    await onConfirm()
    setDeleting(false)
  }

  return (
    <Modal title="Excluir tarefa?" onClose={onClose} size="small">
      <p className="modal-text">
        <strong>{taskTitle}</strong> será excluída permanentemente.
      </p>
      <footer className="modal-footer">
        <button type="button" className="button ghost" onClick={onClose}>
          Cancelar
        </button>
        <button type="button" className="button danger" onClick={confirm} disabled={deleting}>
          {deleting ? 'Excluindo…' : 'Excluir'}
        </button>
      </footer>
    </Modal>
  )
}
