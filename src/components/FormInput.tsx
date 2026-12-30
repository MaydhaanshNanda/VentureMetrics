'use client';

import React, { useState } from 'react';
import { ArrowRight, Loader2 } from 'lucide-react';
import { validateStartupInput } from '@/lib/pipeline/validateInput';

interface FormInputProps {
  onSubmit: (name: string, description: string) => void;
  isLoading: boolean;
}

type FormStyle = 1 | 2 | 3 | 4 | 5;

const FORM_VARIANTS: { id: FormStyle; label: string }[] = [
  { id: 1, label: 'Obsidian Card' },
  { id: 2, label: 'Unified Composer' },
  { id: 3, label: 'Editorial' },
  { id: 4, label: 'Blueprint Minimal' },
  { id: 5, label: 'Spotlight Halo' },
];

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

function SubmitContent({
  isLoading,
  label = 'Evaluate Startup',
}: {
  isLoading: boolean;
  label?: string;
}) {
  if (isLoading) {
    return (
      <>
        <Loader2 className="w-4 h-4 animate-spin" />
        Evaluating...
      </>
    );
  }
  return (
    <>
      {label}
      <ArrowRight className="w-4 h-4" />
    </>
  );
}

export default function FormInput({ onSubmit, isLoading }: FormInputProps) {
  const [style, setStyle] = useState<FormStyle>(1);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  const charCount = description.length;
  const activeVariant =
    FORM_VARIANTS.find((v) => v.id === style) ?? FORM_VARIANTS[0];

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
      {style === 1 && (
        <div className="max-w-2xl mx-auto space-y-8">
          <h2 className="text-center text-3xl sm:text-5xl font-display font-bold tracking-tight text-white">
            Tell us about your startup.
          </h2>

          <form
            onSubmit={handleSubmit}
            className="max-w-2xl mx-auto rounded-3xl bg-[#0A0A0D] border border-white/10 p-7 sm:p-9 shadow-[0_24px_80px_rgba(0,0,0,0.75)] space-y-5"
          >
            <div className="space-y-2">
              <label
                htmlFor="startup-name-v1"
                className="block text-xs font-medium text-slate-400"
              >
                Startup Name
              </label>
              <input
                id="startup-name-v1"
                type="text"
                value={name}
                onChange={(e) => handleNameChange(e.target.value)}
                disabled={isLoading}
                maxLength={100}
                placeholder="e.g. Stripe"
                className="w-full rounded-xl bg-[#050507] border border-white/10 px-4 py-3.5 text-sm sm:text-base text-white placeholder-slate-600 focus:outline-none focus:border-[#D8C78E]/60 transition-colors disabled:opacity-50"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="startup-desc-v1"
                  className="block text-xs font-medium text-slate-400"
                >
                  Description
                </label>
                <span className="font-mono text-[11px] text-slate-500">
                  {charCount}/1200
                </span>
              </div>
              <textarea
                id="startup-desc-v1"
                rows={5}
                value={description}
                onChange={(e) => handleDescriptionChange(e.target.value)}
                disabled={isLoading}
                maxLength={1200}
                placeholder="Describe what you are building, who it serves, and how it makes money."
                className="w-full rounded-xl bg-[#050507] border border-white/10 px-4 py-3.5 text-sm sm:text-base text-white placeholder-slate-600 leading-relaxed focus:outline-none focus:border-[#D8C78E]/60 transition-colors resize-none disabled:opacity-50"
              />
            </div>

            <ErrorBanner error={error} />

            <button
              type="submit"
              disabled={isLoading}
              className="w-full rounded-xl bg-[#D8C78E] hover:bg-[#e4d5a3] text-[#050507] font-semibold py-3.5 text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <SubmitContent isLoading={isLoading} />
            </button>
          </form>
        </div>
      )}

      {style === 2 && (
        <div className="max-w-2xl mx-auto space-y-8">
          <h2 className="text-center text-3xl sm:text-5xl font-display font-bold tracking-tight text-white">
            Tell us about your startup.
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="max-w-2xl mx-auto rounded-3xl bg-[#0B0B0F] border border-white/12 focus-within:border-[#D8C78E]/50 overflow-hidden shadow-[0_24px_80px_rgba(0,0,0,0.7)] transition-colors">
              <div className="px-6 py-4 border-b border-white/8">
                <input
                  id="startup-name-v2"
                  aria-label="Startup Name"
                  type="text"
                  value={name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  disabled={isLoading}
                  maxLength={100}
                  placeholder="Startup Name"
                  className="w-full bg-transparent text-lg font-medium text-white placeholder-slate-600 focus:outline-none disabled:opacity-50"
                />
              </div>

              <textarea
                id="startup-desc-v2"
                aria-label="Description"
                value={description}
                onChange={(e) => handleDescriptionChange(e.target.value)}
                disabled={isLoading}
                maxLength={1200}
                placeholder="Describe what you are building, who it serves, and how it makes money."
                className="w-full min-h-[160px] px-6 py-5 bg-transparent text-sm sm:text-base text-slate-100 placeholder-slate-600 leading-relaxed focus:outline-none resize-none block disabled:opacity-50"
              />

              <div className="px-5 py-3.5 bg-white/[0.02] border-t border-white/8 flex items-center justify-between gap-4">
                <span className="font-mono text-[11px] text-slate-500">
                  {charCount}/1200
                </span>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="rounded-full bg-[#D8C78E] hover:bg-[#e4d5a3] text-[#050507] font-semibold px-5 py-2 text-xs sm:text-sm inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <SubmitContent isLoading={isLoading} label="Evaluate" />
                </button>
              </div>
            </div>

            <ErrorBanner error={error} />
          </form>
        </div>
      )}

      {style === 3 && (
        <form
          onSubmit={handleSubmit}
          className="max-w-2xl mx-auto space-y-10"
        >
          <h2 className="text-left text-4xl sm:text-5xl font-display font-bold tracking-tight text-white">
            Tell us about your startup.
          </h2>

          <div className="space-y-8">
            <div className="space-y-2">
              <label
                htmlFor="startup-name-v3"
                className="block text-xs font-medium text-slate-400"
              >
                Startup Name
              </label>
              <input
                id="startup-name-v3"
                type="text"
                value={name}
                onChange={(e) => handleNameChange(e.target.value)}
                disabled={isLoading}
                maxLength={100}
                placeholder="e.g. Stripe"
                className="w-full bg-transparent border-b border-white/15 focus:border-[#D8C78E] py-3 text-base text-white placeholder-slate-600 focus:outline-none transition-colors disabled:opacity-50"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="startup-desc-v3"
                  className="block text-xs font-medium text-slate-400"
                >
                  Description
                </label>
                <span className="font-mono text-[11px] text-slate-500">
                  {charCount}/1200
                </span>
              </div>
              <textarea
                id="startup-desc-v3"
                rows={4}
                value={description}
                onChange={(e) => handleDescriptionChange(e.target.value)}
                disabled={isLoading}
                maxLength={1200}
                placeholder="Describe what you are building, who it serves, and how it makes money."
                className="w-full bg-transparent border-b border-white/15 focus:border-[#D8C78E] py-3 text-base text-white placeholder-slate-600 leading-relaxed focus:outline-none resize-none transition-colors disabled:opacity-50"
              />
            </div>
          </div>

          <ErrorBanner error={error} />

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full sm:w-auto rounded-full bg-[#D8C78E] hover:bg-[#e4d5a3] text-[#050507] font-semibold px-7 py-3.5 text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <SubmitContent isLoading={isLoading} />
            </button>
          </div>
        </form>
      )}

      {style === 4 && (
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
                htmlFor="startup-name-v4"
                className="block font-mono text-[11px] uppercase tracking-wider text-slate-400"
              >
                Startup Name
              </label>
              <input
                id="startup-name-v4"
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
                  htmlFor="startup-desc-v4"
                  className="block font-mono text-[11px] uppercase tracking-wider text-slate-400"
                >
                  Description
                </label>
                <span className="font-mono text-[11px] text-slate-500">
                  {charCount}/1200
                </span>
              </div>
              <textarea
                id="startup-desc-v4"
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
              <SubmitContent isLoading={isLoading} />
            </button>
          </form>
        </div>
      )}

      {style === 5 && (
        <div className="relative max-w-2xl mx-auto space-y-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[560px] h-[360px] rounded-full bg-[#D8C78E]/[0.05] blur-[110px]"
          />

          <h2 className="relative text-center text-3xl sm:text-5xl font-display font-bold tracking-tight text-white">
            Tell us about your startup.
          </h2>

          <form
            onSubmit={handleSubmit}
            className="relative max-w-2xl mx-auto rounded-[28px] bg-[#0B0B0F]/90 backdrop-blur-2xl border border-white/12 p-7 sm:p-9 shadow-[0_30px_100px_rgba(0,0,0,0.8)] space-y-5"
          >
            <div className="space-y-2">
              <label
                htmlFor="startup-name-v5"
                className="block text-xs font-medium text-slate-400"
              >
                Startup Name
              </label>
              <input
                id="startup-name-v5"
                type="text"
                value={name}
                onChange={(e) => handleNameChange(e.target.value)}
                disabled={isLoading}
                maxLength={100}
                placeholder="e.g. Stripe"
                className="w-full rounded-2xl bg-black/50 border border-white/10 px-4 py-3.5 text-sm sm:text-base text-white placeholder-slate-600 focus:outline-none focus:border-[#D8C78E]/60 transition-colors disabled:opacity-50"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="startup-desc-v5"
                  className="block text-xs font-medium text-slate-400"
                >
                  Description
                </label>
                <span className="font-mono text-[11px] text-slate-500">
                  {charCount}/1200
                </span>
              </div>
              <textarea
                id="startup-desc-v5"
                rows={5}
                value={description}
                onChange={(e) => handleDescriptionChange(e.target.value)}
                disabled={isLoading}
                maxLength={1200}
                placeholder="Describe what you are building, who it serves, and how it makes money."
                className="w-full rounded-2xl bg-black/50 border border-white/10 px-4 py-3.5 text-sm sm:text-base text-white placeholder-slate-600 leading-relaxed focus:outline-none focus:border-[#D8C78E]/60 transition-colors resize-none disabled:opacity-50"
              />
            </div>

            <ErrorBanner error={error} />

            <button
              type="submit"
              disabled={isLoading}
              className="w-full rounded-2xl bg-[#D8C78E] hover:bg-[#e4d5a3] text-[#050507] font-semibold py-3.5 text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <SubmitContent isLoading={isLoading} />
            </button>
          </form>
        </div>
      )}

      <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 flex items-center gap-1.5 rounded-full border border-white/15 bg-[#0A0A0D]/90 backdrop-blur-xl px-2.5 py-1.5 shadow-[0_12px_40px_rgba(0,0,0,0.8)]">
        <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500 pl-1.5 pr-1">
          Form:
        </span>
        {FORM_VARIANTS.map((variant) => {
          const active = variant.id === style;
          return (
            <button
              key={variant.id}
              type="button"
              onClick={() => setStyle(variant.id)}
              aria-pressed={active}
              className={`w-6 h-6 rounded-full font-mono text-[11px] font-medium transition-colors cursor-pointer ${
                active
                  ? 'bg-[#D8C78E] text-[#050507]'
                  : 'text-slate-400 hover:text-white hover:bg-white/10'
              }`}
            >
              {variant.id}
            </button>
          );
        })}
        <span className="font-mono text-[10px] text-[#D8C78E] pl-1.5 pr-2 border-l border-white/10 whitespace-nowrap">
          {activeVariant.label}
        </span>
      </div>
    </div>
  );
}
