'use client';

import React, { useState, useEffect } from 'react';
import Header from '@/components/Header';
import { Globe, Lock, HelpCircle, ChevronRight, CheckCircle2, X, Check } from 'lucide-react';
import clsx from 'clsx';

type PreferenceLevel = 'Simplified' | 'Balanced' | 'Clinical';

const ALL_LANGUAGES = [
  'English',
  'Spanish',
  'Hindi',
  'French',
  'German',
  'Mandarin',
  'Tamil',
  'Arabic',
  'Portuguese',
];

export default function ProfilePage() {
  const [preference, setPreference] = useState<PreferenceLevel>('Balanced');
  const [userLanguages, setUserLanguages] = useState<string[]>(['English', 'Spanish', 'Hindi', 'French']);
  const [isLangModalOpen, setIsLangModalOpen] = useState(false);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);

  useEffect(() => {
    fetchProfileData();
  }, []);

  const fetchProfileData = async () => {
    try {
      const res = await fetch('/api/patients/patient_001');
      if (res.ok) {
        const data = await res.json();
        if (data.ai_preference) {
          setPreference(data.ai_preference);
        }
        if (data.preferred_languages && Array.isArray(data.preferred_languages)) {
          setUserLanguages(data.preferred_languages);
        }
      }
    } catch (e) {
      console.error('Failed to load patient profile:', e);
    }
  };

  const handlePreferenceChange = async (newPref: PreferenceLevel) => {
    setPreference(newPref);
    try {
      const res = await fetch('/api/patients/patient_001/preference', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ai_preference: newPref }),
      });

      if (res.ok) {
        setSaveNotice(`AI Explanation Preference updated to "${newPref}". AI Chat will now give detailed ${newPref.toLowerCase()} medical explanations.`);
        setTimeout(() => setSaveNotice(null), 4000);
      }
    } catch (e) {
      console.error('Failed to update preference:', e);
    }
  };

  const toggleLanguage = async (lang: string) => {
    let updated: string[];
    if (userLanguages.includes(lang)) {
      if (userLanguages.length <= 1) return;
      updated = userLanguages.filter((l) => l !== lang);
    } else {
      updated = [...userLanguages, lang];
    }
    setUserLanguages(updated);

    try {
      await fetch('/api/patients/patient_001/languages', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ preferred_languages: updated }),
      });
    } catch (e) {
      console.error('Failed to save languages:', e);
    }
  };

  const prefOptions: PreferenceLevel[] = ['Simplified', 'Balanced', 'Clinical'];

  // Calculate track fill width matching node centers perfectly
  const getFillWidth = () => {
    if (preference === 'Simplified') return '0%';
    if (preference === 'Balanced') return '50%';
    return '100%';
  };

  return (
    <div className="flex-1 flex flex-col bg-slate-50/50">
      <Header />

      <div className="p-4 space-y-5">
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">Profile Settings</h1>

        {/* Patient Identity Card */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs text-center space-y-4">
          <div className="w-24 h-24 rounded-3xl overflow-hidden border-2 border-brand-700/20 shadow-xs mx-auto bg-slate-100">
            <img
              src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=240"
              alt="Eleanor Vance"
              className="w-full h-full object-cover"
            />
          </div>

          <div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">Eleanor Vance</h2>
            <p className="text-xs font-semibold text-slate-500 mt-0.5">Patient ID: HG-8492-F</p>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-3 border-t border-slate-100">
            <div>
              <span className="text-[11px] font-semibold text-slate-400 block">Age</span>
              <span className="text-xl font-black text-slate-900">68</span>
            </div>
            <div className="border-l border-slate-100 pl-4">
              <span className="text-[11px] font-semibold text-slate-400 block">Gender</span>
              <span className="text-xl font-black text-slate-900">F</span>
            </div>
          </div>
        </div>

        {/* AI Summary Preference Slider (Pixel-Perfect Pixel Track Matching Mockup Image 4) */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-5">
          <div>
            <h3 className="font-bold text-lg text-slate-900 tracking-tight">AI Summary Preference</h3>
            <p className="text-xs text-slate-500 leading-relaxed mt-1">
              Adjust the complexity of medical explanations provided by HealthGraph AI.
            </p>
          </div>

          {/* Pixel-perfect Slider Container */}
          <div className="space-y-4 pt-1">
            <div className="relative px-3 py-2 flex items-center justify-between">
              {/* Background grey track line */}
              <div className="absolute left-6 right-6 top-1/2 -translate-y-1/2 h-[3px] bg-slate-200 rounded-full z-0" />
              
              {/* Active teal fill line extending seamlessly from left node to active node */}
              <div
                className="absolute left-6 top-1/2 -translate-y-1/2 h-[3px] bg-brand-800 rounded-full z-0 transition-all duration-300 ease-out"
                style={{ width: `calc(${getFillWidth()} * 0.82)` }}
              />

              {/* 3 Step Node Buttons */}
              {prefOptions.map((opt, index) => {
                const isSelected = preference === opt;
                return (
                  <button
                    key={opt}
                    onClick={() => handlePreferenceChange(opt)}
                    className={clsx(
                      'relative z-10 w-9 h-9 rounded-full flex items-center justify-center transition-all duration-300 ease-out cursor-pointer',
                      isSelected
                        ? 'bg-brand-800 border-4 border-emerald-100 text-white scale-110 shadow-md ring-4 ring-brand-800/10'
                        : 'bg-white border-2 border-slate-300 hover:border-brand-500 hover:scale-105'
                    )}
                    aria-label={`Select ${opt} AI Preference`}
                  >
                    {isSelected ? (
                      <div className="w-3 h-3 rounded-full bg-white" />
                    ) : (
                      <div className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Labels under slider */}
            <div className="flex justify-between text-xs font-semibold px-0.5">
              <button
                onClick={() => handlePreferenceChange('Simplified')}
                className={clsx(
                  'transition-all duration-200',
                  preference === 'Simplified' ? 'text-brand-900 font-black text-sm' : 'text-slate-500 hover:text-slate-800'
                )}
              >
                Simplified
              </button>
              <button
                onClick={() => handlePreferenceChange('Balanced')}
                className={clsx(
                  'transition-all duration-200 text-center',
                  preference === 'Balanced' ? 'text-brand-900 font-black text-sm' : 'text-slate-500 hover:text-slate-800'
                )}
              >
                Balanced
              </button>
              <button
                onClick={() => handlePreferenceChange('Clinical')}
                className={clsx(
                  'transition-all duration-200 text-right',
                  preference === 'Clinical' ? 'text-brand-900 font-black text-sm' : 'text-slate-500 hover:text-slate-800'
                )}
              >
                Clinical
              </button>
            </div>
          </div>

          {saveNotice && (
            <div className="p-3.5 bg-brand-50 border border-brand-200 rounded-xl text-xs text-brand-950 animate-in fade-in flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-brand-800 shrink-0" />
              <span>{saveNotice}</span>
            </div>
          )}
        </div>

        {/* General Settings */}
        <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs space-y-3">
          <h3 className="font-bold text-base text-slate-900 tracking-tight">General Settings</h3>

          <div className="divide-y divide-slate-100 text-sm">
            <div
              onClick={() => setIsLangModalOpen(true)}
              className="py-3 flex items-center justify-between text-slate-700 hover:text-slate-900 cursor-pointer group"
            >
              <div className="flex items-center gap-3">
                <Globe className="w-5 h-5 text-slate-500 group-hover:text-brand-800 transition-colors" />
                <div>
                  <span className="font-medium text-xs block">Language Preferences</span>
                  <span className="text-[10px] text-slate-400">
                    {userLanguages.join(', ')}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-1 text-brand-800 text-xs font-semibold">
                <span>Configure ({userLanguages.length})</span>
                <ChevronRight className="w-4 h-4" />
              </div>
            </div>

            <div className="py-3 flex items-center justify-between text-slate-700 hover:text-slate-900 cursor-pointer">
              <div className="flex items-center gap-3">
                <Lock className="w-5 h-5 text-slate-500" />
                <span className="font-medium text-xs">Privacy Settings</span>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </div>

            <div className="py-3 flex items-center justify-between text-slate-700 hover:text-slate-900 cursor-pointer">
              <div className="flex items-center gap-3">
                <HelpCircle className="w-5 h-5 text-slate-500" />
                <span className="font-medium text-xs">Support &amp; Help</span>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </div>
          </div>
        </div>
      </div>

      {/* Language Management Modal */}
      {isLangModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-5 max-w-sm w-full shadow-2xl space-y-4 animate-in fade-in zoom-in duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Globe className="w-5 h-5 text-brand-800" />
                <h3 className="font-bold text-base text-slate-900">Select Preferred Languages</h3>
              </div>
              <button
                onClick={() => setIsLangModalOpen(false)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-500">
              Select languages you wish to enable for Home page health summary translation.
            </p>

            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {ALL_LANGUAGES.map((lang) => {
                const isSelected = userLanguages.includes(lang);
                return (
                  <div
                    key={lang}
                    onClick={() => toggleLanguage(lang)}
                    className={clsx(
                      'p-3 rounded-xl border flex items-center justify-between text-xs font-semibold cursor-pointer transition-all',
                      isSelected
                        ? 'bg-brand-50 border-brand-300 text-brand-900 shadow-2xs'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                    )}
                  >
                    <span>{lang}</span>
                    {isSelected && <Check className="w-4 h-4 text-brand-800" />}
                  </div>
                );
              })}
            </div>

            <button
              onClick={() => setIsLangModalOpen(false)}
              className="w-full py-2.5 px-4 bg-brand-800 hover:bg-brand-900 text-white font-semibold text-xs rounded-xl transition-colors"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
