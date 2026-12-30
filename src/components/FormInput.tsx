'use client';

import React, { useState } from 'react';
import { ArrowRight, Loader2 } from 'lucide-react';
import { validateStartupInput } from '@/lib/pipeline/validateInput';

interface FormInputProps {
  onSubmit: (name: string, description: string) => void;
  isLoading: boolean;
}

function ErrorBanner({ error }: { error: string }) {
  if (!error) return null;
  return (
    <div
      role="alert"
      className="px-4 py-3 rounded-xl border border-rose-500/25 bg-rose-500/10 text-xs text-rose-200 font-sans"
    >
      {error}
    </div>
  );
}

export default function FormInput({ onSubmit, isLoading }: FormInputProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  const charCount = description.length;

  const handleNameChange = (value: string) => {
    setName(value);
    if (error) setError('');
  };

  const handleDescriptionChange = (value: string) => {
    setDescription(value);
    if (error) setError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const validation = validateStartupInput(name, description);
    if (!validation.valid) {
      setError(
        validation.reason ||
          'Please enter a valid startup name and description.'
      );
      return;
    }

    onSubmit(name, description);
  };

  return (
    <div className="w-full relative py-8 sm:py-12">
      <div className="max-w-2xl mx-auto space-y-8">
        <h2 className="text-center text-3xl sm:text-5xl font-display font-bold tracking-tight text-white">
          Tell us about your startup.
        </h2>

        <form
          onSubmit={handleSubmit}
          className="max-w-2xl mx-auto rounded-2xl border border-white/12 bg-[#060908] p-7 sm:p-9 relative space-y-5"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(216,199,142,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(216,199,142,0.03) 1px, transparent 1px)',
            backgroundSize: '32px 32px',
          }}
        >
          <span
            aria-hidden="true"
            className="pointer-events-none select-none absolute -top-2.5 -left-1.5 font-mono text-xs text-[#D8C78E]/60"
          >
            +
          </span>
          <span
            aria-hidden="true"
            className="pointer-events-none select-none absolute -top-2.5 -right-1.5 font-mono text-xs text-[#D8C78E]/60"
          >
            +
          </span>
          <span
            aria-hidden="true"
            className="pointer-events-none select-none absolute -bottom-2.5 -left-1.5 font-mono text-xs text-[#D8C78E]/60"
          >
            +
          </span>
          <span
            aria-hidden="true"
            className="pointer-events-none select-none absolute -bottom-2.5 -right-1.5 font-mono text-xs text-[#D8C78E]/60"
          >
            +
          </span>

          <div className="space-y-2">
            <label
              htmlFor="startup-name"
              className="block font-mono text-[11px] uppercase tracking-wider text-slate-400"
            >
              Startup Name
            </label>
            <input
              id="startup-name"
              type="text"
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              disabled={isLoading}
              maxLength={100}
              placeholder="e.g. Stripe"
              className="w-full rounded-lg bg-[#040605] border border-white/12 px-4 py-3 text-sm sm:text-base text-white placeholder-slate-600 focus:outline-none focus:border-[#D8C78E]/60 transition-colors disabled:opacity-50"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label
                htmlFor="startup-desc"
                className="block font-mono text-[11px] uppercase tracking-wider text-slate-400"
              >
                Description
              </label>
              <span className="font-mono text-[11px] text-slate-500">
                {charCount}/1200
              </span>
            </div>
            <textarea
              id="startup-desc"
              rows={5}
              value={description}
              onChange={(e) => handleDescriptionChange(e.target.value)}
              disabled={isLoading}
              maxLength={1200}
              placeholder="Describe what you are building, who it serves, and how it makes money."
              className="w-full rounded-lg bg-[#040605] border border-white/12 px-4 py-3 text-sm sm:text-base text-white placeholder-slate-600 leading-relaxed focus:outline-none focus:border-[#D8C78E]/60 transition-colors resize-none disabled:opacity-50"
            />
          </div>

          <ErrorBanner error={error} />

          <button
            type="submit"
            disabled={isLoading}
            className="w-full rounded-lg bg-[#D8C78E] hover:bg-[#e4d5a3] text-[#050507] font-semibold py-3.5 text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Evaluating...
              </>
            ) : (
              <>
                Evaluate Startup
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
