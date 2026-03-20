import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react'
import type { CropArea } from '../types'

interface CropEngineProps {
  imageSrc: string
  aspectRatio: number | 'free'
  onCropChange: (area: CropArea) => void
  onCropComplete: (area: CropArea) => void
  zoom: number
  rotation: number
}

/**
 * Custom Cropping Engine - Replaces react-easy-crop
 * Handles image positioning, scaling and calculates crop coordinates.
 */
export function CropEngine({
  imageSrc,
  aspectRatio,
  onCropChange,
  onCropComplete,
  zoom,
  rotation,
}: CropEngineProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [imageSize, setImageSize] = useState({ width: 0, height: 0 })
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [isDragging, setIsDragging] = useState(false)
  const dragStart = useRef({ x: 0, y: 0 })

  // Load image to get original dimensions
  useEffect(() => {
    const img = new Image()
    img.onload = () => {
      setImageSize({ width: img.width, height: img.height })
      // Reset offset to center
      setOffset({ x: 0, y: 0 })
    }
    img.src = imageSrc
  }, [imageSrc])

  // Calculate crop box dimensions based on container and aspect ratio
  const cropBox = useMemo(() => {
    if (!containerRef.current || imageSize.width === 0) return { width: 0, height: 0, top: 0, left: 0 }
    
    const cw = containerRef.current.clientWidth - 40 // padding
    const ch = containerRef.current.clientHeight - 40
    
    let bw = cw
    let bh = ch

    if (aspectRatio !== 'free') {
      if (cw / ch > aspectRatio) {
        bw = ch * aspectRatio
      } else {
        bh = cw / aspectRatio
      }
    }

    return {
      width: bw,
      height: bh,
      top: (containerRef.current.clientHeight - bh) / 2,
      left: (containerRef.current.clientWidth - bw) / 2,
    }
  }, [aspectRatio, imageSize.width])

  // Calculate coordinates in original image pixels
  const getPixelCrop = useCallback((currentOffset: { x: number, y: number }, currentZoom: number) => {
    if (!containerRef.current || imageSize.width === 0 || cropBox.width === 0) return null

    // Scale of image relative to its "contain" fit in cropBox
    const baseScale = Math.min(cropBox.width / imageSize.width, cropBox.height / imageSize.height)
    const totalScale = baseScale * currentZoom

    // The pixel coordinates on the original image
    // Offset is how much the IMAGE has moved relative to the CENTER of the crop box
    const x = (imageSize.width / 2) - (currentOffset.x / totalScale) - (cropBox.width / (2 * totalScale))
    const y = (imageSize.height / 2) - (currentOffset.y / totalScale) - (cropBox.height / (2 * totalScale))
    const width = cropBox.width / totalScale
    const height = cropBox.height / totalScale

    return { x, y, width, height }
  }, [imageSize, cropBox])

  // Handle Dragging
  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true)
    dragStart.current = { x: e.clientX - offset.x, y: e.clientY - offset.y }
  }

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isDragging) return
    const newOffset = { x: e.clientX - dragStart.current.x, y: e.clientY - dragStart.current.y }
    setOffset(newOffset)
    
    const pixelCrop = getPixelCrop(newOffset, zoom)
    if (pixelCrop) onCropChange(pixelCrop)
  }, [isDragging, zoom, getPixelCrop, onCropChange])

  const handleMouseUp = useCallback(() => {
    if (isDragging) {
      setIsDragging(false)
      const pixelCrop = getPixelCrop(offset, zoom)
      if (pixelCrop) onCropComplete(pixelCrop)
    }
  }, [isDragging, offset, zoom, getPixelCrop, onCropComplete])

  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove)
      window.addEventListener('mouseup', handleMouseUp)
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseup', handleMouseUp)
    }
  }, [isDragging, handleMouseMove, handleMouseUp])

  // Initial calculation
  useEffect(() => {
    if (imageSize.width > 0 && cropBox.width > 0) {
      const pixelCrop = getPixelCrop(offset, zoom)
      if (pixelCrop) {
        onCropChange(pixelCrop)
        onCropComplete(pixelCrop)
      }
    }
  }, [imageSize, cropBox, zoom, onCropChange, onCropComplete]) // offset purposefully omitted for initial auto-center

  return (
    <div
      ref={containerRef}
      style={{
        position: 'relative',
        width: '100%',
        height: '400px',
        background: '#1a1a1a',
        overflow: 'hidden',
        cursor: isDragging ? 'grabbing' : 'grab',
        userSelect: 'none',
        touchAction: 'none',
      }}
      onMouseDown={handleMouseDown}
    >
      {/* Image Layer */}
      {imageSize.width > 0 && (
        <img
          src={imageSrc}
          alt=""
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            maxWidth: 'none',
            transform: `translate(-50%, -50%) translate(${offset.x}px, ${offset.y}px) scale(${zoom}) rotate(${rotation}deg)`,
            width: cropBox.width > 0 ? (imageSize.width * (Math.min(cropBox.width / imageSize.width, cropBox.height / imageSize.height))) : 'auto',
            pointerEvents: 'none',
          }}
        />
      )}

      {/* Mask Layer (Overlay) */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          boxShadow: `0 0 0 9999px rgba(0, 0, 0, 0.7)`,
          width: cropBox.width,
          height: cropBox.height,
          transform: `translate(${cropBox.left}px, ${cropBox.top}px)`,
          pointerEvents: 'none',
          border: '1px solid rgba(255, 255, 255, 0.5)',
          borderRadius: '3px',
        }}
      />
    </div>
  )
}
