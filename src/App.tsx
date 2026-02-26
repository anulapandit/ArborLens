import React, { useState } from 'react';
import { Leaf } from 'lucide-react';
import { ImageUploader } from './components/ImageUploader';
import { ResultDisplay } from './components/ResultDisplay';
import { identifyTree, TreeIdentificationResult } from './services/gemini';

export default function App() {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<TreeIdentificationResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleImageSelected = async (base64: string, mimeType: string) => {
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const identificationResult = await identifyTree(base64, mimeType);
      setResult(identificationResult);
    } catch (err) {
      console.error(err);
      setError("An error occurred while analyzing the image. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f7f5] text-slate-900 font-sans selection:bg-emerald-200">
      {/* Header */}
      <header className="bg-white border-b border-emerald-100/50 sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center">
            <Leaf size={20} />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-slate-800">ArborLens</h1>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-12">
        {/* Hero Section */}
        <div className="text-center mb-12 max-w-2xl mx-auto">
          <h2 className="text-4xl md:text-5xl font-bold text-slate-900 mb-6 font-serif tracking-tight">
            Discover the nature <br className="hidden md:block" />
            <span className="text-emerald-600">around you</span>
          </h2>
          <p className="text-lg text-slate-600 leading-relaxed">
            Upload a photo of a tree, leaf, bark, or flower. Our botanical AI will identify the species and share its ecological and cultural significance.
          </p>
        </div>

        {/* Uploader */}
        <ImageUploader onImageSelected={handleImageSelected} isLoading={isLoading} />

        {/* Error Message */}
        {error && (
          <div className="w-full max-w-xl mx-auto mt-6 p-4 bg-red-50 text-red-700 rounded-xl border border-red-100 text-center">
            {error}
          </div>
        )}

        {/* Results */}
        {result && <ResultDisplay result={result} />}
      </main>
      
      {/* Footer */}
      <footer className="mt-24 py-8 text-center text-slate-500 text-sm border-t border-slate-200/60">
        <p>Powered by Gemini AI â ArborLens Botanical Assistant</p>
      </footer>
    </div>
  );
}
