
import React, { useState, useCallback } from 'react';
import { changeClothes } from './services/geminiService';
import { ImageUploader } from './components/ImageUploader';
import { Spinner } from './components/Spinner';
import type { ImageState } from './types';

const App: React.FC = () => {
  const [originalImage, setOriginalImage] = useState<ImageState | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [prompt, setPrompt] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fileToBase64 = (file: File): Promise<ImageState> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const result = reader.result as string;
        const mimeType = result.split(';')[0].split(':')[1];
        const base64 = result.split(',')[1];
        resolve({ base64, mimeType, dataUrl: result });
      };
      reader.onerror = (error) => reject(error);
    });
  };

  const handleImageUpload = useCallback(async (file: File) => {
    setError(null);
    setGeneratedImage(null);
    setPrompt('');
    try {
      const imageState = await fileToBase64(file);
      setOriginalImage(imageState);
    } catch (err) {
      console.error(err);
      setError('Failed to load image. Please try another file.');
    }
  }, []);

  const handleGenerateClick = useCallback(async () => {
    if (!originalImage || !prompt.trim()) {
      setError('Please upload an image and describe the desired outfit.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setGeneratedImage(null);

    try {
      const newImageBase64 = await changeClothes(originalImage.base64, originalImage.mimeType, prompt);
      setGeneratedImage(`data:image/png;base64,${newImageBase64}`);
    } catch (err) {
      console.error(err);
      setError('Failed to generate image. The AI may not have been able to process the request. Please try a different image or prompt.');
    } finally {
      setIsLoading(false);
    }
  }, [originalImage, prompt]);
  
  const handleReset = () => {
    setOriginalImage(null);
    setGeneratedImage(null);
    setPrompt('');
    setError(null);
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 font-sans flex flex-col items-center p-4 sm:p-6 lg:p-8">
      <header className="w-full max-w-6xl text-center mb-8">
        <h1 className="text-4xl sm:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600">
          AI Fashion Stylist
        </h1>
        <p className="mt-2 text-lg text-gray-400">Virtually try on any outfit you can imagine.</p>
      </header>

      <main className="w-full max-w-6xl flex-grow">
        {!originalImage ? (
          <ImageUploader onImageUpload={handleImageUpload} />
        ) : (
          <div className="w-full">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Control Panel */}
              <div className="bg-gray-800/50 p-6 rounded-2xl shadow-lg flex flex-col space-y-6 border border-gray-700">
                <h2 className="text-2xl font-semibold text-gray-100">Your Photo</h2>
                <div className="relative group">
                  <img src={originalImage.dataUrl} alt="Original" className="w-full h-auto object-contain rounded-lg max-h-96" />
                   <button 
                    onClick={handleReset}
                    className="absolute top-3 right-3 bg-black/50 text-white px-3 py-1 rounded-full text-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300 backdrop-blur-sm hover:bg-black/75"
                  >
                    Change Image
                  </button>
                </div>
                <div>
                  <label htmlFor="prompt" className="block text-lg font-medium text-gray-300 mb-2">Describe the new outfit:</label>
                  <textarea
                    id="prompt"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="e.g., 'a red formal dress with sequins' or 'a futuristic silver jacket with blue jeans'"
                    className="w-full p-3 bg-gray-700 rounded-md border border-gray-600 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition duration-200 text-gray-200 placeholder-gray-500 h-28 resize-none"
                    rows={3}
                  />
                </div>
                <button
                  onClick={handleGenerateClick}
                  disabled={isLoading || !prompt.trim()}
                  className="w-full py-3 px-4 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center shadow-lg transform hover:scale-105"
                >
                  {isLoading ? (
                    <>
                      <Spinner />
                      Generating...
                    </>
                  ) : (
                    'Generate New Look'
                  )}
                </button>
              </div>

              {/* Result Panel */}
              <div className="bg-gray-800/50 p-6 rounded-2xl shadow-lg flex flex-col items-center justify-center border border-gray-700 min-h-[400px] lg:min-h-full">
                <h2 className="text-2xl font-semibold text-gray-100 mb-4 self-start">Generated Image</h2>
                <div className="w-full h-full flex items-center justify-center">
                  {isLoading ? (
                    <div className="text-center">
                      <Spinner size="lg" />
                      <p className="mt-4 text-gray-400">Styling your new look... this can take a moment.</p>
                    </div>
                  ) : error ? (
                    <div className="text-center text-red-400 bg-red-900/20 p-4 rounded-lg">
                      <p className="font-semibold">Oops! Something went wrong.</p>
                      <p className="text-sm">{error}</p>
                    </div>
                  ) : generatedImage ? (
                    <img src={generatedImage} alt="Generated" className="w-full h-auto object-contain rounded-lg max-h-[500px]" />
                  ) : (
                    <div className="text-center text-gray-500">
                      <p>Your AI-styled image will appear here.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
