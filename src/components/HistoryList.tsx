'use client';

import React from 'react';
import { EvaluationResult } from '@/types';
import { Trash2, ArrowRight } from 'lucide-react';

interface HistoryListProps {
  history: EvaluationResult[];
  onSelect: (item: EvaluationResult) => void;
  onClear: () => void;
}

export default function HistoryList({ history, onSelect, onClear }: HistoryListProps) {
  if (history.length === 0) return null;

  return (
    <div className="w-full max-w-2xl mx-auto mt-12 space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-sm font-medium text-[#A8ABA4] font-display">
          Recent evaluations
        </h3>
        <button
          type="button"
          onClick={onClear}
          className="text-xs text-[#72766F] hover:text-rose-300 font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Clear history
        </button>
      </div>

      <div className="rounded-2xl border border-white/8 bg-[#0C0E0D] divide-y divide-white/6 overflow-hidden">
        {history.map((item, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => onSelect(item)}
            className="group w-full text-left px-5 py-4 flex items-center justify-between gap-4 hover:bg-white/[0.03] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#D8C78E]"
          >
            <div className="space-y-1 min-w-0 flex-1">
              <h4 className="font-medium text-[#F2F2EE] font-display text-sm truncate">
                {item.startupName}
              </h4>
              <p className="text-xs text-[#72766F] font-sans truncate">
                {item.startupDescription}
              </p>
            </div>

            <div className="flex items-center gap-4 shrink-0">
              <span className="font-mono text-sm tabular-nums text-[#D8C78E]">
                {item.overallScore}
              </span>
              <ArrowRight className="w-4 h-4 text-[#72766F] group-hover:text-[#F2F2EE] transition-colors" />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
