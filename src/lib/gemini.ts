import { GoogleGenAI } from '@google/genai';
import type { GenerationConfig } from '../types';

const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

if (!apiKey || apiKey === 'your_google_gemini_api_key_here') {
  console.warn('Gemini API key not configured. Please add VITE_GEMINI_API_KEY to your .env file');
}

const genAI = apiKey && apiKey !== 'your_google_gemini_api_key_here'
  ? new GoogleGenAI({ apiKey })
  : null;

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
    const imageBytes = await imageFile.arrayBuffer();
    const base64Image = btoa(
      new Uint8Array(imageBytes).reduce((data, byte) => data + String.fromCharCode(byte), '')
    );

    const prompt = buildPrompt(config);

    console.log('Generating headshot with prompt:', prompt);

    const response = await genAI.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: [
        {
          text: `Using the person's face from the provided photo, ${prompt}\n\nIMPORTANT: Preserve the person's exact facial expression, facial features, skin tone, eye color, head angle, and overall likeness. Do NOT alter the smile, mouth position, or any facial expression. Only change the background, lighting, clothing, and pose as specified.`
        },
        {
          inlineData: {
            mimeType: imageFile.type,
            data: base64Image
          }
        }
      ],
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
