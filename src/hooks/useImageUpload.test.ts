// @vitest-environment happy-dom
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useImageUpload } from './useImageUpload'

const MB = 1024 * 1024

function makeFile(name: string, type: string, size: number): File {
  return { name, type, size } as unknown as File
}

function setupFileReaderMock() {
  vi.stubGlobal(
    'FileReader',
    class {
      result: string | null = null
      onload: ((e: { target: { result: string | null } }) => void) | null = null

      readAsDataURL(file: { type: string }) {
        this.result = `data:${file.type};base64,mockdata`
        this.onload?.({ target: this })
      }
    },
  )
}

function setupImageMock(width: number, height: number) {
  vi.stubGlobal(
    'Image',
    class {
      naturalWidth = width
      naturalHeight = height
      onload: (() => void) | null = null

      set src(_v: string) {
        this.onload?.()
      }
      get src() {
        return ''
      }
    },
  )
}

beforeEach(() => {
  vi.unstubAllGlobals()
})

describe('useImageUpload', () => {
  it('HEIC file → error === unsupported_type, image === null', () => {
    setupFileReaderMock()
    setupImageMock(390, 844)
    const { result } = renderHook(() => useImageUpload('iphone'))

    act(() => {
      result.current.upload(makeFile('photo.heic', 'image/heic', 1024))
    })

    expect(result.current.error).toBe('unsupported_type')
    expect(result.current.image).toBeNull()
  })

  it('20MB+ file → error === file_too_large, FileReader not called', () => {
    const readAsDataURL = vi.fn()
    vi.stubGlobal('FileReader', class {
      result = null
      onload = null
      readAsDataURL = readAsDataURL
    })
    setupImageMock(390, 844)
    const { result } = renderHook(() => useImageUpload('iphone'))

    act(() => {
      result.current.upload(makeFile('big.png', 'image/png', 20 * MB + 1))
    })

    expect(result.current.error).toBe('file_too_large')
    expect(readAsDataURL).not.toHaveBeenCalled()
  })

  it('valid PNG → image.dataUrl starts with data:image/png;base64,', () => {
    setupFileReaderMock()
    setupImageMock(390, 844)
    const { result } = renderHook(() => useImageUpload('iphone'))

    act(() => {
      result.current.upload(makeFile('photo.png', 'image/png', 1024))
    })

    expect(result.current.image?.dataUrl).toMatch(/^data:image\/png;base64,/)
  })

  it('portrait PNG 390×844, iphone → aspectWarning === false', () => {
    setupFileReaderMock()
    setupImageMock(390, 844)
    const { result } = renderHook(() => useImageUpload('iphone'))

    act(() => {
      result.current.upload(makeFile('photo.png', 'image/png', 1024))
    })

    expect(result.current.image?.aspectWarning).toBe(false)
  })

  it('landscape PNG 1920×1080, iphone → aspectWarning === true', () => {
    setupFileReaderMock()
    setupImageMock(1920, 1080)
    const { result } = renderHook(() => useImageUpload('iphone'))

    act(() => {
      result.current.upload(makeFile('photo.png', 'image/png', 1024))
    })

    expect(result.current.image?.aspectWarning).toBe(true)
  })

  it('remove() → image === null, error === null', () => {
    setupFileReaderMock()
    setupImageMock(390, 844)
    const { result } = renderHook(() => useImageUpload('iphone'))

    act(() => {
      result.current.upload(makeFile('photo.png', 'image/png', 1024))
    })

    expect(result.current.image).not.toBeNull()

    act(() => {
      result.current.remove()
    })

    expect(result.current.image).toBeNull()
    expect(result.current.error).toBeNull()
  })

  it('error state then valid upload → error becomes null', () => {
    setupFileReaderMock()
    setupImageMock(390, 844)
    const { result } = renderHook(() => useImageUpload('iphone'))

    act(() => {
      result.current.upload(makeFile('photo.heic', 'image/heic', 1024))
    })

    expect(result.current.error).toBe('unsupported_type')

    act(() => {
      result.current.upload(makeFile('photo.png', 'image/png', 1024))
    })

    expect(result.current.error).toBeNull()
  })
})
