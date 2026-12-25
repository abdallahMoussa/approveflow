'use client'

import { Monitor, Moon, Sun } from 'lucide-react'
import { useState } from 'react'
import { THEME_COOKIE, THEMES, type Theme } from '@/domain/theme'
import { useI18n } from '@/i18n/provider'

const ICONS = { system: Monitor, light: Sun, dark: Moon }

const ONE_YEAR = 60 * 60 * 24 * 365

function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme
  document.cookie = `${THEME_COOKIE}=${theme}; path=/; max-age=${ONE_YEAR}; samesite=lax`
}

export function ThemePicker({ initialTheme }: { initialTheme: Theme }) {
  const [selected, setSelected] = useState(initialTheme)
  const messages = useI18n().messages.theme

  return (
    <fieldset className="flex rounded-md border border-line bg-surface p-1">
      <legend className="sr-only">{messages.label}</legend>
      {THEMES.map((theme) => {
        const Icon = ICONS[theme]
        return (
          <label
            key={theme}
            className="flex min-h-8 cursor-pointer items-center gap-1.5 rounded px-2.5 text-sm text-ink-muted has-checked:bg-accent-soft has-checked:font-medium has-checked:text-accent has-focus-visible:outline-2 has-focus-visible:outline-accent"
          >
            <input
              type="radio"
              name="theme"
              value={theme}
              checked={selected === theme}
              onChange={() => {
                setSelected(theme)
                applyTheme(theme)
              }}
              className="sr-only"
            />
            <Icon aria-hidden className="size-4" />
            {messages[theme]}
          </label>
        )
      })}
    </fieldset>
  )
}
