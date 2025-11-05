import { GoogleGenerativeAI } from '@google/generative-ai';
import type { GenerationConfig } from '../types';

const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

if (!apiKey || apiKey === 'your_google_gemini_api_key_here') {
  console.warn('Gemini API key not configured. Please add VITE_GEMINI_API_KEY to your .env file');
}

const genAI = apiKey && apiKey !== 'your_google_gemini_api_key_here'
  ? new GoogleGenerativeAI(apiKey)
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

  return `IMPORTANT: Only generate this image if the input shows a real human person. If the image contains cartoons, illustrations, drawings, products, objects, or anything other than a real human photograph, refuse to generate and return an error.

Create a professional portrait of this real human person ${wardrobeDesc} ${colorDesc}, ${poseDesc}, in a ${presetDesc}. Use ${framingDesc}.

CRITICAL BACKGROUND REQUIREMENTS:
- The background MUST seamlessly blend with the subject
- Use natural depth of field with subtle background blur (bokeh effect)
- Ensure proper lighting transition between subject and background
- The background should be contextually appropriate and naturally integrated
- Avoid harsh edges or obvious compositing artifacts
- Maintain consistent color temperature throughout the image
- Create realistic shadows and ambient occlusion where the subject meets the background

The photo should be high quality, professionally lit, and suitable for LinkedIn profiles, corporate websites, or business cards. Maintain the person's exact facial features, skin tone, expressions, and identity while transforming the setting, attire, pose, and framing as specified. Only proceed if the input is a photograph of a real human being.`;
}

export async function generateHeadshots(
  imageFile: File,
  config: GenerationConfig
): Promise<string[]> {
  if (!genAI) {
    throw new Error('Gemini API is not configured. Please add your API key to the .env file.');
  }

  try {
    const model = genAI.getGenerativeModel({
      model: 'gemini-2.5-flash-image'
    });

    const imageData = await fileToGenerativePart(imageFile);
    const prompt = buildPrompt(config);

    const results: string[] = [];

    const result = await model.generateContent({
      contents: [{
        role: 'user',
        parts: [
          { text: prompt },
          imageData
        ]
      }],
      generationConfig: {
        temperature: 0.9,
        topK: 64,
        topP: 0.95,
      }
    });

    const response = result.response;
    console.log('Gemini response:', response);

    if (response.candidates && response.candidates[0]) {
      const candidate = response.candidates[0];

      if (candidate.content && candidate.content.parts) {
        for (const part of candidate.content.parts) {
          if (part.inlineData && part.inlineData.data) {
            const base64Image = part.inlineData.data;
            const mimeType = part.inlineData.mimeType || 'image/jpeg';
            const dataUrl = `data:${mimeType};base64,${base64Image}`;
            results.push(dataUrl);
            break;
          }
        }
      }
    }

    if (results.length === 0) {
      console.warn('Gemini did not return images in expected format');
      throw new Error('Gemini API did not generate images. The model may not support image generation yet.');
    }

    return results;
  } catch (error) {
    console.error('Error generating headshots:', error);
    throw error;
  }
}

async function fileToGenerativePart(file: File): Promise<{ inlineData: { data: string; mimeType: string } }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = (reader.result as string).split(',')[1];
      resolve({
        inlineData: {
          data: base64,
          mimeType: file.type
        }
      });
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function createMockImages(): string[] {
  return [
    'https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=800',
  ];
}
