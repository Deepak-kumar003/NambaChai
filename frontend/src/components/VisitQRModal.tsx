'use client';

import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { QrCode, X, Copy, Check, Clock, ExternalLink } from 'lucide-react';
import Link from 'next/link';

interface VisitQRModalProps {
  isOpen: boolean;
  onClose: () => void;
  patientId: string;
}

export default function VisitQRModal({ isOpen, onClose, patientId }: VisitQRModalProps) {
  const [token, setToken] = useState<string | null>(null);
  const [expiresAt, setExpiresAt] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);

  React.useEffect(() => {
    if (isOpen) {
      generateSession();
    }
  }, [isOpen]);

  const generateSession = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/clinical-sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ patient_id: patientId }),
      });
      if (res.ok) {
        const data = await res.json();
        setToken(data.token);
        setExpiresAt(data.expires_at);
      }
    } catch (e) {
      console.error('Failed to generate session token:', e);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const clinicalUrl = token ? `${typeof window !== 'undefined' ? window.location.origin : ''}/clinical/${token}` : '';

  const handleCopy = () => {
    if (clinicalUrl) {
      navigator.clipboard.writeText(clinicalUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl space-y-5 animate-in fade-in zoom-in duration-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-brand-800">
            <QrCode className="w-5 h-5" />
            <h3 className="font-bold text-lg text-slate-900">Doctor Visit QR</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs text-slate-600 leading-relaxed">
          Show this QR code to your physician for instant, secure access to your clinical summary and proof viewer.
        </p>

        {/* QR Code Container */}
        <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 flex flex-col items-center justify-center space-y-3">
          {loading ? (
            <div className="w-44 h-44 flex items-center justify-center">
              <div className="w-8 h-8 border-3 border-brand-800 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : token ? (
            <>
              <div className="bg-white p-3 rounded-xl shadow-xs">
                <QRCodeSVG
                  value={clinicalUrl}
                  size={170}
                  level="H"
                  fgColor="#0f6b5c"
                />
              </div>
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200">
                <Clock className="w-3.5 h-3.5" />
                <span>Expires in 15 minutes</span>
              </div>
            </>
          ) : (
            <span className="text-xs text-rose-500">Failed to generate session</span>
          )}
        </div>

        {/* Direct Link Action */}
        <div className="space-y-2">
          {token && (
            <Link
              href={`/clinical/${token}`}
              target="_blank"
              className="w-full py-2.5 px-4 bg-brand-800 hover:bg-brand-900 text-white font-medium text-xs rounded-xl flex items-center justify-center gap-2 transition-colors shadow-xs"
            >
              <ExternalLink className="w-4 h-4" />
              Open Doctor Clinical View
            </Link>
          )}

          <button
            onClick={handleCopy}
            className="w-full py-2 px-4 bg-white border border-slate-200 text-slate-700 font-medium text-xs rounded-xl flex items-center justify-center gap-2 hover:bg-slate-50 transition-colors"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4 text-slate-500" />}
            {copied ? 'Link Copied!' : 'Copy Clinical Link'}
          </button>
        </div>
      </div>
    </div>
  );
}
