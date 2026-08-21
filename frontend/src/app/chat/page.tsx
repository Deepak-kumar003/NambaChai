'use client';

import React, { useState, useRef, useEffect } from 'react';
import Header from '@/components/Header';
import ProveItPdfViewer, { BBoxData } from '@/components/ProveItPdfViewer';
import { Send, Bot, User, FileText, X, Eye } from 'lucide-react';
import clsx from 'clsx';

interface Message {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
  sources?: any[];
}

interface DocumentModalState {
  isOpen: boolean;
  docName: string;
  date: string;
  bbox?: BBoxData;
}

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'msg_1',
      sender: 'user',
      text: 'Can you explain my recent lipid panel results? Is my LDL level concerning?',
      timestamp: 'Today, 10:42 AM',
    },
    {
      id: 'msg_2',
      sender: 'ai',
      text: 'Based on your recent lab results from Quest Diagnostics, your LDL cholesterol is at 110 mg/dL [Doc: Comprehensive Metabolic & Lipid Panel, Date: 2023-11-05].\n\nWhile this is slightly above the optimal range (< 100 mg/dL), it is typically not in the heavily concerning category unless accompanied by other cardiovascular risk factors. Your HDL (good cholesterol) and Triglycerides are well within normal ranges.',
      timestamp: 'Today, 10:42 AM',
      sources: [
        {
          doc_name: 'Comprehensive Metabolic & Lipid Panel',
          source_lab: 'Quest Diagnostics',
          date: '2023-11-05',
          biomarker_name: 'LDL Cholesterol',
        },
      ],
    },
  ]);

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [docModal, setDocModal] = useState<DocumentModalState>({
    isOpen: false,
    docName: '',
    date: '',
  });

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!input.trim() || loading) return;

    const userText = input.trim();
    setInput('');

    const userMsg: Message = {
      id: `user_${Date.now()}`,
      sender: 'user',
      text: userText,
      timestamp: 'Just now',
    };

    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patient_id: 'patient_001',
          message: userText,
        }),
      });

      if (!res.ok) {
        throw new Error('Chat service error');
      }

      const data = await res.json();
      const aiMsg: Message = {
        id: `ai_${Date.now()}`,
        sender: 'ai',
        text: data.response,
        timestamp: 'Just now',
        sources: data.sources,
      };

      setMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        {
          id: `err_${Date.now()}`,
          sender: 'ai',
          text: 'I encountered an issue connecting to your lab records. Please try asking again.',
          timestamp: 'Just now',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const openDocumentViewer = (docName: string, date: string) => {
    let bbox: BBoxData = { page: 9, x0: 45, top: 450, x1: 540, bottom: 465 }; // Default LDL
    if (docName.toLowerCase().includes('hcg')) {
      bbox = { page: 1, x0: 55, top: 240.5, x1: 500, bottom: 255.5 };
    } else if (docName.toLowerCase().includes('creatinine')) {
      bbox = { page: 11, x0: 45, top: 540, x1: 540, bottom: 555 };
    }

    setDocModal({
      isOpen: true,
      docName,
      date,
      bbox,
    });
  };

  /**
   * Section 6.4 Citation Parser Requirement:
   * Formats raw [Doc: <filename>, Date: <date>] as an interactive, styled document pill button.
   * Document inspection is done directly by clicking this inline citation pill!
   */
  const renderMessageContent = (text: string) => {
    const citationRegex = /\[Doc:\s*([^,]+),\s*Date:\s*([^\]]+)\]/g;
    const parts = [];
    let lastIndex = 0;
    let match;

    while ((match = citationRegex.exec(text)) !== null) {
      const matchIndex = match.index;

      if (matchIndex > lastIndex) {
        parts.push(text.substring(lastIndex, matchIndex));
      }

      const docName = match[1].trim();
      const docDate = match[2].trim();

      parts.push(
        <button
          key={matchIndex}
          onClick={() => openDocumentViewer(docName, docDate)}
          type="button"
          className="inline-flex items-center gap-1 px-2 py-0.5 my-0.5 rounded-md bg-brand-50 hover:bg-brand-100 text-brand-900 font-semibold border border-brand-200 text-xs shadow-2xs transition-colors cursor-pointer"
          title="Click to inspect uploaded source document & bounding box proof"
        >
          <FileText className="w-3 h-3 text-brand-700 shrink-0" />
          <span>{docName}</span>
          <span className="text-[10px] text-brand-700/80 font-normal">({docDate})</span>
          <Eye className="w-3.5 h-3.5 text-brand-800 ml-0.5" />
        </button>
      );

      lastIndex = citationRegex.lastIndex;
    }

    if (lastIndex < text.length) {
      parts.push(text.substring(lastIndex));
    }

    return (
      <div className="space-y-2 whitespace-pre-wrap leading-relaxed text-sm">
        {parts}
      </div>
    );
  };

  return (
    <div className="flex-1 flex flex-col bg-slate-50/50 min-h-full">
      <Header />

      {/* Subheader */}
      <div className="py-2.5 px-4 bg-white border-b border-slate-100 text-center">
        <span className="text-[11px] font-bold tracking-widest text-slate-500 uppercase">
          AI Health Assistant
        </span>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 p-4 space-y-4 overflow-y-auto">
        <div className="text-center my-2">
          <span className="text-[10px] font-semibold text-slate-400 bg-slate-100 px-3 py-1 rounded-full">
            Today, 10:42 AM
          </span>
        </div>

        {messages.map((msg) => {
          const isUser = msg.sender === 'user';

          return (
            <div
              key={msg.id}
              className={clsx('flex gap-2.5 max-w-[92%]', isUser ? 'ml-auto flex-row-reverse' : 'mr-auto')}
            >
              {/* Avatar */}
              {isUser ? (
                <div className="w-8 h-8 rounded-full bg-brand-800 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-2xs">
                  <User className="w-4 h-4" />
                </div>
              ) : (
                <div className="w-8 h-8 rounded-xl bg-brand-800 text-white flex items-center justify-center shrink-0 shadow-2xs">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              {/* Chat Bubble (Separate box below has been removed per user request) */}
              <div className="space-y-2 max-w-full">
                <div
                  className={clsx(
                    'p-4 rounded-3xl text-sm shadow-xs transition-all',
                    isUser
                      ? 'bg-brand-800 text-white rounded-tr-none'
                      : 'bg-white border border-slate-200/80 text-slate-800 rounded-tl-none'
                  )}
                >
                  {isUser ? (
                    <p className="leading-relaxed font-medium">{msg.text}</p>
                  ) : (
                    renderMessageContent(msg.text)
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {loading && (
          <div className="flex gap-2.5 mr-auto">
            <div className="w-8 h-8 rounded-xl bg-brand-800 text-white flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4" />
            </div>
            <div className="p-4 rounded-3xl rounded-tl-none bg-white border border-slate-200/80 shadow-xs flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-brand-700 animate-bounce" />
              <div className="w-2 h-2 rounded-full bg-brand-700 animate-bounce [animation-delay:0.2s]" />
              <div className="w-2 h-2 rounded-full bg-brand-700 animate-bounce [animation-delay:0.4s]" />
              <span className="text-xs text-slate-400 pl-1 font-medium">Retrieving records from database...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Bar (Cleaned Input Field + Send Button) */}
      <div className="p-3 bg-white border-t border-slate-200/80 space-y-2 sticky bottom-16">
        <form onSubmit={handleSend} className="relative flex items-center">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask anything about your health"
            className="w-full pl-4 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:outline-none focus:border-brand-700 focus:bg-white transition-all text-slate-800 placeholder:text-slate-400"
          />

          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="absolute right-2 p-2 rounded-xl bg-brand-800 hover:bg-brand-900 active:scale-95 text-white disabled:opacity-40 transition-all shadow-xs"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>

        <p className="text-[10px] text-center text-slate-400 font-medium">
          AI can make mistakes. Verify critical medical information.
        </p>
      </div>

      {/* Document Retrieval Modal (Triggered directly by clicking the inline citation pill) */}
      {docModal.isOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-5 max-w-md w-full shadow-2xl space-y-4 max-h-[90vh] flex flex-col animate-in fade-in zoom-in duration-150">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-brand-800" />
                <div>
                  <h3 className="font-bold text-sm text-slate-900">{docModal.docName}</h3>
                  <p className="text-[10px] text-slate-500">Date: {docModal.date}</p>
                </div>
              </div>
              <button
                onClick={() => setDocModal({ ...docModal, isOpen: false })}
                className="p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto">
              <ProveItPdfViewer
                reportTitle={docModal.docName}
                sourceLab="Quest Diagnostics"
                targetBbox={docModal.bbox || { page: 9, x0: 45, top: 450, x1: 540, bottom: 465 }}
                pageCount={18}
              />
            </div>

            <button
              onClick={() => setDocModal({ ...docModal, isOpen: false })}
              className="w-full py-2.5 px-4 bg-brand-800 hover:bg-brand-900 text-white font-semibold text-xs rounded-xl transition-colors"
            >
              Close Document Viewer
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
