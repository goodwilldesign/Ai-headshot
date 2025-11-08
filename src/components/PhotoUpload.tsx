import { ImagePlus } from 'lucide-react';
import { useRef, useState } from 'react';

interface PhotoUploadProps {
  onPhotoSelect: (file: File, previewUrl: string) => void;
  disabled?: boolean;
}

export function PhotoUpload({ onPhotoSelect, disabled }: PhotoUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const processFile = (file: File) => {
    if (file && file.type.startsWith('image/')) {
      const url = URL.createObjectURL(file);
      onPhotoSelect(file, url);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (!disabled) setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    if (disabled) return;

    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  const handleClick = () => {
    if (!disabled) fileInputRef.current?.click();
  };

  return (
    <div
      onClick={handleClick}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`
        w-full h-full flex items-center justify-center
        border-2 border-dashed rounded-xl transition-all duration-200
        ${isDragging
          ? 'border-blue-500 bg-blue-50 scale-[0.98]'
          : 'border-gray-300 hover:border-gray-400 hover:bg-gray-50'
        }
        ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
      `}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        disabled={disabled}
        className="hidden"
      />
      <div className="flex flex-col items-center gap-4 p-8 text-center">
        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
          <ImagePlus className="w-8 h-8 text-gray-600" />
        </div>
        <div>
          <p className="text-base font-medium text-gray-800 mb-1">
            {isDragging ? 'Drop your photo here' : 'Choose a photo'}
          </p>
          <p className="text-sm text-gray-500">
            {isDragging ? 'Release to upload' : 'Click to browse or drag & drop'}
          </p>
        </div>
      </div>
    </div>
  );
}
