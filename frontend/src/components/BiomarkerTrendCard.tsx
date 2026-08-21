'use client';

import React from 'react';
import { ResponsiveContainer, LineChart, Line, YAxis, Tooltip } from 'recharts';
import { CheckCircle2 } from 'lucide-react';

interface BiomarkerTrendProps {
  name: string;
  value: string;
  unit: string;
  data: { date: string; value: number }[];
  onProveIt?: () => void;
}

export default function BiomarkerTrendCard({
  name,
  value,
  unit,
  data,
  onProveIt,
}: BiomarkerTrendProps) {
  return (
    <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-xs font-semibold text-slate-600 block">{name}</span>
          <div className="flex items-baseline gap-1 mt-0.5">
            <span className="text-3xl font-black text-slate-900 tracking-tight">{value}</span>
            <span className="text-xs font-medium text-slate-500">{unit}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={onProveIt}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-50 hover:bg-brand-50 border border-slate-200 hover:border-brand-300 text-brand-800 text-xs font-medium transition-colors shadow-2xs"
        >
          <CheckCircle2 className="w-3.5 h-3.5 text-brand-700" />
          Prove It
        </button>
      </div>

      {/* Sparkline / Trend Graph */}
      <div className="h-20 w-full pt-1">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <YAxis domain={['dataMin - 0.5', 'dataMax + 0.5']} hide />
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  return (
                    <div className="bg-slate-900 text-white text-[10px] px-2 py-1 rounded-md shadow-md">
                      <span>{payload[0].payload.date}: </span>
                      <span className="font-bold">{payload[0].value} {unit}</span>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Line
              type="monotone"
              dataKey="value"
              stroke="#0f6b5c"
              strokeWidth={3}
              dot={{ r: 3, fill: '#0f6b5c', strokeWidth: 0 }}
              activeDot={{ r: 5, fill: '#064e3b' }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
