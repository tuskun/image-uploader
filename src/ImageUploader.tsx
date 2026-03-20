import React, { useState, useCallback, useMemo } from 'react'
import type { ImageUploaderProps, CropArea, UploadResult, AspectRatioOption } from './types'
import { DropZone } from './components/DropZone'
import { Preview } from './components/Preview'
import { CropEngine } from './components/CropEngine'
import { AspectRatioSelector, DEFAULT_ASPECT_RATIOS } from './components/AspectRatioSelector'
import { getCroppedImg, blobToFile, getImageDimensions } from './utils/cropUtils'
import { RotateCw, ZoomIn, ZoomOut, X, Check } from 'lucide-react'

// Optional SvgEditor integration
// We assume it's available via peer dependency
import { SvgEditor } from '@tuskun/svg-editor'

const CSS_VARS = `
  :where([data-tuskun-image-uploader]) {
    --radius-md: 3px;
  }
`

export function ImageUploader({
  onUpload,
  aspectRatio = 'free',
  allowAspectRatioChange = true,
  availableAspectRatios = DEFAULT_ASPECT_RATIOS,
  minWidth = 0,
  minHeight = 0,
  maxWidth,
  maxHeight,
  outputFormat = 'png',
  outputQuality = 0.92,
  maxFileSizeBytes = 10 * 1024 * 1024,
  accept = ['image/*'],
  currentUrl,
  currentAlt,
  enableSvgEditor = true,
  showPreview = true,
  disabled = false,
  loading = false,
  onRemove,
  localeProvider,
  className,
  style,
  previewSize = 'md',
  previewShape = 'square',
}: ImageUploaderProps) {
  const [step, setStep] = useState<'idle' | 'selecting-aspect' | 'cropping' | 'svg-editing'>('idle')
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [selectedImageSrc, setSelectedImageSrc] = useState<string | null>(null)
  const [currentAspect, setCurrentAspect] = useState<number | 'free'>(aspectRatio)
  const [zoom, setZoom] = useState(1)
  const [rotation, setRotation] = useState(0)
  const [pixelCrop, setPixelCrop] = useState<CropArea | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)

  // ── Handlers ──

  const handleFileSelect = useCallback(async (file: File) => {
    if (file.type === 'image/svg+xml' && enableSvgEditor) {
      const content = await file.text()
      setSelectedFile(file)
      setSelectedImageSrc(content)
      setStep('svg-editing')
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      setSelectedFile(file)
      setSelectedImageSrc(reader.result as string)
      if (allowAspectRatioChange) {
        setStep('selecting-aspect')
      } else {
        setStep('cropping')
      }
    }
    reader.readAsDataURL(file)
  }, [enableSvgEditor, allowAspectRatioChange])

  const handleAspectConfirm = useCallback(() => {
    setStep('cropping')
  }, [])

  const handleApplyCrop = useCallback(async () => {
    if (!selectedImageSrc || !pixelCrop || !selectedFile) return
    
    setIsProcessing(true)
    try {
      const blob = await getCroppedImg(
        selectedImageSrc,
        pixelCrop,
        rotation,
        outputFormat,
        outputQuality,
        maxWidth,
        maxHeight
      )
      
      const file = blobToFile(blob, selectedFile.name.replace(/\.[^/.]+$/, "") + `.${outputFormat}`)
      const { width, height } = await getImageDimensions(file)
      
      const result: UploadResult = {
        file,
        blob,
        dataUrl: URL.createObjectURL(blob),
        width,
        height,
        originalFile: selectedFile,
        isSvg: false,
      }
      
      onUpload(result)
      setStep('idle')
      setSelectedFile(null)
      setSelectedImageSrc(null)
    } catch (err) {
      console.error('Crop error:', err)
      alert('Failed to process image.')
    } finally {
      setIsProcessing(false)
    }
  }, [selectedImageSrc, pixelCrop, rotation, outputFormat, outputQuality, maxWidth, maxHeight, selectedFile, onUpload])

  const handleCancel = useCallback(() => {
    setStep('idle')
    setSelectedFile(null)
    setSelectedImageSrc(null)
    setZoom(1)
    setRotation(0)
  }, [])

  const handleSvgSave = useCallback((result: any) => {
    const uploadResult: UploadResult = {
      file: result.file,
      blob: result.blob,
      dataUrl: result.dataUrl,
      width: result.width,
      height: result.height,
      originalFile: selectedFile!,
      isSvg: true,
      svgContent: result.svgContent,
    }
    onUpload(uploadResult)
    setStep('idle')
    setSelectedFile(null)
    setSelectedImageSrc(null)
  }, [selectedFile, onUpload])

  // ── Render ──

  return (
    <div data-tuskun-image-uploader className={className} style={{ display: 'inline-block', ...style }}>
      <style>{CSS_VARS}</style>

      {/* Default View (Idle or Preview) */}
      {step === 'idle' && (
        <>
          {currentUrl && showPreview ? (
            <Preview
              url={currentUrl}
              alt={currentAlt}
              size={previewSize}
              shape={previewShape}
              onRemove={onRemove}
              onChange={() => !disabled && !loading && setSelectedFile(null)} // Re-trigger dropzone indirectly
              disabled={disabled || loading}
            />
          ) : (
            <DropZone
              onFile={handleFileSelect}
              accept={accept}
              maxSize={maxFileSizeBytes}
              disabled={disabled}
              loading={loading}
            />
          )}
        </>
      )}

      {/* Aspect Ratio Selection Overlay (Simple Inline) */}
      {step === 'selecting-aspect' && (
        <div 
          style={{ 
            border: '1px solid var(--color-border, #e2e8f0)', 
            borderRadius: '3px', 
            padding: '12px',
            background: '#fff',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px'
          }}
        >
          <div style={{ fontSize: '13px', fontWeight: 600 }}>Select Aspect Ratio</div>
          <AspectRatioSelector
            options={availableAspectRatios}
            value={currentAspect}
            onChange={setCurrentAspect}
          />
          <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
            <button
              onClick={handleCancel}
              style={{ padding: '6px 12px', fontSize: '12px', border: '1px solid #e2e8f0', background: '#fff', borderRadius: '3px', cursor: 'pointer' }}
            >
              Cancel
            </button>
            <button
              onClick={handleAspectConfirm}
              style={{ padding: '6px 12px', fontSize: '12px', background: 'var(--color-brand, #3b82f6)', color: '#fff', border: 'none', borderRadius: '3px', cursor: 'pointer' }}
            >
              Continue to Crop
            </button>
          </div>
        </div>
      )}

      {/* Cropping Modal Interface */}
      {step === 'cropping' && selectedImageSrc && (
        <div
          style={{
            position: 'fixed',
            top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(0,0,0,0.8)',
            zIndex: 2000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px'
          }}
        >
          <div 
            style={{ 
              width: '100%', 
              maxWidth: '600px', 
              background: '#fff', 
              borderRadius: '3px', 
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column'
            }}
            role="dialog"
            aria-modal="true"
          >
            {/* Header */}
            <div style={{ padding: '12px 16px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ fontSize: '14px', fontWeight: 600 }}>Crop Image</div>
              <button 
                onClick={handleCancel} 
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            {/* Engine */}
            <CropEngine
              imageSrc={selectedImageSrc}
              aspectRatio={currentAspect}
              zoom={zoom}
              rotation={rotation}
              onCropChange={(c) => setPixelCrop(c)}
              onCropComplete={(c) => setPixelCrop(c)}
            />

            {/* Controls */}
            <div style={{ padding: '16px', background: '#f8fafc', borderTop: '1px solid #e2e8f0' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1 }}>
                  <ZoomOut size={16} color="#64748b" />
                  <input
                    type="range"
                    min={1}
                    max={3}
                    step={0.1}
                    value={zoom}
                    onChange={(e) => setZoom(parseFloat(e.target.value))}
                    style={{ flex: 1, height: '4px', accentColor: 'var(--color-brand, #3b82f6)' }}
                    aria-label="Zoom"
                  />
                  <ZoomIn size={16} color="#64748b" />
                </div>
                <button
                  onClick={() => setRotation((r) => r + 90)}
                  style={{ 
                    display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 10px', 
                    fontSize: '12px', border: '1px solid #e2e8f0', background: '#fff', 
                    borderRadius: '3px', cursor: 'pointer' 
                  }}
                >
                  <RotateCw size={14} /> Rotate
                </button>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                <button
                  onClick={handleCancel}
                  disabled={isProcessing}
                  style={{ padding: '8px 16px', fontSize: '13px', border: '1px solid #e2e8f0', background: '#fff', borderRadius: '3px', cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  onClick={handleApplyCrop}
                  disabled={isProcessing}
                  style={{ 
                    padding: '8px 16px', fontSize: '13px', background: 'var(--color-brand, #3b82f6)', 
                    color: '#fff', border: 'none', borderRadius: '3px', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', gap: '6px'
                  }}
                >
                  {isProcessing ? 'Processing...' : <><Check size={16} /> Apply</>}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SVG Editor Overlay */}
      {step === 'svg-editing' && selectedImageSrc && (
        <div
          style={{
            position: 'fixed',
            top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(0,0,0,0.8)',
            zIndex: 2000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px'
          }}
        >
          <div style={{ width: '100%', maxWidth: '900px', height: '80vh', background: '#fff', borderRadius: '3px', overflow: 'hidden' }}>
             <SvgEditor
               svgContent={selectedImageSrc}
               onSave={handleSvgSave}
               onCancel={handleCancel}
               showCodeEditor={true}
             />
          </div>
        </div>
      )}
    </div>
  )
}
