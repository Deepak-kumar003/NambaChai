'use client';

import React, { useState, useEffect } from 'react';
import Header from '@/components/Header';
import { Bot, FileText, Heart, Activity, CheckCircle2, ChevronRight, X } from 'lucide-react';
import clsx from 'clsx';

interface ReportItem {
  id: string;
  title: string;
  source_lab: string;
  category: string;
  date: string;
  overall_status: 'Healthy' | 'Monitor' | 'Attention';
  biomarkers?: any[];
}

export default function RecordsPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedReport, setSelectedReport] = useState<ReportItem | null>(null);
  const [analyzeNotice, setAnalyzeNotice] = useState(false);

  const categories = ['All', 'Labs', 'Imaging', 'Consultations'];

  // Seeded mock reports matching Mockup Image 2
  const reportsList: ReportItem[] = [
    {
      id: 'rep_1',
      title: 'Comprehensive Metabolic Panel',
      source_lab: 'Dr. Emily Chen',
      category: 'Labs',
      date: 'Oct 12, 2023',
      overall_status: 'Healthy',
      biomarkers: [
        { name: 'Glucose', value: '95', unit: 'mg/dL', reference_range: '65-99', status: 'normal' },
        { name: 'BUN', value: '18', unit: 'mg/dL', reference_range: '6-20', status: 'normal' },
        { name: 'Sodium', value: '139', unit: 'mmol/L', reference_range: '134-144', status: 'normal' },
        { name: 'Potassium', value: '4.2', unit: 'mmol/L', reference_range: '3.5-5.2', status: 'normal' },
      ],
    },
    {
      id: 'rep_2',
      title: 'Lipid Profile',
      source_lab: 'Dr. Emily Chen',
      category: 'Labs',
      date: 'Sep 05, 2023',
      overall_status: 'Monitor',
      biomarkers: [
        { name: 'Total Cholesterol', value: '184', unit: 'mg/dL', reference_range: '< 200', status: 'normal' },
        { name: 'Triglycerides', value: '74', unit: 'mg/dL', reference_range: '< 150', status: 'normal' },
        { name: 'HDL Cholesterol', value: '36', unit: 'mg/dL', reference_range: '40-60', status: 'low' },
        { name: 'LDL Cholesterol', value: '133', unit: 'mg/dL', reference_range: '< 100', status: 'high' },
      ],
    },
    {
      id: 'rep_3',
      title: 'Cardiac Stress Test',
      source_lab: 'Cardiology Associates',
      category: 'Imaging',
      date: 'Aug 22, 2023',
      overall_status: 'Healthy',
      biomarkers: [
        { name: 'Resting Heart Rate', value: '72', unit: 'bpm', reference_range: '60-100', status: 'normal' },
        { name: 'Max Heart Rate', value: '142', unit: 'bpm', reference_range: '130-160', status: 'normal' },
        { name: 'Target METs', value: '10.2', unit: 'METs', reference_range: '> 8.0', status: 'normal' },
      ],
    },
  ];

  const filteredReports = reportsList.filter((r) => {
    if (selectedCategory === 'All') return true;
    return r.category.toLowerCase() === selectedCategory.toLowerCase();
  });

  const getStatusBadge = (status: ReportItem['overall_status']) => {
    switch (status) {
      case 'Healthy':
        return (
          <span className="inline-block px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            Healthy
          </span>
        );
      case 'Monitor':
        return (
          <span className="inline-block px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
            Monitor
          </span>
        );
      case 'Attention':
        return (
          <span className="inline-block px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">
            Attention
          </span>
        );
    }
  };

  const getIcon = (category: string) => {
    if (category === 'Imaging') {
      return (
        <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
          <Heart className="w-5 h-5" />
        </div>
      );
    }
    return (
      <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
        <FileText className="w-5 h-5" />
      </div>
    );
  };

  return (
    <div className="flex-1 flex flex-col bg-slate-50/50">
      <Header />

      <div className="p-4 space-y-5">
        {/* Page Title & Subtitle */}
        <div className="space-y-1">
          <h1 className="text-3xl font-black text-brand-800 tracking-tight">Health Records</h1>
          <p className="text-xs text-slate-600">Manage and analyze your clinical history.</p>
        </div>

        {/* Analyze a Report CTA (Mockup Image 2) */}
        <button
          onClick={() => {
            setAnalyzeNotice(true);
            setTimeout(() => setAnalyzeNotice(false), 3000);
          }}
          className="w-full py-3.5 px-4 bg-brand-800 hover:bg-brand-900 active:scale-[0.99] text-white font-semibold text-sm rounded-2xl flex items-center justify-center gap-2 transition-all shadow-sm"
        >
          <Bot className="w-5 h-5" />
          Analyze a Report
        </button>

        {analyzeNotice && (
          <div className="p-3 bg-brand-50 border border-brand-200 rounded-xl text-xs text-brand-900 animate-in fade-in flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-brand-700 shrink-0" />
            <span>Switch to the Home tab to upload and extract your lab PDF!</span>
          </div>
        )}

        {/* Filter Chips (All / Labs / Imaging / Consultations) */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={clsx(
                  'px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all border',
                  isSelected
                    ? 'bg-brand-800 text-white border-brand-800 shadow-2xs'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                )}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Latest Reports List */}
        <div className="space-y-3">
          <h3 className="font-bold text-lg text-slate-900 tracking-tight">Latest Reports</h3>

          <div className="space-y-3">
            {filteredReports.map((report) => (
              <div
                key={report.id}
                className="bg-white rounded-2xl p-4 border border-slate-100 shadow-xs space-y-3 hover:border-slate-200 transition-colors"
              >
                <div className="flex items-start gap-3">
                  {getIcon(report.category)}
                  <div className="flex-1 min-w-0 space-y-1">
                    <h4 className="font-bold text-sm text-slate-900 truncate">{report.title}</h4>
                    <p className="text-xs text-slate-500">
                      {report.source_lab} • {report.date}
                    </p>
                    <div className="pt-0.5">{getStatusBadge(report.overall_status)}</div>
                  </div>
                </div>

                <button
                  onClick={() => setSelectedReport(report)}
                  className="w-full py-2 px-3 rounded-xl border border-slate-200 hover:border-brand-700 hover:bg-brand-50/50 text-brand-800 font-semibold text-xs transition-colors"
                >
                  View Details
                </button>
              </div>
            ))}

            {filteredReports.length === 0 && (
              <div className="text-center py-8 bg-white rounded-2xl border border-slate-100 text-slate-400 text-xs">
                No reports found in this category.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Details Modal */}
      {selectedReport && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-5 max-w-sm w-full shadow-2xl space-y-4 max-h-[85vh] flex flex-col">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-bold text-base text-slate-900">{selectedReport.title}</h3>
                <p className="text-xs text-slate-500">
                  {selectedReport.source_lab} • {selectedReport.date}
                </p>
              </div>
              <button
                onClick={() => setSelectedReport(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-full"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2 pr-1">
              <h5 className="text-xs font-semibold text-slate-700 uppercase tracking-wider">
                Biomarkers &amp; Lab Values
              </h5>
              {selectedReport.biomarkers?.map((b: any, idx: number) => (
                <div
                  key={idx}
                  className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs"
                >
                  <div>
                    <span className="font-semibold text-slate-800 block">{b.name}</span>
                    <span className="text-[10px] text-slate-400">Ref: {b.reference_range}</span>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-slate-900">
                      {b.value} {b.unit}
                    </span>
                    <span
                      className={clsx(
                        'block text-[10px] font-medium capitalize',
                        b.status === 'normal' ? 'text-emerald-600' : 'text-rose-600'
                      )}
                    >
                      {b.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={() => setSelectedReport(null)}
              className="w-full py-2.5 px-4 bg-brand-800 hover:bg-brand-900 text-white font-semibold text-xs rounded-xl transition-colors"
            >
              Close Details
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
