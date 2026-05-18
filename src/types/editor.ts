export type ImageMode = 'thumbnail' | 'detail'
export type BackgroundPreset = 'dark-flat' | 'dark-noise' | 'dark-grid'
export type DeviceTarget = 'iphone' | 'imac'

export interface UploadedImage {
  dataUrl: string
  naturalWidth: number
  naturalHeight: number
  aspectWarning: boolean
}

export interface EditorState {
  mode: ImageMode
  mobileImage: UploadedImage | null
  desktopImage: UploadedImage | null
  projectName: string
  projectDesc: string
  background: BackgroundPreset
}

export type ValidationError = 'unsupported_type' | 'file_too_large' | 'canvas_capture_failed'

export type ValidationResult =
  | { ok: true }
  | { ok: false; error: ValidationError }
