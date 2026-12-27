import { afterEach, describe, expect, it } from 'vitest'
import { getPlatform, isDesktop, isMobile, setPlatform } from '../platform'

describe('platform', () => {
  afterEach(() => {
    setPlatform('web')
  })

  it('既定は web', () => {
    expect(getPlatform()).toBe('web')
    expect(isDesktop()).toBe(false)
    expect(isMobile()).toBe(false)
  })

  it('設定したプラットフォームを返す', () => {
    setPlatform('desktop')
    expect(isDesktop()).toBe(true)
    expect(isMobile()).toBe(false)

    setPlatform('mobile')
    expect(isDesktop()).toBe(false)
    expect(isMobile()).toBe(true)
  })
})
