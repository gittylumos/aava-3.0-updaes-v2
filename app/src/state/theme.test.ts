import { describe, expect, it } from 'vitest'
import indexHtml from '../../index.html?raw'
import interactionHtml from '../../interaction.html?raw'
import { THEME_KEY, nextTheme, readTheme, writeTheme } from './theme'

function fakeStorage(seed: Record<string, string> = {}) {
  const data = new Map(Object.entries(seed))
  return {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
  }
}

const blocked = () => {
  throw new Error('SecurityError: storage is blocked')
}

describe('theme preference', () => {
  it('is dark until the user chooses otherwise', () => {
    expect(readTheme(fakeStorage)).toBe('dark')
  })

  it('remembers either choice on the next visit', () => {
    const storage = fakeStorage()
    writeTheme('light', () => storage)
    expect(readTheme(() => storage)).toBe('light')
    writeTheme('dark', () => storage)
    expect(readTheme(() => storage)).toBe('dark')
  })

  it('ignores a value it does not recognise', () => {
    expect(readTheme(() => fakeStorage({ [THEME_KEY]: 'sepia' }))).toBe('dark')
  })

  it('still works, unsaved, when the browser blocks storage', () => {
    expect(readTheme(blocked)).toBe('dark')
    expect(() => writeTheme('light', blocked)).not.toThrow()
  })

  it('toggles between the two', () => {
    expect(nextTheme('dark')).toBe('light')
    expect(nextTheme('light')).toBe('dark')
  })
})

/* Each page repeats the read as an inline script, because it has to run before
   the bundle does. Run the real script so the copies cannot drift from theme.ts. */
describe.each([
  ['index.html', indexHtml],
  ['interaction.html', interactionHtml],
])('%s before first paint', (_name, html) => {
  function boot(getStorage: () => ReturnType<typeof fakeStorage>) {
    const script = /<script data-theme-init>([\s\S]*?)<\/script>/.exec(html)?.[1]
    if (!script) throw new Error('no theme-init script')
    const meta = { content: 'dark' }
    const document = {
      documentElement: { dataset: {} as Record<string, string> },
      querySelector: (s: string) => (s === 'meta[name="color-scheme"]' ? meta : null),
    }
    const window = { get localStorage() { return getStorage() } }
    new Function('window', 'document', script)(window, document)
    return { theme: document.documentElement.dataset.theme, scheme: meta.content }
  }

  it('applies a saved light choice', () => {
    expect(boot(() => fakeStorage({ [THEME_KEY]: 'light' }))).toEqual({ theme: 'light', scheme: 'light' })
  })

  it('is dark with nothing saved, or storage blocked', () => {
    expect(boot(fakeStorage)).toEqual({ theme: 'dark', scheme: 'dark' })
    expect(boot(blocked)).toEqual({ theme: 'dark', scheme: 'dark' })
  })
})
