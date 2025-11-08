import type { Preset } from '../types';

export interface ConfigurationBundle {
  preset: Preset;
  recommendedWardrobe: string[];
  recommendedColors: string[];
  recommendedPose: string;
  recommendedFraming: string;
}

export const configurationBundles: Record<Preset, ConfigurationBundle> = {
  office: {
    preset: 'office',
    recommendedWardrobe: ['business_suit', 'business_casual', 'blazer', 'dress_shirt'],
    recommendedColors: ['navy', 'charcoal', 'black', 'gray'],
    recommendedPose: 'front_view',
    recommendedFraming: 'headshot',
  },
  executive: {
    preset: 'executive',
    recommendedWardrobe: ['business_suit', 'formal', 'blazer'],
    recommendedColors: ['charcoal', 'black', 'navy'],
    recommendedPose: 'front_view',
    recommendedFraming: 'headshot',
  },
  corporate: {
    preset: 'corporate',
    recommendedWardrobe: ['business_suit', 'formal', 'dress_shirt'],
    recommendedColors: ['navy', 'charcoal', 'black', 'burgundy'],
    recommendedPose: 'front_view',
    recommendedFraming: 'headshot',
  },
  modern: {
    preset: 'modern',
    recommendedWardrobe: ['business_casual', 'blazer', 'smart_casual'],
    recommendedColors: ['royal_blue', 'gray', 'charcoal', 'forest_green'],
    recommendedPose: 'front_view',
    recommendedFraming: 'headshot',
  },
  minimalist: {
    preset: 'minimalist',
    recommendedWardrobe: ['business_casual', 'dress_shirt', 'smart_casual'],
    recommendedColors: ['white', 'gray', 'black', 'beige'],
    recommendedPose: 'front_view',
    recommendedFraming: 'headshot',
  },
  studio: {
    preset: 'studio',
    recommendedWardrobe: ['business_casual', 'dress_shirt', 'blazer', 'polo_shirt'],
    recommendedColors: ['white', 'light_blue', 'navy', 'gray'],
    recommendedPose: 'front_view',
    recommendedFraming: 'headshot',
  },
  natural_light: {
    preset: 'natural_light',
    recommendedWardrobe: ['business_casual', 'smart_casual', 'sweater', 'dress_shirt'],
    recommendedColors: ['beige', 'cream', 'light_blue', 'sage'],
    recommendedPose: 'front_view',
    recommendedFraming: 'headshot',
  },
  startup_casual: {
    preset: 'startup_casual',
    recommendedWardrobe: ['smart_casual', 'casual', 'polo_shirt', 'sweater'],
    recommendedColors: ['royal_blue', 'light_blue', 'gray', 'forest_green'],
    recommendedPose: 'front_view',
    recommendedFraming: 'headshot',
  },
  creative: {
    preset: 'creative',
    recommendedWardrobe: ['business_casual', 'smart_casual', 'casual', 'blazer'],
    recommendedColors: ['forest_green', 'burgundy', 'olive', 'tan'],
    recommendedPose: 'leaning',
    recommendedFraming: 'headshot',
  },
  outdoor: {
    preset: 'outdoor',
    recommendedWardrobe: ['casual', 'smart_casual', 'sweater', 'polo_shirt'],
    recommendedColors: ['olive', 'forest_green', 'tan', 'beige'],
    recommendedPose: 'standing',
    recommendedFraming: 'three_quarter',
  },
  black_white: {
    preset: 'black_white',
    recommendedWardrobe: ['business_suit', 'business_casual', 'dress_shirt', 'blazer'],
    recommendedColors: ['black', 'white', 'gray', 'charcoal'],
    recommendedPose: 'front_view',
    recommendedFraming: 'headshot',
  },
  academic: {
    preset: 'academic',
    recommendedWardrobe: ['blazer', 'business_casual', 'dress_shirt', 'sweater'],
    recommendedColors: ['navy', 'charcoal', 'forest_green', 'burgundy'],
    recommendedPose: 'front_view',
    recommendedFraming: 'headshot',
  },
};

export function getRecommendedConfiguration(preset: Preset): ConfigurationBundle {
  return configurationBundles[preset];
}

export function isRecommendedChoice(
  preset: Preset,
  type: 'wardrobe' | 'color',
  value: string
): boolean {
  const bundle = configurationBundles[preset];
  if (type === 'wardrobe') {
    return bundle.recommendedWardrobe.includes(value);
  }
  return bundle.recommendedColors.includes(value);
}
