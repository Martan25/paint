export interface UploadedImage {
  base64: string;
  mimeType: string;
}

export type PaintingStyle = 'Classic' | 'Impressionist' | 'Realist' | 'Abstract' | 'Gothic' | 'Baroque' | 'Pointillism' | 'Surrealist' | 'Minimalist';

export type TextureStyle = 'Canvas' | 'Linen' | 'Rough';

export type BrushStrokeStyle = 'Fine' | 'Medium' | 'Bold';