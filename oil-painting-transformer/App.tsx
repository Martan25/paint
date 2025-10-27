import React, { useState, useCallback } from 'react';
import Header from './components/Header';
import ImageUploader from './components/ImageUploader';
import ImageComparison from './components/ImageComparison';
import Loader from './components/Loader';
import { transformToOilPainting } from './services/geminiService';
import { fileToBase64 } from './utils/fileUtils';
import type { UploadedImage, PaintingStyle, TextureStyle, BrushStrokeStyle } from './types';

const paintingStyles: PaintingStyle[] = ['Classic', 'Impressionist', 'Realist', 'Abstract', 'Gothic', 'Baroque', 'Pointillism', 'Surrealist', 'Minimalist'];
const textureOptions: TextureStyle[] = ['Canvas', 'Linen', 'Rough'];
const brushStrokeOptions: BrushStrokeStyle[] = ['Fine', 'Medium', 'Bold'];

interface GenerationSettings {
  selectedStyle: PaintingStyle;
  selectedTexture: TextureStyle;
  selectedBrushStroke: BrushStrokeStyle;
  contrast: number;
  negativePrompt: string;
}

const App: React.FC = () => {
  const [originalImage, setOriginalImage] = useState<UploadedImage | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  
  const initialSettings: GenerationSettings = {
    selectedStyle: 'Classic',
    selectedTexture: 'Canvas',
    selectedBrushStroke: 'Medium',
    contrast: 0,
    negativePrompt: '',
  };

  const [settings, setSettings] = useState<GenerationSettings>(initialSettings);
  const [history, setHistory] = useState<GenerationSettings[]>([initialSettings]);
  const [historyIndex, setHistoryIndex] = useState(0);

  const handleImageUpload = useCallback(async (file: File) => {
    setError(null);
    setGeneratedImage(null);
    try {
      const base64 = await fileToBase64(file);
      setOriginalImage({
        base64,
        mimeType: file.type,
      });
    } catch (err) {
      console.error(err);
      setError('Failed to read the image file. Please ensure it is a valid image and try again.');
      setOriginalImage(null);
    }
  }, []);

  const updateSettings = (newSettings: Partial<GenerationSettings>) => {
    const currentSettings = history[historyIndex];
    const updatedSettings = { ...currentSettings, ...newSettings };

    if (JSON.stringify(currentSettings) === JSON.stringify(updatedSettings)) {
      return;
    }
    
    setSettings(updatedSettings);

    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(updatedSettings);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  };

  const handleUndo = useCallback(() => {
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1;
      setHistoryIndex(newIndex);
      setSettings(history[newIndex]);
    }
  }, [history, historyIndex]);

  const handleRedo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      const newIndex = historyIndex + 1;
      setHistoryIndex(newIndex);
      setSettings(history[newIndex]);
    }
  }, [history, historyIndex]);

  const handleTransform = useCallback(async () => {
    if (!originalImage) {
      setError('Please upload an image first.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setGeneratedImage(null);

    try {
      const result = await transformToOilPainting(originalImage.base64, originalImage.mimeType, settings.selectedStyle, settings.contrast, settings.selectedTexture, settings.negativePrompt, settings.selectedBrushStroke);
      setGeneratedImage(result);
    } catch (err) {
      console.error(err);
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
      setError(`Failed to transform the image: ${errorMessage}`);
    } finally {
      setIsLoading(false);
    }
  }, [originalImage, settings]);
  
  const handleReset = useCallback(() => {
    setOriginalImage(null);
    setGeneratedImage(null);
    setError(null);
    setIsLoading(false);
    setSettings(initialSettings);
    setHistory([initialSettings]);
    setHistoryIndex(0);
  }, []);

  const handleDownload = useCallback(() => {
    if (!generatedImage) return;

    const link = document.createElement('a');
    link.href = generatedImage;

    const mimeTypeMatch = generatedImage.match(/data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+);base64,/);
    const mimeType = mimeTypeMatch ? mimeTypeMatch[1] : 'image/png';
    const extension = mimeType.split('/')[1] || 'png';
    
    link.download = `oil-painting-${settings.selectedStyle.toLowerCase()}.${extension}`;
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [generatedImage, settings.selectedStyle]);


  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 flex flex-col items-center p-4 sm:p-6 lg:p-8 font-sans">
      <div className="w-full max-w-5xl mx-auto">
        <Header />
        <main className="mt-8 bg-gray-800 border border-gray-700 rounded-2xl shadow-2xl p-6 sm:p-10 transition-all duration-300">
          {!originalImage && <ImageUploader onImageUpload={handleImageUpload} />}
          
          {originalImage && (
            <div className="flex flex-col items-center">
              {isLoading ? (
                <Loader />
              ) : (
                <>
                  {generatedImage ? (
                    <ImageComparison 
                      originalSrc={originalImage.base64} 
                      generatedSrc={generatedImage} 
                    />
                  ) : (
                    <div className="w-full max-w-2xl">
                      <h3 className="text-xl font-semibold text-center mb-4 text-cyan-400">Your Photo is Ready</h3>
                      <img src={originalImage.base64} alt="Uploaded preview" className="rounded-lg shadow-lg w-full max-w-md mx-auto" />
                      
                       <div className="mt-8 w-full">
                        <h4 className="text-lg font-semibold text-center mb-4 text-gray-300">Choose a Painting Style</h4>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-w-2xl mx-auto">
                          {paintingStyles.map((style) => (
                            <label key={style} className={`p-3 text-center rounded-lg cursor-pointer transition-all duration-200 border-2 ${settings.selectedStyle === style ? 'bg-cyan-600 border-cyan-400 text-white font-semibold' : 'bg-gray-700 border-gray-600 hover:border-cyan-500'}`}>
                              <input
                                type="radio"
                                name="style"
                                value={style}
                                checked={settings.selectedStyle === style}
                                onChange={() => updateSettings({ selectedStyle: style })}
                                className="sr-only"
                              />
                              {style}
                            </label>
                          ))}
                        </div>
                      </div>

                      <div className="mt-8 w-full max-w-md mx-auto">
                        <h4 className="text-lg font-semibold text-center mb-4 text-gray-300">Select a Texture</h4>
                        <div className="relative">
                          <select
                            value={settings.selectedTexture}
                            onChange={(e) => updateSettings({ selectedTexture: e.target.value as TextureStyle })}
                            className="w-full p-3 bg-gray-700 border-2 border-gray-600 rounded-lg text-white appearance-none focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
                            aria-label="Select painting texture"
                          >
                            {textureOptions.map((texture) => (
                              <option key={texture} value={texture}>
                                {texture}
                              </option>
                            ))}
                          </select>
                          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-400">
                            <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                          </div>
                        </div>
                      </div>

                      <div className="mt-8 w-full max-w-md mx-auto">
                        <h4 className="text-lg font-semibold text-center mb-4 text-gray-300">Select Brush Stroke Size</h4>
                        <div className="grid grid-cols-3 gap-3">
                          {brushStrokeOptions.map((stroke) => (
                            <label key={stroke} className={`p-3 text-center rounded-lg cursor-pointer transition-all duration-200 border-2 ${settings.selectedBrushStroke === stroke ? 'bg-cyan-600 border-cyan-400 text-white font-semibold' : 'bg-gray-700 border-gray-600 hover:border-cyan-500'}`}>
                              <input
                                type="radio"
                                name="brushStroke"
                                value={stroke}
                                checked={settings.selectedBrushStroke === stroke}
                                onChange={() => updateSettings({ selectedBrushStroke: stroke })}
                                className="sr-only"
                              />
                              {stroke}
                            </label>
                          ))}
                        </div>
                      </div>

                      <div className="mt-8 w-full max-w-lg mx-auto">
                        <div className="flex justify-between items-center mb-2">
                          <h4 className="text-lg font-semibold text-gray-300">Adjust Contrast</h4>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={handleUndo}
                              disabled={historyIndex <= 0}
                              className="p-2 rounded-full bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                              aria-label="Undo change"
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M11 15l-3-3m0 0l3-3m-3 3h8a5 5 0 000-10H9" />
                              </svg>
                            </button>
                            <button
                              onClick={handleRedo}
                              disabled={historyIndex >= history.length - 1}
                              className="p-2 rounded-full bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                              aria-label="Redo change"
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M13 15l3-3m0 0l-3-3m3 3H8a5 5 0 000 10h3" />
                              </svg>
                            </button>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <input
                            type="range"
                            min="-50"
                            max="50"
                            value={settings.contrast}
                            onChange={(e) => updateSettings({ contrast: Number(e.target.value) })}
                            className="w-full h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                          />
                          <span className="font-semibold text-cyan-400 w-12 text-center">{settings.contrast > 0 ? `+${settings.contrast}`: settings.contrast}</span>
                        </div>
                      </div>
                      
                      <div className="mt-8 w-full max-w-md mx-auto">
                        <h4 className="text-lg font-semibold text-center mb-4 text-gray-300">Negative Prompt (Optional)</h4>
                         <input
                            type="text"
                            value={settings.negativePrompt}
                            onChange={(e) => updateSettings({ negativePrompt: e.target.value })}
                            placeholder="e.g., blurry, artifacts, text"
                            className="w-full p-3 bg-gray-700 border-2 border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
                            aria-label="Negative prompt for image generation"
                          />
                      </div>

                    </div>
                  )}
                </>
              )}

              {error && (
                <div className="mt-6 text-center bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded-lg w-full max-w-md">
                  <p className="font-semibold">An error occurred:</p>
                  <p>{error}</p>
                </div>
              )}

              <div className="mt-8 flex flex-wrap justify-center gap-4">
                <button
                  onClick={handleTransform}
                  disabled={isLoading || !!generatedImage}
                  className="px-8 py-3 bg-cyan-600 text-white font-bold rounded-full shadow-lg hover:bg-cyan-500 disabled:bg-gray-600 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-cyan-500/50"
                >
                  {isLoading ? 'Painting...' : 'Transform to Oil Painting'}
                </button>
                {generatedImage && (
                  <button
                    onClick={handleDownload}
                    className="px-8 py-3 bg-green-600 text-white font-bold rounded-full shadow-lg hover:bg-green-500 transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-green-500/50"
                  >
                    Download
                  </button>
                )}
                 <button
                  onClick={handleReset}
                  className="px-8 py-3 bg-gray-600 text-white font-bold rounded-full shadow-lg hover:bg-gray-500 transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-gray-500/50"
                >
                  Start Over
                </button>
              </div>
            </div>
          )}
        </main>
         <footer className="text-center mt-8 text-gray-500 text-sm">
            <p>Powered by Google Gemini API</p>
        </footer>
      </div>
    </div>
  );
};

export default App;