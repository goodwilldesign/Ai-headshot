import { createClient } from '@supabase/supabase-js';
import type { GenerationConfig } from '../types';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.warn('Supabase credentials not found. Please configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env file');
}

export const supabase = createClient(supabaseUrl || '', supabaseKey || '');

export async function uploadImageToStorage(file: File, path: string): Promise<string> {
  const { data, error } = await supabase.storage
    .from('headshots')
    .upload(path, file, {
      cacheControl: '3600',
      upsert: false
    });

  if (error) {
    throw new Error(`Failed to upload image: ${error.message}`);
  }

  const { data: { publicUrl } } = supabase.storage
    .from('headshots')
    .getPublicUrl(data.path);

  return publicUrl;
}

export async function createHeadshotGeneration(config: {
  originalImageUrl: string;
  preset: string;
  wardrobe: string;
  dressColor: string;
  pose?: string;
  framing?: string;
}): Promise<{ id: string }> {
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    throw new Error('User must be authenticated to create generations');
  }

  const { data, error } = await supabase
    .from('headshot_generations')
    .insert([
      {
        user_id: user.id,
        original_image_url: config.originalImageUrl,
        preset: config.preset,
        wardrobe: config.wardrobe,
        dress_color: config.dressColor,
        pose: config.pose,
        framing: config.framing,
        status: 'processing',
      }
    ])
    .select('id')
    .single();

  if (error) {
    throw new Error(`Failed to create generation: ${error.message}`);
  }

  return { id: data.id };
}

export async function updateHeadshotGeneration(
  id: string,
  updates: {
    generatedImage1Url?: string | null;
    generatedImage2Url?: string | null;
    generatedImage3Url?: string | null;
    status?: string;
    completedAt?: string;
    error?: string;
  }
): Promise<void> {
  const updateData: Record<string, unknown> = {};

  if (updates.generatedImage1Url !== undefined) updateData.generated_image_1_url = updates.generatedImage1Url;
  if (updates.generatedImage2Url !== undefined) updateData.generated_image_2_url = updates.generatedImage2Url;
  if (updates.generatedImage3Url !== undefined) updateData.generated_image_3_url = updates.generatedImage3Url;
  if (updates.status) updateData.status = updates.status;
  if (updates.completedAt) updateData.completed_at = updates.completedAt;
  if (updates.error) updateData.error = updates.error;

  const { error } = await supabase
    .from('headshot_generations')
    .update(updateData)
    .eq('id', id);

  if (error) {
    throw new Error(`Failed to update generation: ${error.message}`);
  }
}
