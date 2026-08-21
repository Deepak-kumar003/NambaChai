'use client';

import React, { useState, useRef } from 'react';
import { UploadCloud, FileText, CheckCircle, AlertCircle, Loader2, Info } from 'lucide-react';

interface UploadDropzoneProps {
  onUploadSuccess?: (result: any) => void;
}

export default function UploadDropzone({ onUploadSuccess }: UploadDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [currentFileName, setCurrentFileName] = useState<string | null>(null);
  const [progress, setProgress] = useState<number>(0);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [explanationText, setExplanationText] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      setUploadError('Please select a valid PDF file.');
      return;
    }

    setUploadError(null);
    setExplanationText(null);
    setIsUploading(true);
    setCurrentFileName(file.name);
    setProgress(20);
    setStatusMessage('Uploading PDF...');

    const formData = new FormData();
    formData.append('patient_id', 'patient_001');
    formData.append('file', file);

    try {
      const interval = setInterval(() => {
        setProgress((prev) => (prev < 85 ? prev + 15 : prev));
      }, 400);

      setStatusMessage('Extracting bounding boxes & structuring biomarkers...');

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      clearInterval(interval);
      setProgress(100);

      if (!response.ok) {
        throw new Error(`Upload failed with status ${response.status}`);
      }

      const data = await response.json();
      setStatusMessage('Extraction complete!');
      
      if (data.explanation_text) {
        setExplanationText(data.explanation_text);
      }

      setTimeout(() => {
        setIsUploading(false);
        setCurrentFileName(null);
        setProgress(0);
        if (onUploadSuccess) {
          onUploadSuccess(data);
        }
      }, 800);
    } catch (err: any) {
      console.error('Upload error:', err);
      setUploadError(err.message || 'Failed to process document');
      setIsUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm space-y-3">
      <div className="flex items-center gap-2 text-slate-800">
        <FileText className="w-4 h-4 text-brand-800" />
        <h4 className="font-semibold text-sm">Upload Report</h4>
      </div>

      {/* Drop area */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all duration-200 ${
          isDragging
            ? 'border-brand-700 bg-brand-50/50 scale-[0.99]'
            : 'border-slate-200 hover:border-brand-500 hover:bg-slate-50/50'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf"
          className="hidden"
          onChange={(e) => {
            if (e.target.files && e.target.files[0]) {
              handleFile(e.target.files[0]);
            }
          }}
        />

        <div className="flex flex-col items-center justify-center gap-1.5">
          <div className="w-10 h-10 rounded-full bg-slate-100 text-brand-800 flex items-center justify-center mb-1">
            <UploadCloud className="w-5 h-5" />
          </div>
          <p className="text-xs font-semibold text-slate-700">
            Drag &amp; drop PDF/Image
          </p>
          <span className="text-[11px] text-slate-400">or click to browse</span>
        </div>
      </div>

      {/* Live Progress Bar */}
      {isUploading && (
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2">
          <div className="flex items-center justify-between text-xs font-medium">
            <div className="flex items-center gap-2 text-slate-700 truncate max-w-[200px]">
              <FileText className="w-3.5 h-3.5 text-brand-800 shrink-0" />
              <span className="truncate">{currentFileName}</span>
            </div>
            <div className="flex items-center gap-1 text-brand-800">
              <Loader2 className="w-3 h-3 animate-spin" />
              <span>{statusMessage}</span>
            </div>
          </div>

          <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
            <div
              className="bg-brand-800 h-full transition-all duration-300 rounded-full"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {/* Post-Upload Simple Explanation Card (User Requirement) */}
      {explanationText && (
        <div className="p-3.5 bg-brand-50/70 border border-brand-200 rounded-xl text-xs text-brand-950 space-y-1.5 animate-in fade-in">
          <div className="flex items-center gap-1.5 font-bold text-brand-900 text-xs">
            <Info className="w-4 h-4 text-brand-800 shrink-0" />
            <span>Document Analysis &amp; Simple Summary</span>
          </div>
          <p className="leading-relaxed font-normal text-slate-700">
            {explanationText}
          </p>
        </div>
      )}

      {uploadError && (
        <div className="flex items-center gap-2 p-2.5 rounded-xl bg-rose-50 border border-rose-100 text-rose-700 text-xs">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{uploadError}</span>
        </div>
      )}
    </div>
  );
}
