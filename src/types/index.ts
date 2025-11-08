export type Preset = 'office' | 'outdoor' | 'black_white' | 'studio' | 'natural_light' | 'minimalist' | 'corporate' | 'creative' | 'startup_casual' | 'academic' | 'executive' | 'modern';

export type GenerationStatus = 'idle' | 'uploading' | 'processing' | 'completed' | 'error';

export interface PresetOption {
  id: Preset;
  label: string;
  description: string;
  icon: string;
  category: 'professional' | 'creative' | 'academic';
}

export interface WardrobeOption {
  id: string;
  label: string;
  description: string;
}

export interface ColorOption {
  id: string;
  label: string;
  value: string;
}

export interface GenerationConfig {
  preset: Preset | null;
  wardrobe: string;
  dressColor: string;
  pose?: string;
  framing?: string;
  customInstructions?: string;
}

export interface GeneratedImage {
  id: string;
  url: string;
  blob?: Blob;
}

export interface HeadshotGeneration {
  id: string;
  originalImageUrl: string;
  config: GenerationConfig;
  images: GeneratedImage[];
  status: GenerationStatus;
  error?: string;
}
