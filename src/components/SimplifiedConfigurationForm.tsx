import { useState, useEffect } from 'react';
import { Sparkles, ChevronDown, ChevronUp, Star, MessageSquare } from 'lucide-react';
import { QuickStartTemplates } from './QuickStartTemplates';
import { getRecommendedConfiguration, isRecommendedChoice } from '../lib/configuration-bundles';
import type { Preset } from '../types';

interface SimplifiedConfigurationFormProps {
  selectedPreset: Preset | null;
  selectedWardrobe: string;
  selectedColor: string;
  selectedPose: string;
  selectedFraming: string;
  customInstructions: string;
  onPresetChange: (preset: Preset) => void;
  onWardrobeChange: (wardrobe: string) => void;
  onColorChange: (color: string) => void;
  onPoseChange: (pose: string) => void;
  onFramingChange: (framing: string) => void;
  onCustomInstructionsChange: (instructions: string) => void;
  onGenerate: () => void;
  disabled?: boolean;
}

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
];

const colorOptions = [
  { id: 'navy', label: 'Navy', value: '#1e3a8a' },
  { id: 'charcoal', label: 'Charcoal', value: '#374151' },
  { id: 'black', label: 'Black', value: '#000000' },
  { id: 'royal_blue', label: 'Royal Blue', value: '#2563eb' },
  { id: 'gray', label: 'Gray', value: '#6b7280' },
  { id: 'burgundy', label: 'Burgundy', value: '#881337' },
  { id: 'forest_green', label: 'Forest Green', value: '#14532d' },
  { id: 'white', label: 'White', value: '#ffffff' },
  { id: 'beige', label: 'Beige', value: '#d4c5b9' },
  { id: 'light_blue', label: 'Light Blue', value: '#bfdbfe' },
];

