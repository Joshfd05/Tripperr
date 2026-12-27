import { useLayoutEffect, useRef, useState } from 'react'
import { FileDown, LogOut } from 'lucide-react'
import { APP_NAME } from '../lib/constants'
import { familyName } from '../lib/format'

type HeaderBarProps = {
  email: string
  exporting: boolean
  onExport: () => void
  onSignOut: () => void
}

export function HeaderBar({ email, exporting, onExport, onSignOut }: HeaderBarProps) {
  const headerRef = useRef<HTMLElement>(null)
  const [height, setHeight] = useState(0)

  useLayoutEffect(() => {
    const node = headerRef.current
    if (!node) return

    const update = () => setHeight(node.getBoundingClientRect().height)
    update()

    const observer = new ResizeObserver(update)
    observer.observe(node)
    window.addEventListener('resize', update)
    window.visualViewport?.addEventListener('resize', update)

    return () => {
      observer.disconnect()
      window.removeEventListener('resize', update)
      window.visualViewport?.removeEventListener('resize', update)
    }
  }, [])

  return (
    <>
      <header ref={headerRef} className="app-header">
        <div className="mx-auto flex w-full max-w-lg items-center gap-3">
          <img
            src="/logo.png"
            alt=""
            className="h-10 w-10 shrink-0 rounded-xl object-cover"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-palladian">{APP_NAME}</p>
            <p className="truncate text-xs text-oatmeal">{familyName(email)}</p>
          </div>
          <button
            type="button"
            onClick={onExport}
            disabled={exporting}
            className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl border border-line bg-navy px-3 text-xs font-medium text-palladian disabled:opacity-50"
          >
            <FileDown className="h-4 w-4 text-flame" />
            {exporting ? 'Exporting…' : 'Export PDF'}
          </button>
          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line bg-navy text-oatmeal"
            aria-label="Sign out"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </header>
      <div aria-hidden="true" style={{ height }} />
    </>
  )
}
