import { StrictMode, act, type ReactNode } from 'react'
import { createRoot, type Root } from 'react-dom/client'

// React に act() 環境であることを伝える
;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

interface RenderHookResult<T, P> {
  result: { current: T }
  rerender: (props: P) => void
  unmount: () => void
}

/**
 * フックを最小構成でマウントするテスト用ヘルパー。
 * 既定で StrictMode を有効にして、開発時の二重実行でも壊れないことを確認する。
 */
export function renderHook<T, P>(
  hook: (props: P) => T,
  options: { initialProps: P; strict?: boolean },
): RenderHookResult<T, P> {
  const { initialProps, strict = true } = options
  const container = document.createElement('div')
  const root: Root = createRoot(container)
  const result = {} as { current: T }

  function Probe({ hookProps }: { hookProps: P }) {
    result.current = hook(hookProps)
    return null
  }

  const wrap = (node: ReactNode) => (strict ? <StrictMode>{node}</StrictMode> : node)
  const render = (props: P) => {
    act(() => {
      root.render(wrap(<Probe hookProps={props} />))
    })
  }

  render(initialProps)

  return {
    result,
    rerender: render,
    unmount: () => {
      act(() => {
        root.unmount()
      })
    },
  }
}
