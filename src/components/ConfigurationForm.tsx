import { Briefcase, Trees, Palette, Sparkles, Building2, Sun, Minimize2, TrendingUp, Lightbulb, Coffee, GraduationCap, Crown, Layers } from 'lucide-react';
import type { Preset } from '../types';

interface ConfigurationFormProps {
  selectedPreset: Preset | null;
  selectedWardrobe: string;
  selectedColor: string;
  selectedPose: string;
  selectedFraming: string;
  onPresetChange: (preset: Preset) => void;
  onWardrobeChange: (wardrobe: string) => void;
  onColorChange: (color: string) => void;
  onPoseChange: (pose: string) => void;
  onFramingChange: (framing: string) => void;
  onGenerate: () => void;
  disabled?: boolean;
}

const presetOptions = [
  {
    id: 'office' as Preset,
    label: 'Office',
    description: 'Professional office setting',
    icon: Briefcase,
    category: 'professional' as const,
  },
  {
    id: 'outdoor' as Preset,
    label: 'Outdoor',
    description: 'Natural outdoor environment',
    icon: Trees,
    category: 'creative' as const,
  },
  {
    id: 'black_white' as Preset,
    label: 'Black & White',
    description: 'Classic monochrome style',
    icon: Palette,
    category: 'creative' as const,
  },
  {
    id: 'studio' as Preset,
    label: 'Studio',
    description: 'Professional studio backdrop',
    icon: Camera,
    category: 'professional' as const,
  },
  {
    id: 'natural_light' as Preset,
    label: 'Natural Light',
    description: 'Soft window lighting',
    icon: Sun,
    category: 'professional' as const,
  },
  {
    id: 'minimalist' as Preset,
    label: 'Minimalist',
    description: 'Clean modern aesthetic',
    icon: Minimize2,
    category: 'professional' as const,
  },
  {
    id: 'corporate' as Preset,
    label: 'Corporate',
    description: 'Upscale business setting',
    icon: Building2,
    category: 'professional' as const,
  },
  {
    id: 'creative' as Preset,
    label: 'Creative',
    description: 'Artistic environment',
    icon: Lightbulb,
    category: 'creative' as const,
  },
  {
    id: 'startup_casual' as Preset,
    label: 'Startup Casual',
    description: 'Modern startup vibe',
    icon: Coffee,
    category: 'creative' as const,
  },
  {
    id: 'academic' as Preset,
    label: 'Academic',
    description: 'Scholarly setting',
    icon: GraduationCap,
    category: 'academic' as const,
  },
  {
    id: 'executive' as Preset,
    label: 'Executive',
    description: 'Premium luxury office',
    icon: Crown,
    category: 'professional' as const,
  },
  {
    id: 'modern' as Preset,
    label: 'Modern',
    description: 'Contemporary sleek design',
    icon: Layers,
    category: 'professional' as const,
  },
];

const wardrobeOptions = [
  { id: 'business_suit', label: 'Business Suit' },
  { id: 'business_casual', label: 'Business Casual' },
  { id: 'blazer', label: 'Blazer' },
  { id: 'dress_shirt', label: 'Dress Shirt' },
  { id: 'polo_shirt', label: 'Polo Shirt' },
  { id: 'sweater', label: 'Sweater' },
  { id: 'smart_casual', label: 'Smart Casual' },
  { id: 'casual', label: 'Casual' },
  { id: 'formal', label: 'Formal' },
  { id: 'traditional', label: 'Traditional Attire' },
];

