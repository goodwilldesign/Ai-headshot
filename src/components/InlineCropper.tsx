import { useState, useRef, useEffect } from 'react';
import { Check, X, ZoomIn, ZoomOut, Maximize2, RotateCcw } from 'lucide-react';

interface InlineCropperProps {
  imageUrl: string;
  onConfirm: (croppedImage: string, croppedBlob: Blob) => void;
  onCancel: () => void;
}

export function InlineCropper({ imageUrl, onConfirm, onCancel }: InlineCropperProps) {
  const [zoom, setZoom] = useState(1.2);
  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isProcessing, setIsProcessing] = useState(false);
  const [initialZoom, setInitialZoom] = useState(1.2);
  const [pinchStart, setPinchStart] = useState<{ distance: number; zoom: number } | null>(null);
  const [imageLoaded, setImageLoaded] = useState(false);
  const imageRef = useRef<HTMLImageElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!dragStart) return;
    e.preventDefault();
    setPosition({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y,
    });
  };

  const handleMouseUp = () => {
    setDragStart(null);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    setDragStart({ x: touch.clientX - position.x, y: touch.clientY - position.y });
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!dragStart) return;
    const touch = e.touches[0];
    setPosition({
      x: touch.clientX - dragStart.x,
      y: touch.clientY - dragStart.y,
    });
  };

  const handleTouchEnd = () => {
    setDragStart(null);
    setPinchStart(null);
  };

  const getTouchDistance = (touches: TouchList) => {
    const touch1 = touches[0];
    const touch2 = touches[1];
    const dx = touch1.clientX - touch2.clientX;
    const dy = touch1.clientY - touch2.clientY;
    return Math.sqrt(dx * dx + dy * dy);
  };

  const handlePinchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      const distance = getTouchDistance(e.touches);
      setPinchStart({ distance, zoom });
      setDragStart(null);
    }
  };

  const handlePinchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 2 && pinchStart) {
      e.preventDefault();
      const distance = getTouchDistance(e.touches);
      const scale = distance / pinchStart.distance;
      const newZoom = Math.max(0.5, Math.min(3, pinchStart.zoom * scale));
      setZoom(newZoom);
    }
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.1 : 0.1;
    setZoom(prev => Math.max(0.5, Math.min(3, prev + delta)));
  };

  const handleReset = () => {
    setZoom(initialZoom);
    setPosition({ x: 0, y: 0 });
  };

  const handleAutoFit = () => {
    if (!imageRef.current || !containerRef.current) return;

    const container = containerRef.current.getBoundingClientRect();
    const aspectRatio = 3 / 4;
    const cropWidth = Math.min(container.width * 0.8, 280);
    const cropHeight = cropWidth / aspectRatio;

    const img = imageRef.current;
    const imgAspect = img.naturalWidth / img.naturalHeight;
    const cropAspect = cropWidth / cropHeight;

    let newZoom: number;
    if (imgAspect > cropAspect) {
      newZoom = cropHeight / img.naturalHeight * (container.height / cropHeight) * 1.1;
    } else {
      newZoom = cropWidth / img.naturalWidth * (container.width / cropWidth) * 1.1;
    }

    const calculatedZoom = Math.max(0.5, Math.min(3, newZoom));
    setZoom(calculatedZoom);
    setInitialZoom(calculatedZoom);
    setPosition({ x: 0, y: 0 });
  };

  useEffect(() => {
    if (imageLoaded && imageRef.current && containerRef.current) {
      handleAutoFit();
    }
  }, [imageLoaded]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCancel();
      } else if (e.key === 'Enter') {
        handleConfirm();
      } else if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        adjustZoom(0.2);
      } else if (e.key === '-') {
        e.preventDefault();
        adjustZoom(-0.2);
      } else if (e.key === '0' || e.key.toLowerCase() === 'r') {
        e.preventDefault();
        handleReset();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [zoom, onCancel]);

  const getCroppedImage = async (): Promise<{ url: string; blob: Blob }> => {
    if (!imageRef.current || !containerRef.current) {
      throw new Error('Image not loaded');
    }

    const image = imageRef.current;
    const container = containerRef.current;

    const containerRect = container.getBoundingClientRect();
    const aspectRatio = 3 / 4;
    const cropWidth = Math.min(containerRect.width * 0.8, 280);
    const cropHeight = cropWidth / aspectRatio;

    const canvas = document.createElement('canvas');
    canvas.width = 600;
    canvas.height = 800;
    const ctx = canvas.getContext('2d');

    if (!ctx) {
      throw new Error('Failed to get canvas context');
    }

    const imageRect = image.getBoundingClientRect();
    const centerX = containerRect.width / 2;
    const centerY = containerRect.height / 2;

    const scaleX = image.naturalWidth / imageRect.width;
    const scaleY = image.naturalHeight / imageRect.height;

    const sourceX = ((centerX - cropWidth / 2 - (imageRect.left - containerRect.left)) * scaleX);
    const sourceY = ((centerY - cropHeight / 2 - (imageRect.top - containerRect.top)) * scaleY);
    const sourceWidth = cropWidth * scaleX;
    const sourceHeight = cropHeight * scaleY;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.drawImage(
      image,
      sourceX,
      sourceY,
      sourceWidth,
      sourceHeight,
      0,
      0,
      canvas.width,
      canvas.height
    );

    return new Promise((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (!blob) {
          reject(new Error('Canvas is empty'));
          return;
        }
        const url = URL.createObjectURL(blob);
        resolve({ url, blob });
      }, 'image/jpeg', 0.95);
    });
  };

  const handleConfirm = async () => {
    setIsProcessing(true);
    try {
      const { url, blob } = await getCroppedImage();
      onConfirm(url, blob);
    } catch (error) {
      console.error('Error cropping image:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const adjustZoom = (delta: number) => {
    setZoom(prev => Math.max(0.5, Math.min(3, prev + delta)));
  };

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden flex flex-col h-full">
      <div className="px-3 sm:px-4 py-2 sm:py-3 bg-gray-50 border-b border-gray-200">
        <h3 className="text-sm font-semibold text-gray-800">Crop Your Photo</h3>
        <p className="text-xs text-gray-500 mt-1">Scroll to zoom, drag to reposition</p>
      </div>

      <div
        ref={containerRef}
        className="flex-1 relative overflow-hidden cursor-move select-none bg-gray-900 touch-none"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={(e) => {
          if (e.touches.length === 2) {
            handlePinchStart(e);
          } else {
            handleTouchStart(e);
          }
        }}
        onTouchMove={(e) => {
          if (e.touches.length === 2) {
            handlePinchMove(e);
          } else {
            handleTouchMove(e);
          }
        }}
        onTouchEnd={handleTouchEnd}
        onWheel={handleWheel}
      >
        <img
          ref={imageRef}
          src={imageUrl}
          alt="Crop preview"
          className="absolute max-w-none"
          style={{
            transform: `translate(${position.x}px, ${position.y}px) scale(${zoom})`,
            transformOrigin: 'center center',
            left: '50%',
            top: '50%',
            marginLeft: '-50%',
            marginTop: '-50%',
            maxHeight: 'none',
            maxWidth: 'none',
          }}
          draggable={false}
          onLoad={() => setImageLoaded(true)}
        />

        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div
            className="border-4 border-white shadow-lg relative"
            style={{
              width: 'min(80%, 280px)',
              aspectRatio: '3/4',
              boxShadow: '0 0 0 9999px rgba(0,0,0,0.6)',
            }}
          >
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-white text-xs bg-black/50 px-3 py-1.5 rounded-full backdrop-blur-sm">
                Scroll to zoom
              </div>
            </div>
          </div>
        </div>

        <div className="absolute top-4 right-4 bg-black/70 text-white text-xs px-3 py-1.5 rounded-full backdrop-blur-sm pointer-events-none">
          {Math.round(zoom * 100)}%
        </div>

        <div className="absolute bottom-4 left-4 bg-black/70 text-white text-xs px-3 py-1.5 rounded-lg backdrop-blur-sm pointer-events-none space-y-1">
          <div className="hidden sm:block">
            <div>Scroll: Zoom</div>
            <div>+/- : Zoom in/out</div>
            <div>R: Reset</div>
            <div>Enter: Confirm</div>
          </div>
          <div className="sm:hidden">
            <div>Pinch to zoom</div>
            <div>Drag to move</div>
          </div>
        </div>
      </div>

      <div className="p-3 sm:p-4 bg-gray-50 border-t border-gray-200 space-y-2.5 sm:space-y-3">
        <div className="flex items-center gap-2">
          <button
            onClick={handleAutoFit}
            disabled={isProcessing}
            className="px-2.5 py-1.5 bg-white hover:bg-gray-100 rounded-lg transition-colors border border-gray-200 text-xs flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
            title="Auto fit to frame"
          >
            <Maximize2 className="w-3.5 h-3.5 text-gray-700" />
            <span className="hidden sm:inline">Fit</span>
          </button>
          <button
            onClick={handleReset}
            disabled={isProcessing}
            className="px-2.5 py-1.5 bg-white hover:bg-gray-100 rounded-lg transition-colors border border-gray-200 text-xs flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
            title="Reset position and zoom"
          >
            <RotateCcw className="w-3.5 h-3.5 text-gray-700" />
            <span className="hidden sm:inline">Reset</span>
          </button>
          <div className="flex-1 flex items-center gap-2">
            <button
              onClick={() => adjustZoom(-0.2)}
              className="p-1.5 bg-white hover:bg-gray-100 rounded-lg transition-colors border border-gray-200"
              disabled={zoom <= 0.5}
            >
              <ZoomOut className="w-3.5 h-3.5 text-gray-700" />
            </button>
            <input
              type="range"
              min={0.5}
              max={3}
              step={0.1}
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
              className="flex-1 h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-500"
            />
            <button
              onClick={() => adjustZoom(0.2)}
              className="p-1.5 bg-white hover:bg-gray-100 rounded-lg transition-colors border border-gray-200"
              disabled={zoom >= 3}
            >
              <ZoomIn className="w-3.5 h-3.5 text-gray-700" />
            </button>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={onCancel}
            disabled={isProcessing}
            className="flex-1 flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-2.5 bg-white hover:bg-gray-100 text-gray-700 text-sm rounded-lg transition-colors border border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <X className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            disabled={isProcessing}
            className="flex-1 flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-2.5 bg-blue-500 hover:bg-blue-600 text-white text-sm rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            {isProcessing ? 'Processing...' : 'Confirm'}
          </button>
        </div>
      </div>
    </div>
  );
}
