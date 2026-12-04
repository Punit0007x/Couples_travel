import React, { useEffect, useRef, useState } from 'react';
import { X, MapPin, Heart, Sparkles } from 'lucide-react';
import { CurrencyCode, Destination } from '../types';
import { formatMoney } from '../utils/format';
import { PhotoFrame } from './PhotoFrame';

interface DestinationGalleryModalProps {
  open: boolean;
  onClose: () => void;
  destinations: Destination[];
  selectedDestinationId: string;
  onSelectDestination: (id: string) => void;
  currency: CurrencyCode;
}

export const DestinationGalleryModal: React.FC<DestinationGalleryModalProps> = ({
  open,
  onClose,
  destinations,
  selectedDestinationId,
  onSelectDestination,
  currency,
}) => {
  const [region, setRegion] = useState<'all' | 'india' | 'global'>('all');
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const filtered = destinations.filter((d) => {
    if (region === 'india') return !d.isInternational;
    if (region === 'global') return d.isInternational;
    return true;
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="dest-gallery-title"
        className="flex max-h-[88vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl bg-surface shadow-2xl"
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rose-200/70 bg-white px-6 py-4">
          <div>
            <p className="font-romance text-xl leading-none text-rose-600">
              just the two of us
            </p>
            <h2 id="dest-gallery-title" className="font-editorial text-2xl font-bold text-ink">
              Where Shall We Fall in Love Next?
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <div
              role="group"
              aria-label="Filter destinations by region"
              className="flex rounded-full border border-rose-200 bg-rose-50/50 p-0.5 text-xs font-semibold"
            >
              {[
                { id: 'all', label: 'All (8)' },
                { id: 'india', label: 'India' },
                { id: 'global', label: 'Global' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={region === tab.id}
                  onClick={() => setRegion(tab.id as 'all' | 'india' | 'global')}
                  className={`min-h-8 cursor-pointer rounded-full px-3 py-1 transition ${
                    region === tab.id ? 'bg-plum-950 text-white' : 'text-muted hover:text-ink'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <button
              ref={closeBtnRef}
              type="button"
              aria-label="Close destination gallery"
              onClick={onClose}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-subtle hover:bg-rose-50 hover:text-ink"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Visual Photo Grid */}
        <div className="grid grid-cols-1 gap-5 overflow-y-auto p-6 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((dest) => {
            const isSelected = dest.id === selectedDestinationId;
            const startingStay = Math.min(...dest.stays.map((s) => s.pricePerNightINR));
            return (
              <button
                key={dest.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => {
                  onSelectDestination(dest.id);
                  onClose();
                }}
                className={`group flex cursor-pointer flex-col overflow-hidden rounded-2xl border bg-white text-left transition duration-300 hover:-translate-y-1 hover:shadow-xl ${
                  isSelected
                    ? 'border-rose-500 ring-2 ring-rose-300'
                    : 'border-rose-200/70'
                }`}
              >
                <PhotoFrame
                  src={dest.heroImage}
                  alt={dest.name}
                  className="aspect-4/3 w-full"
                  imgClassName="transition-transform duration-500 group-hover:scale-105"
                >
                  <div className="absolute inset-0 bg-linear-to-t from-black/75 via-black/15 to-transparent" />
                  <span className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-black/50 px-2.5 py-0.5 text-[11px] font-bold text-white backdrop-blur-xs">
                    <Heart className="h-3 w-3 fill-rose-400 text-rose-400" aria-hidden="true" />
                    {dest.romanceScore}%
                  </span>
                  <div className="absolute bottom-2.5 left-3 right-3 text-white">
                    <div className="flex items-center gap-1 text-[11px] text-rose-200">
                      <MapPin className="h-3 w-3" aria-hidden="true" />
                      {dest.country}
                    </div>
                    <div className="font-editorial text-lg font-bold leading-tight">
                      {dest.name}
                    </div>
                  </div>
                </PhotoFrame>

                <div className="flex flex-1 flex-col justify-between p-3.5">
                  <p className="line-clamp-2 text-xs leading-relaxed text-muted">
                    {dest.tagline}
                  </p>
                  <div className="mt-3 flex items-center justify-between border-t border-rose-100 pt-2.5 text-xs">
                    <span className="text-subtle">
                      From <strong className="font-mono text-ink">{formatMoney(startingStay, currency)}</strong>/nt
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-rose-700">
                      <Sparkles className="h-3 w-3" aria-hidden="true" />
                      {dest.recommendedNights}N
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
