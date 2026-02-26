import React from 'react';
import { TreeIdentificationResult } from '../services/gemini';
import { Leaf, AlertCircle, Info, Globe, Shield, Heart, Calendar, Tag, Sun, Droplets, Sprout, Scissors } from 'lucide-react';

interface ResultDisplayProps {
  result: TreeIdentificationResult;
}

export function ResultDisplay({ result }: ResultDisplayProps) {
  if (!result.is_identifiable) {
    return (
      <div className="w-full max-w-2xl mx-auto mt-8 bg-red-50 border border-red-100 rounded-2xl p-6 flex items-start gap-4">
        <div className="p-3 bg-red-100 text-red-600 rounded-full shrink-0">
          <AlertCircle size={24} />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-red-900 mb-2">Identification Unsuccessful</h3>
          <p className="text-red-700 leading-relaxed">
            {result.error_message || "We couldn't identify a tree in this image. Please try uploading a clearer photo showing distinct features like leaves, bark, or flowers."}
          </p>
        </div>
      </div>
    );
  }

  const confidenceColor = 
    result.confidence_level === 'High' ? 'bg-emerald-100 text-emerald-800 border-emerald-200' :
    result.confidence_level === 'Medium' ? 'bg-amber-100 text-amber-800 border-amber-200' :
    'bg-slate-100 text-slate-800 border-slate-200';

  return (
    <div className="w-full max-w-3xl mx-auto mt-8 space-y-6">
      {/* Header Section */}
      <div className="bg-white rounded-3xl p-8 shadow-sm border border-emerald-100/50 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-50 rounded-full blur-3xl -mr-20 -mt-20 opacity-50 pointer-events-none"></div>
        
        <div className="relative z-10">
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <span className={`px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider border ${confidenceColor}`}>
              {result.confidence_level} Confidence
            </span>
            {result.blooming_season && (
              <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-50 border border-slate-200 text-slate-600 text-xs font-medium">
                <Calendar size={14} />
                {result.blooming_season}
              </span>
            )}
          </div>
          
          <h2 className="text-4xl font-bold text-slate-900 mb-2 font-serif">{result.common_name}</h2>
          <p className="text-xl text-emerald-700 font-medium italic mb-6">{result.scientific_name}</p>
          
          {result.alternative_names && result.alternative_names.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 mb-6">
              <Tag size={16} className="text-slate-400" />
              <span className="text-sm text-slate-500 font-medium">Also known as:</span>
              {result.alternative_names.map((name, idx) => (
                <span key={idx} className="text-sm text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-md">
                  {name}
                </span>
              ))}
            </div>
          )}

          <div className="bg-emerald-50/50 border border-emerald-100 rounded-xl p-5 flex gap-4 items-start">
            <div className="text-emerald-600 shrink-0 mt-1">
              <Info size={20} />
            </div>
            <p className="text-slate-700 leading-relaxed">
              <span className="font-semibold text-slate-900">Key Features: </span>
              {result.key_identification_features}
            </p>
          </div>
        </div>
      </div>

      {/* Benefits Section */}
      {result.importance_and_benefits && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
              <Globe size={20} />
            </div>
            <h4 className="text-lg font-semibold text-slate-900 mb-3">Ecological Role</h4>
            <p className="text-slate-600 text-sm leading-relaxed">
              {result.importance_and_benefits.ecological}
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-10 h-10 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center mb-4">
              <Shield size={20} />
            </div>
            <h4 className="text-lg font-semibold text-slate-900 mb-3">Practical Uses</h4>
            <p className="text-slate-600 text-sm leading-relaxed">
              {result.importance_and_benefits.practical_human_use}
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-10 h-10 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mb-4">
              <Heart size={20} />
            </div>
            <h4 className="text-lg font-semibold text-slate-900 mb-3">Cultural & Medicinal</h4>
            <p className="text-slate-600 text-sm leading-relaxed">
              {result.importance_and_benefits.cultural_or_medicinal}
            </p>
          </div>
        </div>
      )}

      {/* Care Instructions Section */}
      {result.care_instructions && (
        <div className="bg-white rounded-3xl p-8 shadow-sm border border-emerald-100/50">
          <h3 className="text-2xl font-bold text-slate-900 mb-6 font-serif">Care Instructions</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="flex gap-4">
              <div className="text-amber-500 shrink-0 mt-1">
                <Sun size={24} />
              </div>
              <div>
                <h4 className="font-semibold text-slate-900 mb-1">Sunlight</h4>
                <p className="text-slate-600 text-sm leading-relaxed">
                  {result.care_instructions.sunlight}
                </p>
              </div>
            </div>
            
            <div className="flex gap-4">
              <div className="text-blue-500 shrink-0 mt-1">
                <Droplets size={24} />
              </div>
              <div>
                <h4 className="font-semibold text-slate-900 mb-1">Watering</h4>
                <p className="text-slate-600 text-sm leading-relaxed">
                  {result.care_instructions.watering}
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="text-emerald-600 shrink-0 mt-1">
                <Sprout size={24} />
              </div>
              <div>
                <h4 className="font-semibold text-slate-900 mb-1">Soil</h4>
                <p className="text-slate-600 text-sm leading-relaxed">
                  {result.care_instructions.soil}
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="text-slate-500 shrink-0 mt-1">
                <Scissors size={24} />
              </div>
              <div>
                <h4 className="font-semibold text-slate-900 mb-1">Pruning & Maintenance</h4>
                <p className="text-slate-600 text-sm leading-relaxed">
                  {result.care_instructions.pruning_and_maintenance}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
