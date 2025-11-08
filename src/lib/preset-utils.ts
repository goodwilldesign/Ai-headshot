import { supabase } from './supabase';
import type { Preset } from '../types';

export interface UserPreset {
  id: string;
  user_id: string;
  name: string;
  preset: Preset;
  wardrobe: string;
  dress_color: string;
  pose: string;
  framing: string;
  is_favorite: boolean;
  created_at: string;
  updated_at: string;
}

export interface ConfigurationTemplate {
  id: string;
  name: string;
  description: string;
  preset: Preset;
  wardrobe: string;
  dress_color: string;
  pose: string;
  framing: string;
  is_recommended: boolean;
  category: string;
  preview_image_url: string | null;
  sort_order: number;
  created_at: string;
}

export async function getUserPresets(): Promise<UserPreset[]> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return [];

    const { data, error } = await supabase
      .from('user_configuration_presets')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching user presets:', error);
    return [];
  }
}

export async function getFavoritePresets(): Promise<UserPreset[]> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return [];

    const { data, error } = await supabase
      .from('user_configuration_presets')
      .select('*')
      .eq('user_id', user.id)
      .eq('is_favorite', true)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching favorite presets:', error);
    return [];
  }
}

export async function createUserPreset(preset: {
  name: string;
  preset: Preset;
  wardrobe: string;
  dress_color: string;
  pose: string;
  framing: string;
  is_favorite?: boolean;
}): Promise<UserPreset | null> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User must be authenticated');

    const { data, error } = await supabase
      .from('user_configuration_presets')
      .insert([
        {
          user_id: user.id,
          name: preset.name,
          preset: preset.preset,
          wardrobe: preset.wardrobe,
          dress_color: preset.dress_color,
          pose: preset.pose,
          framing: preset.framing,
          is_favorite: preset.is_favorite || false,
        }
      ])
      .select()
      .maybeSingle();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error creating user preset:', error);
    return null;
  }
}

export async function updateUserPreset(
  id: string,
  updates: Partial<Omit<UserPreset, 'id' | 'user_id' | 'created_at' | 'updated_at'>>
): Promise<boolean> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User must be authenticated');

    const { error } = await supabase
      .from('user_configuration_presets')
      .update(updates)
      .eq('id', id)
      .eq('user_id', user.id);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error updating user preset:', error);
    return false;
  }
}

export async function deleteUserPreset(id: string): Promise<boolean> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User must be authenticated');

    const { error } = await supabase
      .from('user_configuration_presets')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error deleting user preset:', error);
    return false;
  }
}

export async function togglePresetFavorite(id: string, isFavorite: boolean): Promise<boolean> {
  return updateUserPreset(id, { is_favorite: isFavorite });
}

export async function getConfigurationTemplates(options?: {
  recommended?: boolean;
  category?: string;
}): Promise<ConfigurationTemplate[]> {
  try {
    let query = supabase
      .from('configuration_templates')
      .select('*');

    if (options?.recommended !== undefined) {
      query = query.eq('is_recommended', options.recommended);
    }

    if (options?.category) {
      query = query.eq('category', options.category);
    }

    query = query.order('sort_order');

    const { data, error } = await query;

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching configuration templates:', error);
    return [];
  }
}
