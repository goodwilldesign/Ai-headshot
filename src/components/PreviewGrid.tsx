import { Download, RefreshCw } from 'lucide-react';
import { useState } from 'react';
import type { GeneratedImage } from '../types';

interface PreviewGridProps {
  images: GeneratedImage[];
  isLoading: boolean;
  onDownload: (imageId: string) => void;
  onEditPreset: () => void;
  onReset?: () => void;
}

export function PreviewGrid({ images, isLoading, onDownload, onReset }: PreviewGridProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);

  if (images.length > 0 && selectedIndex >= images.length) {
    setSelectedIndex(0);
  }

  if (isLoading) {
    return (
      <div className="h-full flex flex-col items-center justify-center gap-4 p-6">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-500 rounded-full animate-spin" />
        </div>
        <div className="text-center">
          <h3 className="text-lg font-semibold text-gray-800 mb-1">
            Generating Your Headshots
          </h3>
          <p className="text-sm text-gray-600">
            Creating your professional headshot...
          </p>
        </div>
      </div>
    );
  }

  if (images.length === 0) {
    return (
      <div className="h-full flex items-center justify-center p-6">
        <div className="text-center max-w-sm">
          <div className="w-16 h-16 bg-gray-100 rounded-full mx-auto mb-4 flex items-center justify-center">
            <svg
              className="w-8 h-8 text-gray-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-800 mb-2">
            No Headshots Yet
          </h3>
          <p className="text-sm text-gray-600">
            Configure your preferences and generate professional headshots
          </p>
        </div>
      </div>
    );
  }

  const selectedImage = images[selectedIndex];

  return (
    <div className="h-full flex flex-col">
      <div className="px-3 sm:px-4 py-2 sm:py-3 bg-gray-50 border-b border-gray-200">
        <h3 className="text-sm font-semibold text-gray-800">Generated Headshot</h3>
        <p className="text-xs text-gray-500 mt-1">Your professional AI headshot</p>
      </div>
      <div className="flex-1 relative bg-gradient-to-br from-gray-50 to-gray-100 overflow-hidden flex items-center justify-center p-4">
        <img
          src={selectedImage.url}
          alt="Generated headshot"
          className="w-full h-full object-contain rounded-lg shadow-md"
        />
        <div className="absolute bottom-2 sm:bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-2">
          <button
            onClick={() => onDownload(selectedImage.id)}
            className="flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 bg-blue-500 text-white text-xs sm:text-sm rounded-lg hover:bg-blue-600 transition-colors font-medium shadow-lg backdrop-blur-sm"
          >
            <Download className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
            Download
          </button>
          {onReset && (
            <button
              onClick={onReset}
              className="flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 bg-gray-500 text-white text-xs sm:text-sm rounded-lg hover:bg-gray-600 transition-colors font-medium shadow-lg backdrop-blur-sm"
            >
              <RefreshCw className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              Start Over
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
