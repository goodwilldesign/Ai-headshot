import { Upload, X } from 'lucide-react';
import { useRef } from 'react';

interface PhotoUploadProps {
  onPhotoSelect: (file: File, previewUrl: string) => void;
  onRemove: () => void;
  previewUrl: string | null;
  disabled?: boolean;
}

export function PhotoUpload({ onPhotoSelect, onRemove, previewUrl, disabled }: PhotoUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const url = URL.createObjectURL(file);
      onPhotoSelect(file, url);
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  if (previewUrl) {
    return (
      <div className="relative w-full h-full">
        <img
          src={previewUrl}
          alt="Preview"
          className="w-full h-full object-cover rounded-lg"
        />
        <button
          onClick={onRemove}
          disabled={disabled}
          className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <div
      onClick={handleClick}
      className={`
        w-full h-full flex flex-col items-center justify-center
        border-2 border-dashed border-gray-300 rounded-lg
        hover:border-blue-400 hover:bg-blue-50 transition-all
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
      <div className="flex flex-col items-center gap-2 p-6">
        <div className="p-3 bg-blue-100 rounded-full">
          <Upload className="w-6 h-6 text-blue-600" />
        </div>
        <div className="text-center">
          <p className="text-sm font-medium text-gray-700">Upload your photo</p>
          <p className="text-xs text-gray-500 mt-1">Click to browse or drag and drop</p>
        </div>
      </div>
    </div>
  );
}