export function SimplifiedConfigurationForm({
  selectedPreset,
  selectedWardrobe,
  selectedColor,
  selectedPose,
  selectedFraming,
  customInstructions,
  onPresetChange,
  onWardrobeChange,
  onColorChange,
  onPoseChange,
  onFramingChange,
  onCustomInstructionsChange,
  onGenerate,
  disabled,
}: SimplifiedConfigurationFormProps) {
  const [showAdvanced, setShowAdvanced] = useState(false);

  const isComplete = selectedPreset && selectedWardrobe && selectedColor && selectedPose && selectedFraming;

  const handleTemplateSelect = (template: any) => {
    onPresetChange(template.preset);
    onWardrobeChange(template.wardrobe);
    onColorChange(template.dress_color);
    onPoseChange(template.pose);
    onFramingChange(template.framing);
  };

  useEffect(() => {
    if (selectedPreset && !selectedWardrobe && !selectedColor) {
      const config = getRecommendedConfiguration(selectedPreset);
      if (config.recommendedWardrobe.length > 0) {
        onWardrobeChange(config.recommendedWardrobe[0]);
      }
      if (config.recommendedColors.length > 0) {
        onColorChange(config.recommendedColors[0]);
      }
      if (!selectedPose) {
        onPoseChange(config.recommendedPose);
      }
      if (!selectedFraming) {
        onFramingChange(config.recommendedFraming);
      }
    }
  }, [selectedPreset]);

  const getRecommendedOptions = () => {
    if (!selectedPreset) return { wardrobe: [], colors: [] };
    const config = getRecommendedConfiguration(selectedPreset);
    return {
      wardrobe: wardrobeOptions.filter(w => config.recommendedWardrobe.includes(w.id)),
      colors: colorOptions.filter(c => config.recommendedColors.includes(c.id)),
    };
  };

  const recommended = getRecommendedOptions();

  const completionSteps = [
    { label: 'Style', completed: !!selectedPreset },
    { label: 'Wardrobe', completed: !!selectedWardrobe },
    { label: 'Color', completed: !!selectedColor },
  ];

  const completedCount = completionSteps.filter(s => s.completed).length;
  const progressPercentage = (completedCount / completionSteps.length) * 100;

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden flex flex-col h-full">
      <div className="px-4 py-3 bg-gradient-to-r from-blue-50 to-blue-100 border-b border-blue-200">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-semibold text-gray-800">Configure Your Headshot</h3>
          <span className="text-xs font-medium text-blue-600">{completedCount}/{completionSteps.length} Complete</span>
        </div>
        <div className="h-1.5 bg-blue-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-blue-500 transition-all duration-300 ease-out"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        <QuickStartTemplates onTemplateSelect={handleTemplateSelect} disabled={disabled} />

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-300" />
          </div>
          <div className="relative flex justify-center text-xs">
            <span className="bg-white px-3 py-1 text-gray-500">
              or adjust settings below
            </span>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-gray-800">Wardrobe</h3>
            {recommended.wardrobe.length > 0 && (
              <span className="text-xs text-blue-600 flex items-center gap-1">
                <Star className="w-3 h-3 fill-blue-600" />
                Recommended
              </span>
            )}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {(recommended.wardrobe.length > 0 ? recommended.wardrobe : wardrobeOptions).map((wardrobe) => {
              const isRecommended = selectedPreset ? isRecommendedChoice(selectedPreset, 'wardrobe', wardrobe.id) : false;
              return (
                <button
                  key={wardrobe.id}
                  onClick={() => onWardrobeChange(wardrobe.id)}
                  disabled={disabled}
                  className={`
                    relative px-3 py-2.5 rounded-lg border-2 transition-all duration-200 text-center
                    ${selectedWardrobe === wardrobe.id
                      ? 'border-blue-500 bg-blue-50 shadow-sm'
                      : 'border-gray-200 hover:border-blue-300 bg-white'
                    }
                    ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                  `}
                >
                  {isRecommended && selectedWardrobe !== wardrobe.id && (
                    <Star className="absolute top-1 right-1 w-3 h-3 text-blue-500 fill-blue-500" />
                  )}
                  <p className="text-xs font-medium text-gray-800">{wardrobe.label}</p>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-gray-800">Color</h3>
            {recommended.colors.length > 0 && (
              <span className="text-xs text-blue-600 flex items-center gap-1">
                <Star className="w-3 h-3 fill-blue-600" />
                Recommended
              </span>
            )}
          </div>
          <div className="grid grid-cols-5 gap-2">
            {(recommended.colors.length > 0 ? recommended.colors : colorOptions).map((color) => {
              const isRecommended = selectedPreset ? isRecommendedChoice(selectedPreset, 'color', color.id) : false;
              return (
                <button
                  key={color.id}
                  onClick={() => onColorChange(color.id)}
                  disabled={disabled}
                  title={color.label}
                  className={`
                    relative p-2 rounded-lg border-2 transition-all duration-200
                    ${selectedColor === color.id
                      ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-200'
                      : 'border-gray-200 hover:border-blue-300 bg-white'
                    }
                    ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                  `}
                >
                  {isRecommended && selectedColor !== color.id && (
                    <Star className="absolute -top-1 -right-1 w-3 h-3 text-blue-500 fill-blue-500" />
                  )}
                  <div className="flex flex-col items-center gap-1.5">
                    <div
                      className="w-8 h-8 rounded-full border-2 border-gray-300"
                      style={{ backgroundColor: color.value }}
                    />
                    <p className="text-[10px] font-medium text-gray-700 leading-tight text-center">{color.label}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <button
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors"
          >
            <span className="text-sm font-medium text-gray-700">Advanced Options</span>
            {showAdvanced ? (
              <ChevronUp className="w-4 h-4 text-gray-500" />
            ) : (
              <ChevronDown className="w-4 h-4 text-gray-500" />
            )}
          </button>

          {showAdvanced && (
            <div className="mt-3 p-3 bg-gray-50 rounded-lg space-y-3">
              <div>
                <h4 className="text-xs font-semibold text-gray-700 mb-2">Pose</h4>
                <div className="grid grid-cols-2 gap-2">
                  {['front_view', 'standing', 'sitting', 'leaning'].map((pose) => (
                    <button
                      key={pose}
                      onClick={() => onPoseChange(pose)}
                      disabled={disabled}
                      className={`
                        px-2 py-1.5 rounded-lg border transition-all duration-200 text-center text-xs
                        ${selectedPose === pose
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-300 hover:border-blue-300 bg-white'
                        }
                        ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                      `}
                    >
                      {pose.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-gray-700 mb-2">Framing</h4>
                <div className="grid grid-cols-2 gap-2">
                  {['headshot', 'three_quarter'].map((framing) => (
                    <button
                      key={framing}
                      onClick={() => onFramingChange(framing)}
                      disabled={disabled}
                      className={`
                        px-2 py-1.5 rounded-lg border transition-all duration-200 text-center text-xs
                        ${selectedFraming === framing
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-300 hover:border-blue-300 bg-white'
                        }
                        ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                      `}
                    >
                      {framing === 'three_quarter' ? '3/4 Length' : 'Headshot'}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        <div>
          <div className="flex items-center gap-2 mb-2">
            <MessageSquare className="w-4 h-4 text-gray-600" />
            <h3 className="text-sm font-semibold text-gray-800">Custom Instructions</h3>
            <span className="text-xs text-gray-500">(Optional)</span>
          </div>
          <textarea
            value={customInstructions}
            onChange={(e) => onCustomInstructionsChange(e.target.value)}
            disabled={disabled}
            placeholder="Add any custom instructions... (e.g., 'Add glasses', 'Warm smile', 'Looking slightly left')"
            className="w-full px-3 py-2.5 rounded-lg border-2 border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all resize-none text-sm text-gray-800 placeholder:text-gray-400 disabled:opacity-50 disabled:cursor-not-allowed"
            rows={3}
            maxLength={200}
          />
          <div className="flex items-center justify-between mt-1.5">
            <p className="text-xs text-gray-500">Be specific about details you want to change</p>
            <span className="text-xs text-gray-400">{customInstructions.length}/200</span>
          </div>
        </div>
      </div>

      <div className="p-4 bg-gradient-to-r from-gray-50 to-blue-50 border-t border-gray-200">
        <button
          onClick={onGenerate}
          disabled={!isComplete || disabled}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-gradient-to-r from-blue-500 to-blue-600 text-white text-sm font-semibold hover:from-blue-600 hover:to-blue-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-blue-500/30 hover:shadow-xl hover:shadow-blue-500/40"
        >
          <Sparkles className="w-4 h-4" />
          {isComplete ? 'Generate Headshots' : 'Complete All Steps'}
        </button>
        {!isComplete && (
          <p className="text-xs text-gray-500 text-center mt-2">
            {!selectedPreset && 'Select a template to get started'}
            {selectedPreset && !selectedWardrobe && 'Choose your wardrobe'}
            {selectedWardrobe && !selectedColor && 'Pick a color'}
          </p>
        )}
      </div>
    </div>
  );
}
