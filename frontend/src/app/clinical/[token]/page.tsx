'use client';

import React, { useState, useEffect } from 'react';
import Header from '@/components/Header';
import ProveItPdfViewer, { BBoxData } from '@/components/ProveItPdfViewer';
import { 
  AlertTriangle, 
  TrendingDown, 
  Minus, 
  FlaskConical, 
  FileEdit, 
  FileSpreadsheet, 
  Clock, 
  Calendar,
  AlertCircle,
  ExternalLink,
  ShieldAlert
} from 'lucide-react';
import clsx from 'clsx';

interface BiomarkerDelta {
  name: string;
  current_value: string;
  previous_value: string;
  unit: string;
  change_pct?: number;
  trend_status?: 'HIGH' | 'LOW' | 'IMPROVED' | 'STABLE';
  warning_note?: string;
  report_id?: string;
  report_title?: string;
  bbox?: BBoxData;
}

interface ClinicalData {
  patient: {
    name: string;
    patient_code: string;
    age: number;
    gender: string;
    vitals: { bp: string; hr: number; spo2: number };
    photo_url: string;
  };
  timeline: {
    report_id: string;
    date: string;
    title: string;
    category: string;
    status: string;
  }[];
  what_changed: BiomarkerDelta[];
}

export default function ClinicalViewPage({ params }: { params: { token: string } }) {
  const { token } = params;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<ClinicalData | null>(null);
  const [selectedBiomarker, setSelectedBiomarker] = useState<BiomarkerDelta | null>(null);

  useEffect(() => {
    fetchClinicalBundle();
  }, [token]);

  const fetchClinicalBundle = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/clinical/${token}`);
      if (!res.ok) {
        if (res.status === 401) {
          throw new Error('This Doctor Visit session has expired or is invalid. Please request a new QR code.');
        }
        throw new Error('Failed to load clinical record.');
      }
      const clinicalBundle = await res.json();
      setData(clinicalBundle);

      // Default select the first biomarker (Creatinine with high alert)
      if (clinicalBundle.what_changed && clinicalBundle.what_changed.length > 0) {
        setSelectedBiomarker(clinicalBundle.what_changed[0]);
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Session error');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-[500px] p-6 text-center">
        <div className="w-10 h-10 border-4 border-brand-800 border-t-transparent rounded-full animate-spin mb-3" />
        <p className="text-xs font-semibold text-slate-600">Verifying Doctor Clinical Token...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex-1 flex flex-col bg-slate-50">
        <Header doctorMode={true} showMenu={false} />
        <div className="p-6 flex-1 flex flex-col items-center justify-center text-center max-w-sm mx-auto space-y-4">
          <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-bold text-slate-900">Access Restricted</h2>
          <p className="text-xs text-slate-600 leading-relaxed">{error}</p>
          <div className="text-[11px] text-slate-400 bg-white p-3 rounded-xl border border-slate-200 w-full">
            Token: <span className="font-mono">{token}</span>
          </div>
        </div>
      </div>
    );
  }

  const { patient, timeline, what_changed } = data;

  return (
    <div className="flex-1 flex flex-col bg-slate-50/50 pb-8">
      {/* Doctor Header with Doctor Avatar (Mockup Image 5) */}
      <Header doctorMode={true} showMenu={true} />

      <div className="p-4 space-y-4 max-w-lg mx-auto w-full">
        {/* 1. Patient Demographics & Identity Card */}
        <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-brand-700/20 shadow-xs shrink-0 bg-slate-100">
              <img
                src={patient.photo_url || "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=160"}
                alt={patient.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="space-y-1">
              <h1 className="text-2xl font-black text-slate-900 tracking-tight leading-tight">
                {patient.name}
              </h1>
              <p className="text-xs font-semibold text-slate-500">
                ID: {patient.patient_code} &nbsp;•&nbsp; {patient.age} YRS &nbsp;•&nbsp; {patient.gender}
              </p>
            </div>
          </div>

          {/* Vitals Grid */}
          <div className="grid grid-cols-3 gap-2.5 pt-1">
            <div className="bg-slate-50 border border-slate-200/70 rounded-2xl p-2.5 text-left">
              <span className="text-[10px] font-semibold text-slate-500 block">BP (mmHg)</span>
              <span className="text-lg font-black text-slate-900 tracking-tight">{patient.vitals.bp}</span>
            </div>
            <div className="bg-slate-50 border border-slate-200/70 rounded-2xl p-2.5 text-left">
              <span className="text-[10px] font-semibold text-slate-500 block">HR (bpm)</span>
              <span className="text-lg font-black text-slate-900 tracking-tight">{patient.vitals.hr}</span>
            </div>
            <div className="bg-slate-50 border border-slate-200/70 rounded-2xl p-2.5 text-left">
              <span className="text-[10px] font-semibold text-slate-500 block">SpO2 (%)</span>
              <span className="text-lg font-black text-slate-900 tracking-tight">{patient.vitals.spo2}</span>
            </div>
          </div>

          {/* Clinical Timeline */}
          <div className="pt-2 border-t border-slate-100 space-y-2">
            <span className="text-[10px] font-bold text-slate-500 tracking-wider uppercase block">
              Clinical Timeline
            </span>

            <div className="flex items-center justify-between px-2 pt-1">
              {timeline.map((item, idx) => (
                <div key={idx} className="flex flex-col items-center text-center space-y-1">
                  <span className="text-[10px] text-slate-400 font-medium">{item.date}</span>
                  <div
                    className={clsx(
                      'w-3.5 h-3.5 rounded-full border-2',
                      idx === timeline.length - 1
                        ? 'bg-brand-800 border-brand-800 ring-4 ring-brand-100'
                        : 'bg-slate-300 border-slate-300'
                    )}
                  />
                  <span
                    className={clsx(
                      'text-[10px] font-semibold max-w-[90px] truncate',
                      idx === timeline.length - 1 ? 'text-brand-900 font-bold' : 'text-slate-500'
                    )}
                  >
                    {item.title}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 2. Action Buttons (Render as visibly disabled per Section 2 & 6.5) */}
        <div className="grid grid-cols-2 gap-2">
          <button
            disabled
            title="Disabled in view-only clinical mode"
            className="py-2.5 px-3 bg-brand-800/60 text-white/90 text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 cursor-not-allowed opacity-90 shadow-2xs"
          >
            <FlaskConical className="w-3.5 h-3.5" />
            Order Labs
          </button>
          <button
            disabled
            title="Disabled in view-only clinical mode"
            className="py-2.5 px-3 bg-white border border-slate-200 text-slate-400 text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 cursor-not-allowed"
          >
            <FileEdit className="w-3.5 h-3.5" />
            Add Note
          </button>
        </div>
        <button
          disabled
          title="Disabled in view-only clinical mode"
          className="w-full py-2.5 px-3 bg-white border border-slate-200 text-slate-400 text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 cursor-not-allowed"
        >
          <FileSpreadsheet className="w-3.5 h-3.5" />
          Update Prescription
        </button>

        {/* 3. "What Changed: Biomarkers" Delta Cards (Mockup Image 5) */}
        <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-base text-slate-900 tracking-tight">
              What Changed: Biomarkers
            </h3>
            <span className="text-[11px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
              Last 90 Days
            </span>
          </div>

          <div className="space-y-3">
            {what_changed.map((delta, idx) => {
              const isSelected = selectedBiomarker?.name === delta.name;

              return (
                <div
                  key={idx}
                  onClick={() => setSelectedBiomarker(delta)}
                  className={clsx(
                    'p-4 rounded-2xl border transition-all cursor-pointer space-y-2',
                    isSelected
                      ? 'border-brand-700 bg-brand-50/20 ring-2 ring-brand-700/20 shadow-xs'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  )}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-2.5">
                      {delta.trend_status === 'HIGH' && (
                        <div className="p-1 rounded-lg bg-rose-50 text-rose-600 mt-0.5">
                          <AlertTriangle className="w-4 h-4" />
                        </div>
                      )}
                      {delta.trend_status === 'IMPROVED' && (
                        <div className="p-1 rounded-lg bg-indigo-50 text-indigo-600 mt-0.5">
                          <TrendingDown className="w-4 h-4" />
                        </div>
                      )}
                      {delta.trend_status === 'STABLE' && (
                        <div className="p-1 rounded-lg bg-slate-100 text-slate-500 mt-0.5">
                          <Minus className="w-4 h-4" />
                        </div>
                      )}

                      <div>
                        <h4 className="font-bold text-sm text-slate-900">{delta.name}</h4>
                        <p className="text-xs text-slate-500">
                          Current: <span className="font-semibold text-slate-800">{delta.current_value} {delta.unit}</span>
                          &nbsp;|&nbsp;
                          Prev: <span className="font-medium">{delta.previous_value} {delta.unit}</span>
                        </p>
                      </div>
                    </div>

                    {/* Trend Badge */}
                    {delta.trend_status === 'HIGH' && (
                      <span className="px-2.5 py-1 rounded-lg text-[10px] font-black bg-rose-700 text-white shadow-2xs">
                        +{delta.change_pct}% (HIGH)
                      </span>
                    )}
                    {delta.trend_status === 'IMPROVED' && (
                      <span className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-slate-200 text-slate-800">
                        {delta.change_pct}% (IMPROVED)
                      </span>
                    )}
                    {delta.trend_status === 'STABLE' && (
                      <span className="px-2.5 py-1 rounded-lg text-[10px] font-semibold text-slate-600">
                        +{delta.change_pct}% (STABLE)
                      </span>
                    )}
                  </div>

                  {/* Warning Pill */}
                  {delta.warning_note && (
                    <div className="flex items-center gap-1.5 text-[11px] font-medium text-rose-600 pl-8">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{delta.warning_note}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* 4. Split-Screen / Inline "Prove It" PDF Viewer */}
        {selectedBiomarker && (
          <div className="space-y-2">
            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Grounded Proof Document
              </span>
              <span className="text-[11px] text-brand-800 font-semibold">
                Highlighting {selectedBiomarker.name}
              </span>
            </div>

            <ProveItPdfViewer
              reportTitle={selectedBiomarker.report_title || "Quest Diagnostics Report"}
              sourceLab="Quest Diagnostics"
              targetBbox={selectedBiomarker.bbox || { page: 11, x0: 45, top: 460, x1: 550, bottom: 500 }}
              selectedBiomarkerName={selectedBiomarker.name}
              pageCount={18}
            />
          </div>
        )}
      </div>
    </div>
  );
}
