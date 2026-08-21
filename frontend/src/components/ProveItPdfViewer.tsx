'use client';

import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink, ZoomIn, ZoomOut, CheckCircle2 } from 'lucide-react';

export interface BBoxData {
  page: number;
  x0: number;
  top: number;
  x1: number;
  bottom: number;
}

interface ProveItPdfViewerProps {
  reportTitle?: string;
  sourceLab?: string;
  targetBbox?: BBoxData | null;
  selectedBiomarkerName?: string;
  pageCount?: number;
}

export default function ProveItPdfViewer({
  reportTitle = "Quest Diagnostics Report",
  sourceLab = "Quest Diagnostics",
  targetBbox = { page: 11, x0: 45, top: 460, x1: 550, bottom: 500 },
  selectedBiomarkerName = "Creatinine, Serum",
  pageCount = 18
}: ProveItPdfViewerProps) {
  const [currentPage, setCurrentPage] = useState<number>(targetBbox?.page || 11);
  const [zoom, setZoom] = useState<number>(100);

  // Auto-jump to biomarker's target page whenever targetBbox changes
  useEffect(() => {
    if (targetBbox?.page) {
      setCurrentPage(targetBbox.page);
    }
  }, [targetBbox]);

  const handlePrevPage = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1);
  };

  const handleNextPage = () => {
    if (currentPage < pageCount) setCurrentPage(currentPage + 1);
  };

  // Convert bounding box points (based on standard 612x792 pt page) to percentages
  const getBBoxStyle = (bbox: BBoxData) => {
    const pageWidth = 612;
    const pageHeight = 792;

    const left = (bbox.x0 / pageWidth) * 100;
    const top = (bbox.top / pageHeight) * 100;
    const width = ((bbox.x1 - bbox.x0) / pageWidth) * 100;
    const height = Math.max(((bbox.bottom - bbox.top) / pageHeight) * 100, 4);

    return {
      left: `${left}%`,
      top: `${top}%`,
      width: `${Math.min(width, 92)}%`,
      height: `${height}%`,
    };
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
      {/* Viewer Header */}
      <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-brand-800 animate-ping" />
            {reportTitle}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Page navigation */}
          <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-lg px-2 py-0.5 text-xs text-slate-600 shadow-2xs">
            <button
              onClick={handlePrevPage}
              disabled={currentPage <= 1}
              className="hover:text-slate-900 disabled:opacity-30"
              aria-label="Previous Page"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <span className="font-semibold text-[11px] px-1">
              Page {currentPage} of {pageCount}
            </span>
            <button
              onClick={handleNextPage}
              disabled={currentPage >= pageCount}
              className="hover:text-slate-900 disabled:opacity-30"
              aria-label="Next Page"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            className="p-1 text-slate-400 hover:text-slate-600 rounded-md"
            title="Open in new window"
          >
            <ExternalLink className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* PDF Canvas Viewport with Bounding Box Overlay */}
      <div className="relative bg-slate-100/70 p-4 min-h-[380px] flex items-center justify-center overflow-auto">
        {/* Rendered Lab Document Sheet (Simulated High-Fidelity Canvas matching Mockup Image 5) */}
        <div className="relative w-full max-w-[420px] bg-white rounded-lg shadow-md border border-slate-300 p-5 font-mono text-[11px] leading-relaxed text-slate-800 min-h-[460px] flex flex-col justify-between">
          
          {/* Page Header */}
          <div className="border-b border-slate-200 pb-3 space-y-1">
            <div className="text-center font-bold text-xs tracking-wider text-slate-900 uppercase">
              {currentPage === 11 || currentPage === 1 ? "COMPREHENSIVE METABOLIC PANEL" : "LABORATORY REPORT"}
            </div>
            <div className="text-[10px] text-center text-slate-500">
              Collected: 11/05/2023 08:15 AM | Reported: 11/05/2023 09:21 PM
            </div>
            <div className="text-[9px] text-slate-400 flex justify-between pt-1">
              <span>Patient: Eleanor Vance (HG-8492-F)</span>
              <span>Lab: {sourceLab}</span>
            </div>
          </div>

          {/* Tabular Content for Page 11 (Creatinine & Kidney Panel) */}
          <div className="relative flex-1 py-3 space-y-2">
            <div className="grid grid-cols-12 font-bold text-[10px] text-slate-500 border-b border-slate-200 pb-1">
              <span className="col-span-5">Test</span>
              <span className="col-span-3 text-right">Result Flag</span>
              <span className="col-span-4 text-right">Ref Range</span>
            </div>

            {currentPage === 11 ? (
              <div className="space-y-2 pt-1 text-[11px]">
                <div className="grid grid-cols-12 items-center">
                  <span className="col-span-5">Glucose</span>
                  <span className="col-span-3 text-right font-semibold">95</span>
                  <span className="col-span-4 text-right text-slate-500">65-99 mg/dL</span>
                </div>
                <div className="grid grid-cols-12 items-center">
                  <span className="col-span-5">BUN</span>
                  <span className="col-span-3 text-right font-semibold">18</span>
                  <span className="col-span-4 text-right text-slate-500">6-20 mg/dL</span>
                </div>

                {/* Creatinine Row */}
                <div className="grid grid-cols-12 items-center text-rose-700 font-bold bg-rose-50/40 p-1 -mx-1 rounded">
                  <span className="col-span-5">Creatinine, Serum</span>
                  <span className="col-span-3 text-right">1.8 &nbsp;H</span>
                  <span className="col-span-4 text-right text-slate-600 font-normal">0.5-1.1 mg/dL</span>
                </div>

                <div className="grid grid-cols-12 items-center">
                  <span className="col-span-5">eGFR</span>
                  <span className="col-span-3 text-right text-rose-600 font-semibold">38 &nbsp;L</span>
                  <span className="col-span-4 text-right text-slate-500">&gt;59 mL/min</span>
                </div>
                <div className="grid grid-cols-12 items-center">
                  <span className="col-span-5">Sodium</span>
                  <span className="col-span-3 text-right font-semibold">139</span>
                  <span className="col-span-4 text-right text-slate-500">134-144 mmol/L</span>
                </div>
                <div className="grid grid-cols-12 items-center">
                  <span className="col-span-5">Potassium</span>
                  <span className="col-span-3 text-right font-semibold">4.2</span>
                  <span className="col-span-4 text-right text-slate-500">3.5-5.2 mmol/L</span>
                </div>
              </div>
            ) : currentPage === 9 ? (
              /* Page 9: Lipid Profile */
              <div className="space-y-2 pt-1 text-[11px]">
                <div className="grid grid-cols-12 items-center">
                  <span className="col-span-5">Total Cholesterol</span>
                  <span className="col-span-3 text-right font-semibold">184</span>
                  <span className="col-span-4 text-right text-slate-500">&lt;200 mg/dL</span>
                </div>
                <div className="grid grid-cols-12 items-center">
                  <span className="col-span-5">Triglycerides</span>
                  <span className="col-span-3 text-right font-semibold">74</span>
                  <span className="col-span-4 text-right text-slate-500">&lt;150 mg/dL</span>
                </div>
                <div className="grid grid-cols-12 items-center text-rose-700 font-bold bg-rose-50/40 p-1 -mx-1 rounded">
                  <span className="col-span-5">LDL Cholesterol</span>
                  <span className="col-span-3 text-right">110 &nbsp;H</span>
                  <span className="col-span-4 text-right text-slate-600 font-normal">&lt;100 mg/dL</span>
                </div>
                <div className="grid grid-cols-12 items-center">
                  <span className="col-span-5">HDL Cholesterol</span>
                  <span className="col-span-3 text-right font-semibold">36 &nbsp;L</span>
                  <span className="col-span-4 text-right text-slate-500">40-60 mg/dL</span>
                </div>
              </div>
            ) : currentPage === 7 ? (
              /* Page 7: HbA1c */
              <div className="space-y-2 pt-1 text-[11px]">
                <div className="grid grid-cols-12 items-center font-bold bg-brand-50/50 p-1 -mx-1 rounded">
                  <span className="col-span-5">Hemoglobin A1c</span>
                  <span className="col-span-3 text-right">5.8</span>
                  <span className="col-span-4 text-right text-slate-600 font-normal">4.0 - 6.0 %</span>
                </div>
                <div className="grid grid-cols-12 items-center">
                  <span className="col-span-5">Average Glucose</span>
                  <span className="col-span-3 text-right font-semibold">120</span>
                  <span className="col-span-4 text-right text-slate-500">90-120 mg/dL</span>
                </div>
              </div>
            ) : (
              <div className="py-8 text-center text-slate-400 italic text-xs">
                General laboratory parameters and clinical reference values.
              </div>
            )}

            {/* Note block at bottom */}
            <div className="mt-4 pt-3 border-t border-slate-100 text-[9px] text-slate-500 leading-normal">
              Note: Decreased eGFR and elevated Creatinine indicate declining renal function. Correlate clinically.
            </div>

            {/* SECTION 4.4 PROVE IT CSS BOUNDING BOX OVERLAY LAYER */}
            {targetBbox && targetBbox.page === currentPage && (
              <div
                style={getBBoxStyle(targetBbox)}
                className="absolute z-20 border-2 border-rose-500 bg-rose-400/20 rounded-xs pointer-events-none transition-all duration-300 shadow-[0_0_8px_rgba(244,63,94,0.4)]"
              >
                <div className="absolute -top-4 right-0 bg-rose-600 text-white text-[9px] font-sans font-bold px-1.5 py-0.5 rounded shadow-sm flex items-center gap-1">
                  <CheckCircle2 className="w-2.5 h-2.5" />
                  <span>Ground Truth #{currentPage}</span>
                </div>
              </div>
            )}
          </div>

          {/* Footer watermark & page index */}
          <div className="border-t border-slate-100 pt-2 flex justify-between items-center text-[9px] text-slate-400">
            <span>HealthGraph AI Proof Layer</span>
            <span>Page {currentPage} of {pageCount}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
