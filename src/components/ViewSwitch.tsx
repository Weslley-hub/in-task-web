import { BoardIcon, ListIcon } from './icons'

export type View = 'list' | 'board'

interface ViewSwitchProps {
  view: View
  onChange: (view: View) => void
}

const options: { value: View; label: string; Icon: typeof ListIcon }[] = [
  { value: 'list', label: 'Lista', Icon: ListIcon },
  { value: 'board', label: 'Quadro', Icon: BoardIcon },
]

export function ViewSwitch({ view, onChange }: ViewSwitchProps) {
  return (
    <div className="segmented view-switch" role="radiogroup" aria-label="Modo de visualização">
      {options.map(({ value, label, Icon }) => (
        <button
          key={value}
          type="button"
          role="radio"
          aria-checked={view === value}
          className="segment"
          onClick={() => onChange(value)}
        >
          <Icon width={16} height={16} />
          {label}
        </button>
      ))}
    </div>
  )
}
