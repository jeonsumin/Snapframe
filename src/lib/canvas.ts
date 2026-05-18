import type { ImageMode, DeviceTarget, ValidationResult } from '../types/editor'

export const DESIGN_TOKENS = {
  canvas: {
    thumbnail: { w: 1200, h: 750 },
    detail: { w: 1600, h: 900 },
    exportScale: 2,
  },
  padding: {
    outer: 80,
    textGap: 16,
  },
  text: {
    nameRatio: 0.035,
    descRatio: 0.016,
    color: '#ffffff',
    fontFamily: 'Inter, "Noto Sans KR", ui-sans-serif',
    nameWeight: 700,
    descWeight: 400,
    lineHeight: 1.3,
    letterSpacing: '-0.02em',
    maxNameLines: 1,
    maxDescLines: 2,
  },
  mockup: {
    iphone: {
      viewBox: '0 0 290 628',
      screenX: 8,
      screenY: 8,
      screenW: 274,
      screenH: 574,
      screenRx: 42,
      thumbnailH: 580,
      detailH: 580,
    },
    imac: {
      viewBox: '0 0 860 640',
      screenX: 20,
      screenY: 18,
      screenW: 820,
      screenH: 464,
      thumbnailH: 350,
      detailH: 518,
    },
  },
  placeholder: {
    screenFill: '#1a1a1a',
    opacity: 0.3,
  },
  background: {
    'dark-flat': { color: '#0f0f0f' },
    'dark-noise': { color: '#0f0f0f', overlay: 'noise' as const },
    'dark-grid': { color: '#0f0f0f', overlay: 'grid' as const },
  },
} as const

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_FILE_SIZE = 20 * 1024 * 1024

export function validateFile(file: File): ValidationResult {
  const name = file.name.toLowerCase()
  if (!ALLOWED_TYPES.includes(file.type) || name.endsWith('.heic') || name.endsWith('.heif')) {
    return { ok: false, error: 'unsupported_type' }
  }
  if (file.size > MAX_FILE_SIZE) {
    return { ok: false, error: 'file_too_large' }
  }
  return { ok: true }
}

const MOCKUP_RATIOS: Record<DeviceTarget, number> = {
  iphone: 9 / 19.5,
  imac: 16 / 10,
}

export function getAspectWarning(naturalWidth: number, naturalHeight: number, target: DeviceTarget): boolean {
  const actual = naturalWidth / naturalHeight
  const expected = MOCKUP_RATIOS[target]
  return Math.abs(actual - expected) / expected > 0.2
}

export function toFilename(projectName: string, mode: ImageMode): string {
  const slug =
    projectName
      .toLowerCase()
      .replace(/[^a-z0-9가-힣\s-]/g, '')
      .replace(/\s+/g, '-')
      .slice(0, 40) || 'untitled'
  return `${slug}-${mode}.png`
}

export function calculatePreviewScale(
  canvasW: number,
  canvasH: number,
  availableW: number,
  availableH: number
): number {
  return Math.min(availableW / canvasW, availableH / canvasH) * 0.92
}
