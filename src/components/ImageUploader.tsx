import React, { useCallback, useState, useRef, useEffect } from 'react';
import { UploadCloud, Image as ImageIcon, X, Camera } from 'lucide-react';

interface ImageUploaderProps {
  onImageSelected: (base64: string, mimeType: string, fileUrl: string) => void;
  isLoading: boolean;
}

export function ImageUploader({ onImageSelected, isLoading }: ImageUploaderProps) {
  const [dragActive, setDragActive] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const processFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      setPreviewUrl(result);
      
      // Extract base64 and mime type
      const match = result.match(/^data:(image\/[a-zA-Z+]+);base64,(.+)$/);
      if (match) {
        onImageSelected(match[2], match[1], result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  }, [onImageSelected]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const clearImage = () => {
    setPreviewUrl(null);
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setIsCameraOpen(true);
    } catch (err) {
      console.error("Error accessing camera:", err);
      alert("Could not access the camera. Please ensure permissions are granted.");
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsCameraOpen(false);
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0);
        const result = canvas.toDataURL('image/jpeg');
        setPreviewUrl(result);
        stopCamera();
        
        const match = result.match(/^data:(image\/[a-zA-Z+]+);base64,(.+)$/);
        if (match) {
          onImageSelected(match[2], match[1], result);
        }
      }
    }
  };

  // Cleanup camera on unmount
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  if (previewUrl) {
    return (
      <div className="relative w-full max-w-xl mx-auto rounded-2xl overflow-hidden shadow-lg border border-emerald-100 bg-white">
        <img src={previewUrl} alt="Preview" className="w-full h-64 object-cover" />
        {!isLoading && (
          <button
            onClick={clearImage}
            className="absolute top-4 right-4 p-2 bg-black/50 hover:bg-black/70 text-white rounded-full backdrop-blur-sm transition-colors"
          >
            <X size={20} />
          </button>
        )}
        {isLoading && (
          <div className="absolute inset-0 bg-emerald-900/40 backdrop-blur-sm flex flex-col items-center justify-center text-white">
            <div className="w-12 h-12 border-4 border-white/30 border-t-white rounded-full animate-spin mb-4"></div>
            <p className="font-medium text-lg tracking-wide">Analyzing botanical features...</p>
          </div>
        )}
      </div>
    );
  }

  if (isCameraOpen) {
    return (
      <div className="relative w-full max-w-xl mx-auto rounded-2xl overflow-hidden shadow-lg border border-emerald-100 bg-black">
        <video 
          ref={videoRef} 
          autoPlay 
          playsInline 
          className="w-full h-64 md:h-80 object-cover"
        />
        <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-4">
          <button
            onClick={stopCamera}
            className="px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-full backdrop-blur-sm transition-colors font-medium"
          >
            Cancel
          </button>
          <button
            onClick={capturePhoto}
            className="px-6 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-full shadow-lg transition-colors font-medium flex items-center gap-2"
          >
            <Camera size={20} />
            Capture
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative w-full max-w-xl mx-auto rounded-2xl border-2 border-dashed transition-all duration-200 ease-in-out ${
        dragActive 
          ? 'border-emerald-500 bg-emerald-50' 
          : 'border-emerald-200 bg-white hover:border-emerald-300 hover:bg-emerald-50/50'
      }`}
      onDragEnter={handleDrag}
      onDragLeave={handleDrag}
      onDragOver={handleDrag}
      onDrop={handleDrop}
    >
      <input
        type="file"
        id="image-upload"
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
        accept="image/*"
        onChange={handleChange}
        disabled={isLoading}
      />
      <div className="p-12 flex flex-col items-center justify-center text-center">
        <div className="w-16 h-16 mb-6 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600">
          <UploadCloud size={32} />
        </div>
        <h3 className="text-xl font-semibold text-slate-800 mb-2">Upload a photo</h3>
        <p className="text-slate-500 mb-6 max-w-sm">
          Drag and drop an image of a tree, leaf, bark, or flower, or click to browse.
        </p>
        
        <div className="flex flex-col sm:flex-row items-center gap-3 z-20">
          <div className="flex items-center gap-2 text-sm text-emerald-600 font-medium bg-emerald-50 px-4 py-2 rounded-full border border-emerald-100">
            <ImageIcon size={16} />
            <span>Supports JPG, PNG, WEBP</span>
          </div>
          <span className="text-slate-400 text-sm">or</span>
          <button 
            onClick={(e) => {
              e.preventDefault();
              startCamera();
            }}
            className="flex items-center gap-2 text-sm text-white font-medium bg-emerald-600 hover:bg-emerald-700 px-4 py-2 rounded-full shadow-sm transition-colors"
          >
            <Camera size={16} />
            <span>Take Photo</span>
          </button>
        </div>
      </div>
    </div>
  );
}
