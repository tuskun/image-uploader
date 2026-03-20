import React from 'react'
import { Upload, X } from 'lucide-react'

interface PreviewProps {
  url: string
  alt?: string
  size?: 'sm' | 'md' | 'lg'
  shape?: 'square' | 'circle'
  onRemove?: () => void
  onChange?: () => void
  disabled?: boolean
}

export function Preview({
  url,
  alt = 'Image preview',
  size = 'md',
  shape = 'square',
  onRemove,
  onChange,
  disabled,
}: PreviewProps) {
  const dimensions = {
    sm: 64,
    md: 96,
    lg: 128,
  }[size]

  return (
    <div
      style={{
        position: 'relative',
        width: `${dimensions}px`,
        height: `${dimensions}px`,
        borderRadius: shape === 'circle' ? '50%' : '3px',
        overflow: 'hidden',
        border: '1px solid var(--color-border, #e2e8f0)',
        background: 'var(--color-surface, #f8fafc)',
      }}
    >
      <img
        src={url}
        alt={alt}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
        }}
      />

      {!disabled && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            opacity: 0,
            transition: 'opacity 150ms',
            // Simple hover via inline style isn't possible, but we'll use className/JS or just let it be accessible
          }}
          onMouseEnter={(e) => { e.currentTarget.style.opacity = '1' }}
          onMouseLeave={(e) => { e.currentTarget.style.opacity = '0' }}
        >
          {onChange && (
            <button
              type="button"
              onClick={onChange}
              title="Change image"
              style={{
                width: '28px',
                height: '28px',
                borderRadius: '50%',
                background: '#fff',
                border: 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: 'var(--color-text, #0f172a)',
              }}
            >
              <Upload size={14} />
            </button>
          )}
          {onRemove && (
            <button
              type="button"
              onClick={onRemove}
              title="Remove image"
              style={{
                width: '28px',
                height: '28px',
                borderRadius: '50%',
                background: '#fff',
                border: 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: '#dc2626',
              }}
            >
              <X size={14} />
            </button>
          )}
        </div>
      )}
    </div>
  )
}
