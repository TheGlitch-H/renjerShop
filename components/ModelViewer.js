'use client';
import { useEffect } from 'react';

export default function ModelViewer({ src, alt }) {
  useEffect(() => { import('@google/model-viewer'); }, []);
  return (
    <model-viewer
      src={src}
      alt={alt}
      camera-controls="true"
      auto-rotate="true"
      shadow-intensity="1"
      touch-action="pan-y"
      style={{ width: '100%', height: '100%', background: 'transparent' }}
    />
  );
}
