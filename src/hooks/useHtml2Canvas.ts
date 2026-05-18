'use client'

import { useState } from 'react'
import html2canvas from 'html2canvas'
import { DESIGN_TOKENS } from '@/lib/canvas'

function downloadPng(dataUrl: string, filename: string) {
  const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent)
  if (isIos) {
    window.open(dataUrl, '_blank')
    return
  }
  const a = document.createElement('a')
  a.href = dataUrl
  a.download = filename
  a.click()
}

export function useHtml2Canvas() {
  const [isCapturing, setIsCapturing] = useState(false)
  const [captureError, setCaptureError] = useState<'canvas_capture_failed' | null>(null)

  async function capture(el: HTMLElement, filename: string): Promise<void> {
    if (isCapturing) return
    setCaptureError(null)
    setIsCapturing(true)
    try {
      await document.fonts.ready

      const svgImages = el.querySelectorAll('image')
      await Promise.all(
        [...svgImages].map((img) => {
          const href = img.getAttribute('href') || img.getAttribute('xlink:href') || ''
          if (href.startsWith('data:')) return Promise.resolve()
          return new Promise<void>((resolve) => img.addEventListener('load', () => resolve()))
        })
      )

      const canvas = await html2canvas(el, {
        scale: DESIGN_TOKENS.canvas.exportScale,
        useCORS: false,
        logging: false,
      })
      const dataUrl = canvas.toDataURL('image/png')
      downloadPng(dataUrl, filename)
    } catch {
      setCaptureError('canvas_capture_failed')
    } finally {
      setIsCapturing(false)
    }
  }

  return { capture, isCapturing, captureError }
}
