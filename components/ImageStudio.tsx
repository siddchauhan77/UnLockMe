import React, { useState } from 'react';
import { ImageMode, ImageSize } from '../types';
import { generateImage, editImage, fileToBase64 } from '../services/geminiService';
import { IconImage, IconSparkles, IconUpload } from './Icons';

const ImageStudio: React.FC = () => {
  const [mode, setMode] = useState<ImageMode>(ImageMode.GENERATE);
  const [prompt, setPrompt] = useState('');
  const [selectedSize, setSelectedSize] = useState<ImageSize>(ImageSize.SIZE_1K);
  const [sourceImage, setSourceImage] = useState<string | null>(null);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        const base64 = await fileToBase64(file);
        setSourceImage(base64);
        setResultImage(null); // Clear previous result
        setError(null);
      } catch (err) {
        setError("Failed to read file");
      }
    }
  };

  const handleSubmit = async () => {
    if (!prompt) return;
    setIsLoading(true);
    setError(null);
    setResultImage(null);

    try {
      if (mode === ImageMode.GENERATE) {
        const result = await generateImage(prompt, selectedSize);
        setResultImage(result);
      } else {
        if (!sourceImage) {
          setError("Please upload an image to edit.");
          setIsLoading(false);
          return;
        }
        const result = await editImage(sourceImage, prompt);
        setResultImage(result);
      }
    } catch (err: any) {
      setError(err.message || "Something went wrong with the AI generation.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-6">
      <div className="bg-slate-800 rounded-2xl p-1 shadow-inner flex mb-8">
        <button
          onClick={() => setMode(ImageMode.GENERATE)}
          className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl transition-all font-semibold ${mode === ImageMode.GENERATE ? 'bg-emerald-500 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
        >
          <IconImage /> Generate (Pro)
        </button>
        <button
          onClick={() => setMode(ImageMode.EDIT)}
          className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl transition-all font-semibold ${mode === ImageMode.EDIT ? 'bg-emerald-500 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
        >
          <IconSparkles /> Edit (Nano Flash)
        </button>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Controls */}
        <div className="space-y-6 bg-slate-800/50 p-6 rounded-2xl border border-slate-700">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              {mode === ImageMode.GENERATE ? "What should we create?" : "How should we change the image?"}
            </label>
            <textarea
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white placeholder-slate-500 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none resize-none h-32"
              placeholder={mode === ImageMode.GENERATE ? "A futuristic professional workspace with neon lights..." : "Add a retro filter, remove background person..."}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
            />
          </div>

          {mode === ImageMode.GENERATE && (
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Resolution</label>
              <div className="flex gap-4">
                {[ImageSize.SIZE_1K, ImageSize.SIZE_2K, ImageSize.SIZE_4K].map((size) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`px-4 py-2 rounded-lg border ${selectedSize === size ? 'border-emerald-500 bg-emerald-500/20 text-emerald-400' : 'border-slate-600 text-slate-400 hover:bg-slate-700'}`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {mode === ImageMode.EDIT && (
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Source Image</label>
              <div className="flex items-center justify-center w-full">
                <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-slate-600 border-dashed rounded-lg cursor-pointer bg-slate-700 hover:bg-slate-600 transition-colors relative overflow-hidden">
                  {sourceImage ? (
                    <img src={sourceImage} alt="Source" className="absolute inset-0 w-full h-full object-cover opacity-60" />
                  ) : (
                    <div className="flex flex-col items-center justify-center pt-5 pb-6 text-slate-400">
                      <IconUpload />
                      <p className="mb-2 text-sm"><span className="font-semibold">Click to upload</span></p>
                    </div>
                  )}
                  <input type="file" className="hidden" accept="image/*" onChange={handleFileUpload} />
                </label>
              </div>
            </div>
          )}

          <button
            onClick={handleSubmit}
            disabled={isLoading || !prompt || (mode === ImageMode.EDIT && !sourceImage)}
            className={`w-full py-3 rounded-lg font-bold text-lg shadow-lg flex items-center justify-center gap-2 ${
                isLoading || !prompt || (mode === ImageMode.EDIT && !sourceImage)
                ? 'bg-slate-600 text-slate-400 cursor-not-allowed' 
                : 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:from-emerald-400 hover:to-teal-400'
            }`}
          >
            {isLoading ? (
                <>
                    <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                    Processing...
                </>
            ) : (
                <>
                    <IconSparkles /> {mode === ImageMode.GENERATE ? 'Generate' : 'Edit'}
                </>
            )}
          </button>

          {error && <div className="p-3 bg-red-500/20 border border-red-500/50 rounded text-red-200 text-sm">{error}</div>}
        </div>

        {/* Output */}
        <div className="bg-slate-900 rounded-2xl border border-slate-700 flex items-center justify-center min-h-[400px] overflow-hidden relative">
          {resultImage ? (
            <img src={resultImage} alt="Generated result" className="w-full h-full object-contain" />
          ) : (
            <div className="text-center text-slate-600">
              <IconImage />
              <p className="mt-2">Result will appear here</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ImageStudio;
