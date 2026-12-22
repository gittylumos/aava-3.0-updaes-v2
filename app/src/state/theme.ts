export type Theme = 'dark' | 'light'

/* index.html and interaction.html repeat this key in their inline boot script,
   which has to run before the bundle; theme.test.ts holds them together. */
export const THEME_KEY = 'aava-theme'

/* A getter, not a Storage: with site data blocked, merely reading
   `window.localStorage` throws, so the access itself has to sit in the try. */
type StorageSource = () => Pick<Storage, 'getItem' | 'setItem'>
const browserStorage: StorageSource = () => window.localStorage

/** Dark is the product's own look and the default everywhere — the OS is not
 *  consulted. An explicit choice overrides it and persists. */
export function readTheme(storage: StorageSource = browserStorage): Theme {
  try {
    return storage().getItem(THEME_KEY) === 'light' ? 'light' : 'dark'
  } catch {
    return 'dark'
  }
}

export function writeTheme(theme: Theme, storage: StorageSource = browserStorage) {
  try {
    storage().setItem(THEME_KEY, theme)
  } catch {
    // Storage blocked or full: the choice still holds for this visit.
  }
}

export const nextTheme = (theme: Theme): Theme => (theme === 'light' ? 'dark' : 'light')
