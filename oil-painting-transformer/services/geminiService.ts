import { GoogleGenAI, Modality } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const getPromptForStyle = (style: string, contrast: number, texture: string, negativePrompt: string, brushStroke: string): string => {
  const basePrompt = `Transform the uploaded image into an oil-painting style artwork. The final image must preserve the subject, composition, and background of the original photo exactly. Do not add, remove, or reinterpret any elements in the scene. The goal is to apply a stylistic texture and lighting effect, not to change the content.`;
  
  let stylePrompt: string;

  switch (style) {
    case 'Impressionist':
      stylePrompt = `Apply an Impressionist style characterized by visible, short, thick brushstrokes, an emphasis on the accurate depiction of light and its changing qualities, and vibrant colors. The overall effect should feel like a painting by artists like Monet or Renoir.`;
      break;
    case 'Realist':
      stylePrompt = `Apply a Realist style with high fidelity to the original photo. The brushstrokes should be smooth, blended, and barely visible, creating a highly detailed and photorealistic oil painting. Focus on accurate textures, colors, and lighting to make it look as true-to-life as possible.`;
      break;
    case 'Abstract':
      stylePrompt = `Using the uploaded image as inspiration, transform it into an abstract oil painting. Deconstruct the original subjects, colors, and composition into a non-representational piece. The final artwork should focus on form, color, texture, and emotion, while still being clearly derived from the source image's palette and general shapes. Do not create a literal depiction.`;
      break;
    case 'Gothic':
      stylePrompt = `Apply a Gothic painting style, reminiscent of late medieval art. The image should feature rich, deep colors, strong outlines, and detailed patterns. Emphasize verticality and an ethereal, spiritual quality in the lighting. The figures and objects should have a sense of stylized elegance.`;
      break;
    case 'Baroque':
      stylePrompt = `Apply a Baroque style, full of drama, movement, and grandeur. Use intense chiaroscuro with deep shadows and dramatic highlights to create a sense of theatricality. Colors should be rich and vibrant, and the overall composition should feel dynamic and emotionally charged, like a painting by Caravaggio or Rembrandt.`;
      break;
    case 'Pointillism':
      stylePrompt = `Apply a Pointillist style. Recreate the image using small, distinct dots of pure color applied in patterns. Do not blend the pigments. The dots should be placed side-by-side, allowing the viewer's eye to mix the colors optically. The result should have a shimmering, vibrant quality, characteristic of artists like Georges Seurat.`;
      break;
    case 'Surrealist':
      stylePrompt = `Using the uploaded image as a starting point, transform it into a Surrealist oil painting. Introduce bizarre, dreamlike, and illogical elements. Juxtapose unexpected objects and distort reality to explore the subconscious mind. The final artwork should be perplexing and surprising, reminiscent of Salvador Dalí or Max Ernst, while retaining a clear visual link to the original image's main subjects and colors.`;
      break;
    case 'Minimalist':
      stylePrompt = `Apply a Minimalist style. Radically simplify the subject and composition to their most essential elements. Use a limited color palette, flat fields of color, and clean, simple geometric forms. Remove all non-essential details, textures, and patterns. The focus should be on pure form, color, and space, creating a sense of calm and order.`;
      break;
    case 'Classic':
    default:
      stylePrompt = `Apply a classic oil painting style. The artwork should have rich, deep colors, dramatic lighting with strong contrasts (chiaroscuro), and visible but controlled brushstrokes that add texture and depth. The final result should look like a timeless masterpiece from the Old Masters.`;
      break;
  }
  
  let contrastInstruction = '';
  if (contrast > 0) {
    if (contrast > 25) {
        contrastInstruction = " Significantly increase the contrast to create dramatic lighting, deep shadows, and vibrant, punchy colors.";
    } else {
        contrastInstruction = " Slightly increase the contrast to make the colors pop and add more depth.";
    }
  } else if (contrast < 0) {
    if (contrast < -25) {
        contrastInstruction = " Significantly decrease the contrast for a very soft, muted, and atmospheric look with gentle tones.";
    } else {
        contrastInstruction = " Slightly decrease the contrast for a softer, more gentle appearance with less harsh shadows.";
    }
  }

  let textureInstruction = '';
  switch (texture) {
      case 'Linen':
          textureInstruction = ' The painting should have a fine, cross-hatched texture, characteristic of a linen canvas, visible in the final artwork.';
          break;
      case 'Rough':
          textureInstruction = ' The painting should have a pronounced, irregular texture, as if painted on a rough, gessoed surface. The brushstrokes and paint impasto should interact with this coarse texture.';
          break;
      case 'Canvas':
      default:
          textureInstruction = ' The painting should have a subtle but visible woven canvas texture, typical of traditional oil paintings.';
          break;
  }

  let brushStrokeInstruction = '';
  switch (brushStroke) {
      case 'Fine':
          brushStrokeInstruction = ' Use very fine, delicate brushstrokes. The strokes should be subtle and blended, creating a smooth and highly detailed surface.';
          break;
      case 'Bold':
          brushStrokeInstruction = ' Use bold, thick, and expressive impasto brushstrokes. The paint application should be heavy, creating a rich, dynamic, and highly textured surface.';
          break;
      case 'Medium':
      default:
          brushStrokeInstruction = ' Use moderately visible brushstrokes that add noticeable texture and depth to the painting without overpowering the details.';
          break;
  }

  let negativePromptInstruction = '';
  if (negativePrompt && negativePrompt.trim() !== '') {
    negativePromptInstruction = ` Critically, do NOT include the following elements or characteristics in the final image: ${negativePrompt.trim()}.`;
  }
  
  const finalInstructions = `${contrastInstruction}${textureInstruction}${brushStrokeInstruction}${negativePromptInstruction}`;

  if (style === 'Abstract' || style === 'Surrealist' || style === 'Minimalist') {
      return `${stylePrompt}${finalInstructions}`;
  }

  return `${basePrompt} ${stylePrompt}${finalInstructions}`;
};


export const transformToOilPainting = async (
  base64ImageData: string,
  mimeType: string,
  style: string,
  contrast: number,
  texture: string,
  negativePrompt: string,
  brushStroke: string
): Promise<string> => {
  try {
    const prompt = getPromptForStyle(style, contrast, texture, negativePrompt, brushStroke);

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: base64ImageData.split(',')[1],
              mimeType: mimeType,
            },
          },
          {
            text: prompt,
          },
        ],
      },
      config: {
        responseModalities: [Modality.IMAGE],
      },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        const base64ImageBytes: string = part.inlineData.data;
        return `data:${part.inlineData.mimeType};base64,${base64ImageBytes}`;
      }
    }
    
    throw new Error("No image was generated by the API. The response may be blocked.");

  } catch (error) {
    console.error("Error calling Gemini API:", error);
    if (error instanceof Error) {
        throw new Error(`The AI model failed to generate an image. Reason: ${error.message}`);
    }
    throw new Error("Failed to generate oil painting due to an unknown error.");
  }
};