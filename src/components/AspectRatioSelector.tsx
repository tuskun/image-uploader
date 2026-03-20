import React from 'react'
import type { AspectRatioOption } from '../types'

interface AspectRatioSelectorProps {
  options: AspectRatioOption[]
  value: number | 'free'
  onChange: (val: number | 'free') => void
}

export function AspectRatioSelector({ options, value, onChange }: AspectRatioSelectorProps) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', padding: '12px' }}>
      {options.map((opt) => (
        <button
          key={opt.label}
          type="button"
          onClick={() => onChange(opt.value)}
          style={{
            height: '28px',
            padding: '0 10px',
            fontSize: '12px',
            fontWeight: 500,
            background: value === opt.value ? 'var(--color-brand, #3b82f6)' : '#fff',
            color: value === opt.value ? '#fff' : 'var(--color-text, #4b5563)',
            border: `1px solid ${value === opt.value ? 'var(--color-brand, #3b82f6)' : 'var(--color-border, #e2e8f0)'}`,
            borderRadius: '3px',
            cursor: 'pointer',
            transition: 'all 120ms',
          }}
        >
          {opt.label}
        </button>
      ))}
    </div>
  )
}

export const DEFAULT_ASPECT_RATIOS: AspectRatioOption[] = [
  { label: 'Free', value: 'free' },
  { label: '1:1', value: 1 },
  { label: '4:3', value: 4 / 3 },
  { label: '16:9', value: 16 / 9 },
  { label: '3:2', value: 3 / 2 },
  { label: '2:3', value: 2 / 3 },
]