const colorOptions = [
  { id: 'black', label: 'Black', value: '#000000', category: 'neutrals' },
  { id: 'charcoal', label: 'Charcoal', value: '#374151', category: 'neutrals' },
  { id: 'gray', label: 'Gray', value: '#6b7280', category: 'neutrals' },
  { id: 'white', label: 'White', value: '#ffffff', category: 'neutrals' },
  { id: 'navy', label: 'Navy', value: '#1e3a8a', category: 'professional' },
  { id: 'royal_blue', label: 'Royal Blue', value: '#2563eb', category: 'professional' },
  { id: 'burgundy', label: 'Burgundy', value: '#881337', category: 'professional' },
  { id: 'forest_green', label: 'Forest Green', value: '#14532d', category: 'professional' },
  { id: 'beige', label: 'Beige', value: '#d4c5b9', category: 'earth' },
  { id: 'tan', label: 'Tan', value: '#a87c5f', category: 'earth' },
  { id: 'olive', label: 'Olive', value: '#65661f', category: 'earth' },
  { id: 'cream', label: 'Cream', value: '#fef3c7', category: 'pastels' },
  { id: 'light_blue', label: 'Light Blue', value: '#bfdbfe', category: 'pastels' },
  { id: 'lavender', label: 'Lavender', value: '#ddd6fe', category: 'pastels' },
  { id: 'sage', label: 'Sage', value: '#bbf7d0', category: 'pastels' },
];

const poseOptions = [
  { id: 'front_view', label: 'Front View' },
  { id: 'sitting', label: 'Sitting' },
  { id: 'leaning', label: 'Leaning' },
  { id: 'standing', label: 'Standing' },
];

const framingOptions = [
  { id: 'headshot', label: 'Headshot' },
  { id: 'three_quarter', label: '3/4 Length' },
];

function Camera(props: { className?: string }) {
  return <Sparkles {...props} />;
}

