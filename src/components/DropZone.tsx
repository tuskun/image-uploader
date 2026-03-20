import React, { useState, useRef, useId } from 'react'
import { Upload } from 'lucide-react'

interface DropZoneProps {
  onFile: (file: File) => void
  accept?: string[]
  maxSize?: number
  disabled?: boolean
  loading?: boolean
}

export function DropZone({ onFile, accept = ['image/*'], maxSize, disabled, loading }: DropZoneProps) {
  const [isDragOver, setIsDragOver] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const id = useId()

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    if (!disabled) setIsDragOver(true)
  }

  const handleDragLeave = () => {
    setIsDragOver(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
    if (disabled || loading) return

    const file = e.dataTransfer.files[0]
    if (file) validateAndProcess(file)
  }

  const validateAndProcess = (file: File) => {
    if (maxSize && file.size > maxSize) {
      alert(`File size exceeds ${maxSize / 1024 / 1024}MB limit.`)
      return
    }
    // Simple MIME check
    const isAccepted = accept.some(a => {
      if (a === 'image/*') return file.type.startsWith('image/')
      return file.type === a
    })

    if (!isAccepted) {
      alert('File type not accepted.')
      return
    }

    onFile(file)
  }

  return (
    <div
      role="button"
      tabIndex={disabled ? -1 : 0}
      onClick={() => !disabled && !loading && inputRef.current?.click()}
      onKeyDown={(e) => {
        if (!disabled && !loading && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault()
          inputRef.current?.click()
        }
      }}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '160px',
        padding: '24px',
        background: isDragOver ? 'var(--color-brand-light, #eff6ff)' : '#fff',
        border: `1px dashed ${isDragOver ? 'var(--color-brand, #3b82f6)' : 'var(--color-border, #e2e8f0)'}`,
        borderRadius: '3px',
        cursor: disabled || loading ? 'not-allowed' : 'pointer',
        opacity: disabled || loading ? 0.6 : 1,
        transition: 'all 150ms',
        textAlign: 'center',
        gap: '12px',
      }}
      aria-label="Upload image"
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept.join(',')}
        style={{ display: 'none' }}
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) validateAndProcess(file)
        }}
        aria-hidden="true"
      />

      <div
        style={{
          width: '40px',
          height: '40px',
          borderRadius: '50%',
          background: 'var(--color-surface, #f8fafc)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: isDragOver ? 'var(--color-brand, #3b82f6)' : 'var(--color-text-light, #94a3b8)',
        }}
      >
        <Upload size={20} />
      </div>

      <div>
        <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--color-text, #0f172a)' }}>
          {loading ? 'Processing...' : 'Click to upload or drag and drop'}
        </div>
        {!loading && (
          <div style={{ fontSize: '12px', color: 'var(--color-text-light, #94a3b8)', marginTop: '4px' }}>
            {accept.join(', ')} (Max {maxSize ? maxSize / 1024 / 1024 : '10'}MB)
          </div>
        )}
      </div>
    </div>
  )
}
