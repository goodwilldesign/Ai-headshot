import { createClient } from '@supabase/supabase-js';
import type { GenerationConfig } from '../types';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.warn('Supabase credentials not found. Please configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env file');
}

export const supabase = createClient(supabaseUrl || '', supabaseKey || '');

export async function uploadBase64ImageToStorage(base64Data: string, path: string): Promise<string> {
  try {
    const base64String = base64Data.includes('base64,')
      ? base64Data.split('base64,')[1]
      : base64Data;

    const byteCharacters = atob(base64String);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: 'image/jpeg' });

    const { data, error } = await supabase.storage
      .from('headshots')
      .upload(path, blob, {
        cacheControl: '3600',
        upsert: false,
        contentType: 'image/jpeg'
      });

    if (error) {
      console.error('Storage upload error:', error);
      if (error.message.includes('Memory limit') || error.message.includes('EOF')) {
        throw new Error('Image file is too large. Please use a smaller image.');
      }
      throw new Error(`Failed to upload image: ${error.message}`);
    }

    const { data: { publicUrl } } = supabase.storage
      .from('headshots')
      .getPublicUrl(data.path);

    return publicUrl;
  } catch (err) {
    console.error('Upload base64 error:', err);
    throw err instanceof Error ? err : new Error('Failed to upload image');
  }
}

export async function uploadImageToStorage(file: File, path: string): Promise<string> {
  try {
    const { data, error } = await supabase.storage
      .from('headshots')
      .upload(path, file, {
        cacheControl: '3600',
        upsert: false
      });

    if (error) {
      console.error('Storage upload error:', error);
      if (error.message.includes('Memory limit') || error.message.includes('EOF')) {
        throw new Error('Image file is too large. Please use a smaller image.');
      }
      throw new Error(`Failed to upload image: ${error.message}`);
    }

    const { data: { publicUrl } } = supabase.storage
      .from('headshots')
      .getPublicUrl(data.path);

    return publicUrl;
  } catch (err) {
    console.error('Upload error:', err);
    throw err instanceof Error ? err : new Error('Failed to upload image');
  }
}

export async function createHeadshotGeneration(config: {
  originalImageUrl: string;
  preset: string;
  wardrobe: string;
  dressColor: string;
  pose?: string;
  framing?: string;
  customInstructions?: string;
}): Promise<{ id: string }> {
  try {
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
          custom_instructions: config.customInstructions,
          status: 'processing',
        }
      ])
      .select('id')
      .maybeSingle();

    if (error) {
      console.error('Database insert error:', error);
      if (error.message.includes('Memory limit') || error.message.includes('EOF')) {
        throw new Error('Database temporarily unavailable. Please try again.');
      }
      throw new Error(`Failed to create generation: ${error.message}`);
    }

    if (!data) {
      throw new Error('Failed to create generation: No data returned');
    }

    return { id: data.id };
  } catch (err) {
    console.error('Create generation error:', err);
    throw err instanceof Error ? err : new Error('Failed to create generation');
  }
}

export async function updateHeadshotGeneration(
  id: string,
  updates: {
    generatedImage1Url?: string | null;
    generatedImage2Url?: string | null;
    generatedImage3Url?: string | null;
    status?: string;
    completedAt?: string;
    errorMessage?: string;
  }
): Promise<void> {
  try {
    const updateData: Record<string, unknown> = {};

    if (updates.generatedImage1Url !== undefined) updateData.generated_image_1_url = updates.generatedImage1Url;
    if (updates.generatedImage2Url !== undefined) updateData.generated_image_2_url = updates.generatedImage2Url;
    if (updates.generatedImage3Url !== undefined) updateData.generated_image_3_url = updates.generatedImage3Url;
    if (updates.status) updateData.status = updates.status;
    if (updates.completedAt) updateData.completed_at = updates.completedAt;
    if (updates.errorMessage) updateData.error_message = updates.errorMessage;

    const { error } = await supabase
      .from('headshot_generations')
      .update(updateData)
      .eq('id', id);

    if (error) {
      console.error('Database update error:', error);
      if (error.message.includes('Memory limit') || error.message.includes('EOF')) {
        throw new Error('Database temporarily unavailable. Please try again.');
      }
      throw new Error(`Failed to update generation: ${error.message}`);
    }
  } catch (err) {
    console.error('Update generation error:', err);
    throw err instanceof Error ? err : new Error('Failed to update generation');
  }
}
