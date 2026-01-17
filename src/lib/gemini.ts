import { GoogleGenAI } from '@google/genai';
import type { GenerationConfig } from '../types';

const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

if (!apiKey || apiKey === 'your_google_gemini_api_key_here') {
  console.warn('Gemini API key not configured. Please add VITE_GEMINI_API_KEY to your .env file');
}

const genAI = apiKey && apiKey !== 'your_google_gemini_api_key_here'
  ? new GoogleGenAI({ apiKey })
  : null;

async function preprocessImage(imageFile: File): Promise<{ data: string; mimeType: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        if (!ctx) {
          reject(new Error('Could not get canvas context'));
          return;
        }

        const maxDimension = 2048;
        let width = img.width;
        let height = img.height;

        if (width > maxDimension || height > maxDimension) {
          if (width > height) {
            height = (height / width) * maxDimension;
            width = maxDimension;
          } else {
            width = (width / height) * maxDimension;
            height = maxDimension;
          }
        }

        canvas.width = width;
        canvas.height = height;

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, width, height);

        const dataUrl = canvas.toDataURL('image/jpeg', 0.95);
        const base64Data = dataUrl.split(',')[1];

        resolve({
          data: base64Data,
          mimeType: 'image/jpeg'
        });
      };

      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = e.target?.result as string;
    };

    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(imageFile);
  });
}

function buildPrompt(config: GenerationConfig): string {
  const presetDescriptions: Record<string, string> = {
    office: 'professional office environment with neutral background, corporate lighting',
    outdoor: 'natural outdoor setting with soft natural lighting, beautiful scenery in background',
    black_white: 'classic black and white photography style, high contrast, timeless look',
    studio: 'professional studio setting with clean backdrop and controlled lighting',
    natural_light: 'soft natural window light with warm atmosphere',
    minimalist: 'clean minimalist background with modern aesthetic',
    corporate: 'upscale corporate setting with executive atmosphere',
    creative: 'artistic creative environment with unique character',
    startup_casual: 'modern startup office with casual contemporary feel',
    academic: 'scholarly academic setting with professional atmosphere',
    executive: 'premium executive office with luxury details',
    modern: 'contemporary modern setting with sleek design',
  };

  const wardrobeDescriptions: Record<string, string> = {
    business_suit: 'wearing a professional business suit',
    business_casual: 'wearing smart casual business attire',
    blazer: 'wearing a blazer jacket',
    dress_shirt: 'wearing a crisp dress shirt',
    polo_shirt: 'wearing a neat polo shirt',
    sweater: 'wearing a professional sweater',
    smart_casual: 'wearing smart casual attire',
    casual: 'wearing casual comfortable clothing',
    formal: 'wearing elegant formal evening wear',
    traditional: 'wearing traditional cultural attire',
  };

  const colorDescriptions: Record<string, string> = {
    black: 'in black color',
    charcoal: 'in charcoal gray color',
    gray: 'in gray color',
    white: 'in white color',
    navy: 'in navy blue color',
    royal_blue: 'in royal blue color',
    burgundy: 'in burgundy color',
    forest_green: 'in forest green color',
    beige: 'in beige color',
    tan: 'in tan color',
    olive: 'in olive color',
    cream: 'in cream color',
    light_blue: 'in light blue color',
    lavender: 'in lavender color',
    sage: 'in sage green color',
  };

  const poseDescriptions: Record<string, string> = {
    sitting: 'sitting in a relaxed professional pose',
    leaning: 'leaning slightly with a confident stance',
    front_view: 'facing directly forward with natural posture',
    standing: 'standing with professional posture',
  };

  const framingDescriptions: Record<string, string> = {
    headshot: 'close-up headshot framing (head and shoulders only)',
    three_quarter: '3/4 length framing (from head to mid-thigh)',
  };

  const presetDesc = config.preset ? presetDescriptions[config.preset] : '';
  const wardrobeDesc = wardrobeDescriptions[config.wardrobe] || config.wardrobe;
  const colorDesc = colorDescriptions[config.dressColor] || config.dressColor;
  const poseDesc = config.pose ? poseDescriptions[config.pose] || config.pose : 'with natural professional posture';
  const framingDesc = config.framing ? framingDescriptions[config.framing] || config.framing : 'headshot framing (head and shoulders)';
  const customInstructionsText = config.customInstructions ? `\n\nADDITIONAL CUSTOM REQUIREMENTS:\n${config.customInstructions}` : '';

  return `Create a professional headshot portrait photograph of a person ${wardrobeDesc} ${colorDesc}, ${poseDesc}, in a ${presetDesc}. Use ${framingDesc}.${customInstructionsText}

CRITICAL REQUIREMENTS:
- Photorealistic, high-resolution professional photography
- The background MUST seamlessly blend with the subject
- Natural depth of field with subtle background blur (bokeh effect)
- Professional lighting with soft shadows
- The background should be contextually appropriate and naturally integrated
- Consistent color temperature throughout the image
- Realistic shadows and natural ambient lighting
- Sharp focus on face and eyes
- MUST preserve the person's exact facial expression - do NOT change smile, mouth position, or any facial expression
- Keep the same face angle and head position
- Professional posture and natural expression
- Suitable for LinkedIn profiles, corporate websites, or business cards

Style: Professional corporate photography, magazine quality, high-end business portrait`;
}

export async function generateHeadshots(
  imageFile: File,
  config: GenerationConfig
): Promise<string[]> {
  if (!genAI) {
    throw new Error('Gemini API is not configured. Please add your API key to the .env file.');
  }

  try {
    const { data: base64Image, mimeType } = await preprocessImage(imageFile);

    const prompt = buildPrompt(config);

    console.log('Generating headshot with prompt:', prompt);

    const response = await genAI.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: [
        {
          text: `Using the person's face from the provided photo, ${prompt}\n\nCRITICAL IDENTITY PRESERVATION REQUIREMENTS:
- MUST preserve the EXACT facial features, bone structure, and facial proportions
- Keep the EXACT same facial expression (smile, mouth position, eye expression)
- Maintain EXACT skin tone, complexion, and skin texture
- Preserve EXACT eye color, eye shape, and eye direction
- Keep the EXACT same hairstyle, hair color, and hair texture
- Maintain the EXACT head angle, tilt, and face orientation
- Preserve all unique identifying features (moles, freckles, facial characteristics)
- Do NOT change, enhance, or alter the person's appearance or identity in any way
- ONLY modify: background, lighting setup, clothing/wardrobe, and overall pose/framing as specified
- The person must be instantly recognizable as the same individual from the input photo`
        },
        {
          inlineData: {
            mimeType: mimeType,
            data: base64Image
          }
        }
      ],
      generationConfig: {
        temperature: 0.4,
        topP: 0.8,
        topK: 40,
      }
    });

    const results: string[] = [];

    if (response.candidates && response.candidates.length > 0) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData?.data) {
          const base64Image = part.inlineData.data;
          const mimeType = part.inlineData.mimeType || 'image/png';
          const dataUrl = `data:${mimeType};base64,${base64Image}`;
          results.push(dataUrl);
        }
      }
    }

    if (results.length === 0) {
      console.warn('Gemini API did not return images in expected format');
      throw new Error('Gemini API did not generate images.');
    }

    console.log(`Successfully generated ${results.length} image(s)`);
    return results;
  } catch (error) {
    console.error('Error generating headshots:', error);
    throw error;
  }
}


export function createMockImages(): string[] {
  return [
    'https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=800',
  ];
}
