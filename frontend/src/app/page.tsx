'use client';

import React, { useState, useEffect } from 'react';
import Header from '@/components/Header';
import BiomarkerTrendCard from '@/components/BiomarkerTrendCard';
import UploadDropzone from '@/components/UploadDropzone';
import VisitQRModal from '@/components/VisitQRModal';
import ProveItPdfViewer, { BBoxData } from '@/components/ProveItPdfViewer';
import { CheckCircle2, QrCode, Globe, Sparkles, AlertCircle, X, Eye, FileText, Check, Loader2 } from 'lucide-react';
import clsx from 'clsx';

interface HomeSummaryData {
  headline: string;
  summary: string;
  status_color: 'brand' | 'amber' | 'rose';
  vitals: { bp: string; hr: number; spo2: number };
  flagged_biomarkers: string[];
}

interface ProveItModalState {
  isOpen: boolean;
  biomarkerName: string;
  reportTitle: string;
  bbox: BBoxData;
}

export default function HomePage() {
  const [isQRModalOpen, setIsQRModalOpen] = useState(false);
  const [isLangModalOpen, setIsLangModalOpen] = useState(false);
  const [summaryData, setSummaryData] = useState<HomeSummaryData | null>(null);
  const [loadingSummary, setLoadingSummary] = useState(true);

  // Multi-Language State
  const [patientLanguages, setPatientLanguages] = useState<string[]>(['English', 'Spanish', 'Hindi', 'French']);
  const [currentLanguage, setCurrentLanguage] = useState<string>('English');
  const [translatedHeadline, setTranslatedHeadline] = useState<string | null>(null);
  const [translatedSummary, setTranslatedSummary] = useState<string | null>(null);
  const [translating, setTranslating] = useState(false);

  // Pop-up modal state for "Prove It" action pill
  const [proveItModal, setProveItModal] = useState<ProveItModalState>({
    isOpen: false,
    biomarkerName: '',
    reportTitle: '',
    bbox: { page: 7, x0: 45, top: 360, x1: 540, bottom: 375 },
  });

  const hba1cData = [
    { date: 'Jun 2023', value: 5.6 },
    { date: 'Aug 2023', value: 5.65 },
    { date: 'Sep 2023', value: 5.62 },
    { date: 'Oct 2023', value: 5.72 },
    { date: 'Nov 2023', value: 5.68 },
    { date: 'Dec 2023', value: 5.8 },
  ];

  const bloodSugarData = [
    { date: 'Jun 2023', value: 96 },
    { date: 'Aug 2023', value: 94 },
    { date: 'Sep 2023', value: 95 },
    { date: 'Oct 2023', value: 92 },
    { date: 'Nov 2023', value: 95 },
    { date: 'Dec 2023', value: 92 },
  ];

  useEffect(() => {
    fetchHomeSummary();
    fetchPatientLanguages();
  }, []);

  const fetchPatientLanguages = async () => {
    try {
      const res = await fetch('/api/patients/patient_001');
      if (res.ok) {
        const data = await res.json();
        if (data.preferred_languages && Array.isArray(data.preferred_languages)) {
          setPatientLanguages(data.preferred_languages);
        }
      }
    } catch (e) {
      console.error('Failed to load patient languages:', e);
    }
  };

  const fetchHomeSummary = async () => {
    setLoadingSummary(true);
    try {
      const res = await fetch('/api/patients/patient_001/home-summary');
      if (res.ok) {
        const data = await res.json();
        setSummaryData(data);
        setTranslatedHeadline(null);
        setTranslatedSummary(null);
        setCurrentLanguage('English');
      }
    } catch (e) {
      console.error('Failed to fetch home summary:', e);
    } finally {
      setLoadingSummary(false);
    }
  };

  const selectLanguage = async (targetLang: string) => {
    setCurrentLanguage(targetLang);
    setIsLangModalOpen(false);

    if (targetLang === 'English' || !summaryData) {
      setTranslatedHeadline(null);
      setTranslatedSummary(null);
      return;
    }

    setTranslating(true);
    try {
      // Call live AI translation API endpoint
      const [resH, resS] = await Promise.all([
        fetch('/api/translate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: summaryData.headline, target_language: targetLang }),
        }),
        fetch('/api/translate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: summaryData.summary, target_language: targetLang }),
        }),
      ]);

      if (resH.ok && resS.ok) {
        const dataH = await resH.json();
        const dataS = await resS.json();
        setTranslatedHeadline(dataH.translated_text);
        setTranslatedSummary(dataS.translated_text);
      }
    } catch (e) {
      console.error('Translation error:', e);
    } finally {
      setTranslating(false);
    }
  };

  const openProveItModal = (biomarkerName: string, reportTitle: string, bbox: BBoxData) => {
    setProveItModal({
      isOpen: true,
      biomarkerName,
      reportTitle,
      bbox,
    });
  };

  return (
    <div className="flex-1 flex flex-col bg-slate-50/50">
      <Header />

      <div className="p-4 space-y-5">
        {/* DYNAMIC Health Summary Status Card */}
        <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div
                className={clsx(
                  'w-7 h-7 rounded-full flex items-center justify-center border',
                  summaryData?.status_color === 'amber'
                    ? 'bg-amber-50 text-amber-700 border-amber-200'
                    : 'bg-brand-50 text-brand-800 border-brand-200'
                )}
              >
                {summaryData?.status_color === 'amber' ? (
                  <AlertCircle className="w-4 h-4" />
                ) : (
                  <CheckCircle2 className="w-4 h-4" />
                )}
              </div>
              <h2 className="font-bold text-lg text-slate-900">
                {translating
                  ? 'Translating...'
                  : translatedHeadline ||
                    (loadingSummary
                      ? 'Analyzing Health Summary...'
                      : summaryData?.headline || "You're doing great!")}
              </h2>
            </div>

            {currentLanguage !== 'English' && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-brand-50 text-brand-800 border border-brand-200">
                {currentLanguage}
              </span>
            )}
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">
            {translating ? (
              <span className="inline-flex items-center gap-1.5 text-brand-800 font-medium">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Translating health summary into {currentLanguage}...
              </span>
            ) : (
              translatedSummary ||
              (loadingSummary
                ? 'Fetching latest vitals and lab report analysis...'
                : summaryData?.summary || 'Your latest vitals are well within healthy range.')
            )}
          </p>

          <div className="space-y-2 pt-1">
            <button
              onClick={() => setIsQRModalOpen(true)}
              className="w-full py-3 px-4 bg-brand-800 hover:bg-brand-900 active:scale-[0.99] text-white font-semibold text-xs rounded-xl flex items-center justify-center gap-2 transition-all shadow-sm"
            >
              <QrCode className="w-4 h-4" />
              Generate Visit QR
            </button>

            {/* Language Selector Action */}
            <button
              onClick={() => setIsLangModalOpen(true)}
              className="w-full py-2.5 px-4 bg-white border border-slate-200 hover:border-slate-300 active:scale-[0.99] text-slate-700 font-medium text-xs rounded-xl flex items-center justify-center gap-2 transition-all"
            >
              <Globe className="w-4 h-4 text-slate-500" />
              <span>Language: <strong className="text-brand-800">{currentLanguage}</strong></span>
            </button>
          </div>
        </div>

        {/* Section: Biomarker Trends */}
        <div className="space-y-3">
          <h3 className="font-bold text-lg text-slate-900 tracking-tight">Biomarker Trends</h3>

          <div className="space-y-3">
            <BiomarkerTrendCard
              name="HbA1c Level"
              value="5.8"
              unit="%"
              data={hba1cData}
              onProveIt={() =>
                openProveItModal(
                  'HbA1c Level',
                  'Comprehensive Metabolic & Lipid Panel',
                  { page: 7, x0: 45, top: 360, x1: 540, bottom: 375 }
                )
              }
            />

            <BiomarkerTrendCard
              name="Fasting Blood Sugar"
              value="92"
              unit="mg/dL"
              data={bloodSugarData}
              onProveIt={() =>
                openProveItModal(
                  'Fasting Blood Sugar',
                  'Comprehensive Full Body Checkup',
                  { page: 6, x0: 45, top: 220, x1: 540, bottom: 235 }
                )
              }
            />
          </div>
        </div>

        {/* Upload Report Zone with Post-Upload Explanation */}
        <UploadDropzone
          onUploadSuccess={() => {
            fetchHomeSummary();
          }}
        />
      </div>

      {/* QR Modal */}
      <VisitQRModal
        isOpen={isQRModalOpen}
        onClose={() => setIsQRModalOpen(false)}
        patientId="patient_001"
      />

      {/* Home Language Selector Modal */}
      {isLangModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-5 max-w-sm w-full shadow-2xl space-y-4 animate-in fade-in zoom-in duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Globe className="w-5 h-5 text-brand-800" />
                <h3 className="font-bold text-base text-slate-900">Select Summary Language</h3>
              </div>
              <button
                onClick={() => setIsLangModalOpen(false)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-500">
              Languages configured in your Profile settings:
            </p>

            <div className="space-y-2">
              {patientLanguages.map((lang) => {
                const isSelected = currentLanguage === lang;
                return (
                  <div
                    key={lang}
                    onClick={() => selectLanguage(lang)}
                    className={clsx(
                      'p-3 rounded-xl border flex items-center justify-between text-xs font-semibold cursor-pointer transition-all',
                      isSelected
                        ? 'bg-brand-800 text-white border-brand-800 shadow-2xs'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    )}
                  >
                    <span>{lang}</span>
                    {isSelected && <Check className="w-4 h-4 text-white" />}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* "Prove It" Bounding Box Pop-up Modal */}
      {proveItModal.isOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-5 max-w-md w-full shadow-2xl space-y-4 max-h-[90vh] flex flex-col animate-in fade-in zoom-in duration-150">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-brand-800" />
                <div>
                  <h3 className="font-bold text-sm text-slate-900">Prove It: {proveItModal.biomarkerName}</h3>
                  <p className="text-[10px] text-slate-500">{proveItModal.reportTitle}</p>
                </div>
              </div>
              <button
                onClick={() => setProveItModal({ ...proveItModal, isOpen: false })}
                className="p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto">
              <ProveItPdfViewer
                reportTitle={proveItModal.reportTitle}
                sourceLab="Quest Diagnostics"
                targetBbox={proveItModal.bbox}
                selectedBiomarkerName={proveItModal.biomarkerName}
                pageCount={18}
              />
            </div>

            <button
              onClick={() => setProveItModal({ ...proveItModal, isOpen: false })}
              className="w-full py-2.5 px-4 bg-brand-800 hover:bg-brand-900 text-white font-semibold text-xs rounded-xl transition-colors"
            >
              Close Document Proof
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
