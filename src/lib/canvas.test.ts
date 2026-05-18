import { describe, it, expect } from 'vitest'
import { validateFile, getAspectWarning, toFilename, calculatePreviewScale } from './canvas'

function mockFile(name: string, type: string, size: number): File {
  return { name, type, size } as File
}

const MB = 1024 * 1024

describe('validateFile', () => {
  it('HEIC type → unsupported_type', () => {
    const f = mockFile('photo.heic', 'image/heic', 1024)
    expect(validateFile(f)).toEqual({ ok: false, error: 'unsupported_type' })
  })

  it('.heic extension → unsupported_type', () => {
    const f = mockFile('photo.heic', 'image/jpeg', 1024)
    expect(validateFile(f)).toEqual({ ok: false, error: 'unsupported_type' })
  })

  it('20MB + 1 byte → file_too_large', () => {
    const f = mockFile('big.png', 'image/png', 20 * MB + 1)
    expect(validateFile(f)).toEqual({ ok: false, error: 'file_too_large' })
  })

  it('exactly 20MB → ok', () => {
    const f = mockFile('ok.png', 'image/png', 20 * MB)
    expect(validateFile(f)).toEqual({ ok: true })
  })

  it('image/jpeg 1KB → ok', () => {
    const f = mockFile('photo.jpg', 'image/jpeg', 1024)
    expect(validateFile(f)).toEqual({ ok: true })
  })
})

describe('getAspectWarning', () => {
  it('iphone 390x844 (9:19.5) → false', () => {
    expect(getAspectWarning(390, 844, 'iphone')).toBe(false)
  })

  it('iphone 1920x1080 (16:9 landscape) → true', () => {
    expect(getAspectWarning(1920, 1080, 'iphone')).toBe(true)
  })

  it('iphone deviation exactly 19% → false', () => {
    const expected = 9 / 19.5
    const w = expected * 1.19
    expect(getAspectWarning(w, 1, 'iphone')).toBe(false)
  })

  it('iphone deviation exactly 21% → true', () => {
    const expected = 9 / 19.5
    const w = expected * 1.21
    expect(getAspectWarning(w, 1, 'iphone')).toBe(true)
  })

  it('imac 1920x1200 (16:10) → false', () => {
    expect(getAspectWarning(1920, 1200, 'imac')).toBe(false)
  })
})

describe('toFilename', () => {
  it('My Project + thumbnail → my-project-thumbnail.png', () => {
    expect(toFilename('My Project', 'thumbnail')).toBe('my-project-thumbnail.png')
  })

  it('한글 프로젝트 + detail → 한글-프로젝트-detail.png', () => {
    expect(toFilename('한글 프로젝트', 'detail')).toBe('한글-프로젝트-detail.png')
  })

  it('Project!@#$ → special chars removed', () => {
    expect(toFilename('Project!@#$', 'thumbnail')).toBe('project-thumbnail.png')
  })

  it('empty string → untitled-thumbnail.png', () => {
    expect(toFilename('', 'thumbnail')).toBe('untitled-thumbnail.png')
  })

  it('41-char name → slug max 40 chars', () => {
    const longName = 'a'.repeat(41)
    const result = toFilename(longName, 'thumbnail')
    const slug = result.replace('-thumbnail.png', '')
    expect(slug.length).toBeLessThanOrEqual(40)
  })
})

describe('calculatePreviewScale', () => {
  it('width-constrained canvas', () => {
    const scale = calculatePreviewScale(1200, 750, 600, 600)
    expect(scale).toBeCloseTo((600 / 1200) * 0.92)
  })

  it('height-constrained canvas', () => {
    const scale = calculatePreviewScale(1200, 750, 1200, 400)
    expect(scale).toBeCloseTo((400 / 750) * 0.92)
  })
})
