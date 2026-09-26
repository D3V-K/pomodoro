import { useEffect, useRef, useState } from 'react'
import { useBoardStore } from '../../store/boardStore'
import type { BoardCategory } from '../../api/bridge'

interface ColumnMenuProps {
  category: BoardCategory
}

export function ColumnMenu({ category }: ColumnMenuProps): React.JSX.Element {
  const { renameCategory, removeCategory } = useBoardStore()
  const [open, setOpen] = useState(false)
  const [renaming, setRenaming] = useState(false)
  const [name, setName] = useState(category.name)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const handleClick = (e: MouseEvent): void => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [open])

  const commitRename = (): void => {
    const trimmed = name.trim()
    setRenaming(false)
    if (trimmed && trimmed !== category.name) {
      renameCategory(category.id, trimmed, category.timer_enabled === 1)
    } else {
      setName(category.name)
    }
  }

  const handleToggleTimer = (): void => {
    renameCategory(category.id, category.name, category.timer_enabled !== 1)
    setOpen(false)
  }

  const handleDelete = (): void => {
    setOpen(false)
    if (window.confirm(`Delete "${category.name}" and all its tasks? This cannot be undone.`)) {
      removeCategory(category.id)
    }
  }

  if (renaming) {
    return (
      <input
        autoFocus
        value={name}
        onChange={(e) => setName(e.target.value)}
        onBlur={commitRename}
        onKeyDown={(e) => {
          if (e.key === 'Enter') commitRename()
          if (e.key === 'Escape') {
            setName(category.name)
            setRenaming(false)
          }
        }}
        className="bg-gray-800 border border-indigo-500 rounded px-1.5 py-0.5 text-sm text-white w-28 focus:outline-none"
      />
    )
  }

  return (
    <div className="relative flex-shrink-0" ref={menuRef}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="text-gray-500 hover:text-gray-300 px-1.5 transition-colors"
      >
        ⋯
      </button>
      {open && (
        <div className="absolute right-0 top-full mt-1 w-52 bg-gray-800 border border-gray-700 rounded-lg shadow-xl z-20 py-1 text-sm">
          <button
            onClick={() => setRenaming(true)}
            className="w-full text-left px-3 py-1.5 text-gray-200 hover:bg-gray-700"
          >
            Rename
          </button>
          <button
            onClick={handleToggleTimer}
            className="w-full text-left px-3 py-1.5 text-gray-200 hover:bg-gray-700"
          >
            {category.timer_enabled === 1 ? 'Turn timer off' : 'Turn timer on'}
          </button>
          <button
            onClick={handleDelete}
            className="w-full text-left px-3 py-1.5 text-red-400 hover:bg-gray-700"
          >
            Delete category
          </button>
        </div>
      )}
    </div>
  )
}