export function ConfigurationForm({
  selectedPreset,
  selectedWardrobe,
  selectedColor,
  selectedPose,
  selectedFraming,
  onPresetChange,
  onWardrobeChange,
  onColorChange,
  onPoseChange,
  onFramingChange,
  onGenerate,
  disabled,
}: ConfigurationFormProps) {
  const isComplete = selectedPreset && selectedWardrobe && selectedColor && selectedPose && selectedFraming;

  const presetsByCategory = {
    professional: presetOptions.filter(p => p.category === 'professional'),
    creative: presetOptions.filter(p => p.category === 'creative'),
    academic: presetOptions.filter(p => p.category === 'academic'),
  };

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden flex flex-col h-full">
      <div className="px-3 sm:px-4 py-2 sm:py-3 bg-gray-50 border-b border-gray-200">
        <h3 className="text-sm font-semibold text-gray-800">Configure Your Headshot</h3>
        <p className="text-xs text-gray-500 mt-1">Choose style, wardrobe, and color</p>
      </div>

      <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-4">
        <div>
          <h3 className="text-sm font-semibold text-gray-800 mb-2">Background Style</h3>

          <div className="space-y-3">
            <div>
              <p className="text-xs font-medium text-gray-600 mb-1.5">Professional</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                {presetsByCategory.professional.map((preset) => {
                  const Icon = preset.icon;
                  return (
                    <button
                      key={preset.id}
                      onClick={() => onPresetChange(preset.id)}
                      disabled={disabled}
                      className={`
                        p-2 rounded-lg border transition-all duration-200
                        ${selectedPreset === preset.id
                          ? 'border-blue-500 bg-blue-50 shadow-sm'
                          : 'border-gray-200 hover:border-gray-300 bg-white'
                        }
                        ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                      `}
                    >
                      <div className="flex flex-col items-center gap-1">
                        <Icon className="w-4 h-4 text-gray-700" />
                        <p className="text-[10px] font-medium text-gray-800 text-center leading-tight">{preset.label}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="text-xs font-medium text-gray-600 mb-1.5">Creative</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                {presetsByCategory.creative.map((preset) => {
                  const Icon = preset.icon;
                  return (
                    <button
                      key={preset.id}
                      onClick={() => onPresetChange(preset.id)}
                      disabled={disabled}
                      className={`
                        p-2 rounded-lg border transition-all duration-200
                        ${selectedPreset === preset.id
                          ? 'border-blue-500 bg-blue-50 shadow-sm'
                          : 'border-gray-200 hover:border-gray-300 bg-white'
                        }
                        ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                      `}
                    >
                      <div className="flex flex-col items-center gap-1">
                        <Icon className="w-4 h-4 text-gray-700" />
                        <p className="text-[10px] font-medium text-gray-800 text-center leading-tight">{preset.label}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="text-xs font-medium text-gray-600 mb-1.5">Academic</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                {presetsByCategory.academic.map((preset) => {
                  const Icon = preset.icon;
                  return (
                    <button
                      key={preset.id}
                      onClick={() => onPresetChange(preset.id)}
                      disabled={disabled}
                      className={`
                        p-2 rounded-lg border transition-all duration-200
                        ${selectedPreset === preset.id
                          ? 'border-blue-500 bg-blue-50 shadow-sm'
                          : 'border-gray-200 hover:border-gray-300 bg-white'
                        }
                        ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                      `}
                    >
                      <div className="flex flex-col items-center gap-1">
                        <Icon className="w-4 h-4 text-gray-700" />
                        <p className="text-[10px] font-medium text-gray-800 text-center leading-tight">{preset.label}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-gray-800 mb-2">Wardrobe</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
            {wardrobeOptions.map((wardrobe) => (
              <button
                key={wardrobe.id}
                onClick={() => onWardrobeChange(wardrobe.id)}
                disabled={disabled}
                className={`
                  px-2 py-1.5 rounded-lg border transition-all duration-200 text-center
                  ${selectedWardrobe === wardrobe.id
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300 bg-white'
                  }
                  ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                `}
              >
                <p className="text-xs font-medium text-gray-800">{wardrobe.label}</p>
              </button>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-gray-800 mb-2">Color</h3>
          <div className="grid grid-cols-5 sm:grid-cols-6 gap-1.5">
            {colorOptions.map((color) => (
              <button
                key={color.id}
                onClick={() => onColorChange(color.id)}
                disabled={disabled}
                title={color.label}
                className={`
                  p-1.5 rounded-lg border transition-all duration-200
                  ${selectedColor === color.id
                    ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-200'
                    : 'border-gray-200 hover:border-gray-300 bg-white'
                  }
                  ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                `}
              >
                <div className="flex flex-col items-center gap-1">
                  <div
                    className="w-6 h-6 rounded-full border border-gray-300"
                    style={{ backgroundColor: color.value }}
                  />
                  <p className="text-[9px] font-medium text-gray-700 leading-tight text-center">{color.label}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-gray-800 mb-2">Pose</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
            {poseOptions.map((pose) => (
              <button
                key={pose.id}
                onClick={() => onPoseChange(pose.id)}
                disabled={disabled}
                className={`
                  px-2 py-1.5 rounded-lg border transition-all duration-200 text-center
                  ${selectedPose === pose.id
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300 bg-white'
                  }
                  ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                `}
              >
                <p className="text-xs font-medium text-gray-800">{pose.label}</p>
              </button>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-gray-800 mb-2">Framing</h3>
          <div className="grid grid-cols-2 gap-1.5">
            {framingOptions.map((framing) => (
              <button
                key={framing.id}
                onClick={() => onFramingChange(framing.id)}
                disabled={disabled}
                className={`
                  px-2 py-1.5 rounded-lg border transition-all duration-200 text-center
                  ${selectedFraming === framing.id
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300 bg-white'
                  }
                  ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                `}
              >
                <p className="text-xs font-medium text-gray-800">{framing.label}</p>
              </button>
            ))}
          </div>
        </div>

      </div>

      <div className="p-3 sm:p-4 bg-gray-50 border-t border-gray-200">
        <button
          onClick={onGenerate}
          disabled={!isComplete || disabled}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 sm:py-3 rounded-lg bg-gradient-to-r from-blue-500 to-blue-600 text-white text-sm sm:text-base font-medium hover:from-blue-600 hover:to-blue-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-blue-500/30"
        >
          <Sparkles className="w-4 h-4" />
          Generate Headshots
        </button>
      </div>
    </div>
  );
}
