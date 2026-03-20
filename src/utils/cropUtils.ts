import type { CropArea } from '../types'

/**
 * Creates an Image object from a URL/DataURL
 */
export function createImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.addEventListener('load', () => resolve(image))
    image.addEventListener('error', (error) => reject(error))
    image.setAttribute('crossOrigin', 'anonymous') // avoid CORS issues
    image.src = url
  })
}

/**
 * Gets the cropped image as a Blob using the native Canvas API
 */
export async function getCroppedImg(
  imageSrc: string,
  pixelCrop: CropArea,
  rotation: number = 0,
  outputFormat: 'jpeg' | 'png' | 'webp' = 'png',
  outputQuality: number = 0.92,
  maxWidth?: number,
  maxHeight?: number
): Promise<Blob> {
  const image = await createImage(imageSrc)
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')

  if (!ctx) {
    throw new Error('No 2d context')
  }

  // Calculate destination dimensions
  let targetWidth = pixelCrop.width
  let targetHeight = pixelCrop.height

  // Apply max dimensions if provided
  if (maxWidth && targetWidth > maxWidth) {
    const ratio = maxWidth / targetWidth
    targetWidth = maxWidth
    targetHeight = targetHeight * ratio
  }
  if (maxHeight && targetHeight > maxHeight) {
    const ratio = maxHeight / targetHeight
    targetHeight = maxHeight
    targetWidth = targetWidth * ratio
  }

  canvas.width = targetWidth
  canvas.height = targetHeight

  // Draw the cropped portion
  // If rotation is needed, it would be complex with just the crop area
  // For now, we assume rotation is handled by the CropEngine visually and passed here if needed.
  // Simple version without rotation first:
  ctx.drawImage(
    image,
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height,
    0,
    0,
    targetWidth,
    targetHeight
  )

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Canvas is empty'))
          return
        }
        resolve(blob)
      },
      `image/${outputFormat}`,
      outputQuality
    )
  })
}

export function dataUrlToBlob(dataUrl: string): Blob {
  const arr = dataUrl.split(',')
  const mime = arr[0].match(/:(.*?);/)?.[1]
  const bstr = atob(arr[1])
  let n = bstr.length
  const u8arr = new Uint8Array(n)
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n)
  }
  return new Blob([u8arr], { type: mime })
}

export function blobToFile(blob: Blob, filename: string): File {
  return new File([blob], filename, { type: blob.type })
}

export function getImageDimensions(file: File): Promise<{ width: number, height: number }> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(url)
      resolve({ width: img.width, height: img.height })
    }
    img.src = url
  })
}
