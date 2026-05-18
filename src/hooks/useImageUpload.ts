'use client'

import { useState } from 'react'
import type { DeviceTarget, UploadedImage, ValidationError } from '@/types/editor'
import { validateFile, getAspectWarning } from '@/lib/canvas'

export function useImageUpload(target: DeviceTarget): {
  image: UploadedImage | null
  upload: (file: File) => void
  remove: () => void
  error: ValidationError | null
} {
  const [image, setImage] = useState<UploadedImage | null>(null)
  const [error, setError] = useState<ValidationError | null>(null)

  function upload(file: File) {
    setError(null)
    const result = validateFile(file)
    if (!result.ok) {
      setError(result.error)
      return
    }

    const reader = new FileReader()
    reader.onload = (e) => {
      const dataUrl = (e.target as FileReader).result as string
      const img = new Image()
      img.onload = () => {
        const aspectWarning = getAspectWarning(img.naturalWidth, img.naturalHeight, target)
        setImage({
          dataUrl,
          naturalWidth: img.naturalWidth,
          naturalHeight: img.naturalHeight,
          aspectWarning,
        })
      }
      img.src = dataUrl
    }
    reader.readAsDataURL(file)
  }

  function remove() {
    setImage(null)
    setError(null)
  }

  return { image, upload, remove, error }
}
