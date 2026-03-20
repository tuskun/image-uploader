import type { ReactNode, CSSProperties } from 'react'
import type { SvgEditorResult, LocaleProvider } from '@tuskun/svg-editor'

export interface AspectRatioOption {
  label: string
  value: number | 'free'
}

export interface UploadResult {
  file: File
  blob: Blob
  dataUrl: string
  width: number
  height: number
  originalFile: File
  isSvg: boolean
  svgContent?: string
}

export interface CropArea {
  x: number
  y: number
  width: number
  height: number
}

export interface ImageUploaderProps {
  /** Callback when upload/crop is complete */
  onUpload: (result: UploadResult) => void
  /** Initial aspect ratio */
  aspectRatio?: number | 'free'
  /** Whether user can change aspect ratio before cropping */
  allowAspectRatioChange?: boolean
  /** List of available aspect ratios */
  availableAspectRatios?: AspectRatioOption[]
  /** Minimum width for the final image */
  minWidth?: number
  /** Minimum height for the final image */
  minHeight?: number
  /** Maximum width for the final image (downscales if exceeded) */
  maxWidth?: number
  /** Maximum height for the final image (downscales if exceeded) */
  maxHeight?: number
  /** Output format */
  outputFormat?: 'jpeg' | 'png' | 'webp'
  /** Output quality (0-1) */
  outputQuality?: number
  /** Maximum file size in bytes */
  maxFileSizeBytes?: number
  /** Accepted file types */
  accept?: string[]
  /** Current image URL for preview */
  currentUrl?: string
  /** Current image alt text */
  currentAlt?: string
  /** Whether to enable SVG editor for SVG files */
  enableSvgEditor?: boolean
  /** Whether to show a preview of the current/uploaded image */
  showPreview?: boolean
  /** Disabled state */
  disabled?: boolean
  /** Loading state */
  loading?: boolean
  /** Callback when image is removed */
  onRemove?: () => void
  /** Localization provider */
  localeProvider?: LocaleProvider
  /** CSS class */
  className?: string
  /** Inline style */
  style?: CSSProperties
  /** Preview size variant */
  previewSize?: 'sm' | 'md' | 'lg'
  /** Preview shape variant */
  previewShape?: 'square' | 'circle'
}
