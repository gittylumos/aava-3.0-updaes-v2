import { AnimatePresence, motion } from 'motion/react'
import type { Theme } from '../../state/theme'
import { IconMoon, IconSun } from './icons'
import { Tooltip } from './Tooltip'

/* The header's theme switch. One control for every screen; the caller passes
   the button treatment of the header it sits in. */
export function ThemeToggle({ theme, onToggle, className = 'icon-btn', style, align }: {
  theme: Theme
  onToggle: () => void
  className?: string
  style?: React.CSSProperties
  align?: 'start' | 'center' | 'end'
}) {
  const label = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
  return (
    <Tooltip label={label} side="bottom" align={align}>
      <button type="button" aria-label={label} onClick={onToggle} className={className} style={style}>
        {/* Contextual icon transition — sun/moon cross-fade with
            scale + blur rather than a hard swap. */}
        <span className="relative grid h-[15px] w-[15px] place-items-center">
          <AnimatePresence initial={false} mode="popLayout">
            <motion.span
              key={theme}
              className="absolute inset-0 grid place-items-center"
              initial={{ scale: 0.25, opacity: 0, filter: 'blur(4px)' }}
              animate={{ scale: 1, opacity: 1, filter: 'blur(0px)' }}
              exit={{ scale: 0.25, opacity: 0, filter: 'blur(4px)' }}
              transition={{ type: 'spring', duration: 0.3, bounce: 0 }}
            >
              {theme === 'dark' ? <IconSun size={15} /> : <IconMoon size={15} />}
            </motion.span>
          </AnimatePresence>
        </span>
      </button>
    </Tooltip>
  )
}
