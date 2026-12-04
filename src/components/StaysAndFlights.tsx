import React from 'react';
import {
  CheckCircle2,
  MapPin,
  Plane,
  Car,
  Star,
  ExternalLink,
} from 'lucide-react';
import {
  CurrencyCode,
  DepartureCity,
  Destination,
} from '../types';
import { formatMoney } from '../utils/format';
import { buildFlightBookingUrl, buildStayBookingUrl } from '../utils/tripTools';
import { getStayPhoto } from '../data/destinationPhotos';
import { PhotoFrame } from './PhotoFrame';

interface StaysAndFlightsProps {
  destination: Destination;
  nights: number;
  totalDays: number;
  departureCity: DepartureCity;
  selectedStayId: string;
  onSelectStay: (stayId: string) => void;
  selectedFlightId: string;
  onSelectFlight: (flightId: string) => void;
  selectedTransportIndex: number;
  onSelectTransportIndex: (index: number) => void;
  includeLocalTransport: boolean;
  onToggleTransport: (val: boolean) => void;
  seasonFactor: number;
  currency: CurrencyCode;
}

export const StaysAndFlights: React.FC<StaysAndFlightsProps> = ({
  destination,
  nights,
  totalDays,
  departureCity,
  selectedStayId,
  onSelectStay,
  selectedFlightId,
  onSelectFlight,
  selectedTransportIndex,
  onSelectTransportIndex,
  includeLocalTransport,
  onToggleTransport,
  seasonFactor,
  currency,
}) => {
  const currentStay =
    destination.stays.find((s) => s.id === selectedStayId) ?? destination.stays[0];
  const currentStayTotal = Math.round(currentStay.pricePerNightINR * nights * seasonFactor);
  return (
    <div className="animate-panel-enter space-y-6">
      {/* Photographic Boutique Stays Grid */}
      <section className="space-y-3">
        <div>
          <p className="font-romance text-lg leading-none text-rose-600">
            cozy hideaways for two
          </p>
          <h2 className="font-editorial text-xl font-bold text-ink">
            Romantic Stays in {destination.name}
          </h2>
          <p className="text-xs text-subtle">
            Handpicked stays across 3 tiers for {nights} dreamy nights.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {destination.stays.map((stay, idx) => {
            const isSelected = stay.id === selectedStayId;
            const nightly = Math.round(stay.pricePerNightINR * seasonFactor);
            const totalStayCost = nightly * nights;
            const delta = totalStayCost - currentStayTotal;

            return (
              <button
                key={stay.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onSelectStay(stay.id)}
                className={`group flex cursor-pointer flex-col justify-between overflow-hidden rounded-3xl border bg-white text-left transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(36,17,26,0.09)] ${
                  isSelected
                    ? 'border-rose-500 ring-2 ring-rose-200'
                    : 'border-rose-200/70'
                }`}
              >
                <div className="w-full">
                  <PhotoFrame
                    src={stay.image ?? getStayPhoto(stay.tier, idx)}
                    fallbackSrc={destination.heroImage}
                    alt={stay.name}
                    className="aspect-16/10 w-full"
                    imgClassName="transition-transform duration-500 group-hover:scale-105"
                  >
                    <div className="absolute inset-0 bg-linear-to-t from-black/60 via-transparent to-black/20" />
                    <div className="absolute left-3.5 right-3.5 top-3 flex items-center justify-between">
                      <span className="rounded-full bg-black/45 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-xs">
                        {stay.tier}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-black/45 px-2 py-0.5 text-[11px] font-bold text-white backdrop-blur-xs">
                        <Star className="h-3 w-3 fill-amber-400 text-amber-400" aria-hidden="true" />
                        {stay.rating}
                      </span>
                    </div>
                    <div className="absolute bottom-2.5 left-3.5 right-3.5 text-white">
                      <div className="text-[11px] text-rose-200">{stay.roomType}</div>
                    </div>
                  </PhotoFrame>

                  <div className="p-5 pb-3">
                    <h3 className="text-base font-bold text-ink">{stay.name}</h3>
                    <div className="mt-1 flex items-center gap-1 text-xs text-subtle">
                      <MapPin className="h-3.5 w-3.5 text-rose-500" aria-hidden="true" />
                      <span>{stay.area}</span>
                    </div>
                    <p className="mt-2.5 text-xs leading-relaxed text-muted">
                      {stay.coupleHighlight}
                    </p>
                    <p className="mt-2 text-[11px] font-medium text-rose-800">
                      {stay.perks.join(' · ')}
                    </p>
                  </div>
                </div>

                <div className="w-full border-t border-rose-100 px-5 py-3.5">
                    <div className="flex items-end justify-between gap-2">
                      <div>
                        <div className="font-mono text-base font-bold text-ink">
                          {formatMoney(nightly, currency)}
                          <span className="font-sans text-[11px] font-normal text-subtle">
                            {' '}
                            / night
                          </span>
                        </div>
                        <div className="text-[11px] font-semibold text-rose-700">
                          {formatMoney(totalStayCost, currency)} ({nights}N)
                          {!isSelected && delta !== 0 && (
                            <span className="ml-1 text-subtle">
                              ({delta > 0 ? '+' : ''}{formatMoney(delta, currency)})
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <a
                          href={buildStayBookingUrl(stay, destination)}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          aria-label={`Book ${stay.name} externally`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-pink-200 bg-white text-rose-700 hover:bg-pink-50"
                          title="View rates on Booking.com"
                        >
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                        <span
                          className={`inline-flex items-center gap-1 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                            isSelected
                              ? 'bg-rose-600 text-white'
                              : 'bg-plum-950 text-white group-hover:bg-rose-700'
                          }`}
                        >
                          {isSelected && <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />}
                          {isSelected ? 'Selected' : 'Select'}
                        </span>
                      </div>
                    </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Flights */}
      <section className="rounded-3xl border border-rose-200/70 bg-white p-5 shadow-2xs">
        <div>
          <h2 className="font-editorial text-lg font-bold text-ink">
            Roundtrip Flights from {departureCity}
          </h2>
          <p className="text-xs text-subtle">
            Estimated roundtrip fares for 2 adults.
          </p>
        </div>

        <div className="mt-3 divide-y divide-rose-100">
          {destination.flights.map((flight) => {
            const isSelected = flight.id === selectedFlightId;
            const matchesCity = flight.recommendedFor === departureCity;

            return (
              <button
                key={flight.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onSelectFlight(flight.id)}
                className={`flex w-full cursor-pointer flex-wrap items-center justify-between gap-4 rounded-2xl px-4 py-3.5 text-left transition ${
                  isSelected
                    ? 'bg-rose-50/70 ring-1 ring-rose-300'
                    : 'hover:bg-rose-50/30'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-700">
                    <Plane className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-ink">{flight.airline}</span>
                      <span className="font-mono text-xs text-subtle">{flight.code}</span>
                      {matchesCity && (
                        <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                          Best from {departureCity.split(' ')[0]}
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-subtle">{flight.cabin}</div>
                  </div>
                </div>

                <div className="flex min-w-[180px] flex-1 items-center justify-center gap-2.5 sm:max-w-xs">
                  <span className="font-mono text-sm font-bold text-ink">
                    {flight.departTime}
                  </span>
                  <div className="flex flex-1 flex-col items-center">
                    <span className="text-[10px] text-subtle">{flight.duration}</span>
                    <div className="my-0.5 flex w-full items-center">
                      <span className="h-1.5 w-1.5 rounded-full bg-rose-400" />
                      <span className="h-px flex-1 border-t border-dashed border-rose-300" />
                      <Plane className="mx-1 h-3 w-3 text-rose-600" aria-hidden="true" />
                      <span className="h-px flex-1 border-t border-dashed border-rose-300" />
                      <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                    </div>
                    <span className="text-[10px] text-rose-700">{flight.stops}</span>
                  </div>
                  <span className="font-mono text-sm font-bold text-ink">
                    {flight.arriveTime}
                  </span>
                </div>

                <div className="flex items-center gap-2.5">
                  <div className="text-right">
                    <div className="font-mono text-sm font-bold text-ink">
                      {formatMoney(Math.round(flight.priceForTwoINR * seasonFactor), currency)}
                    </div>
                    <div className="text-[10px] text-subtle">for 2</div>
                  </div>
                  <a
                    href={buildFlightBookingUrl(flight, departureCity, destination)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    aria-label={`Search ${flight.airline} flights externally`}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-pink-200 bg-white text-rose-700 hover:bg-pink-50"
                    title="Check live fares on Google Flights"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                  <span
                    className={`rounded-xl px-3 py-1.5 text-xs font-bold ${
                      isSelected
                        ? 'bg-rose-600 text-white'
                        : 'border border-rose-200 bg-white text-ink'
                    }`}
                  >
                    {isSelected ? 'Selected' : 'Choose'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Local Transport */}
      <section className="rounded-3xl border border-rose-200/70 bg-white p-5 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Car className="h-5 w-5 text-amber-700" aria-hidden="true" />
            <div>
              <h2 className="text-sm font-bold text-ink">
                Local Getting Around ({totalDays} days)
              </h2>
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-ink">
            <input
              type="checkbox"
              checked={includeLocalTransport}
              onChange={(e) => onToggleTransport(e.target.checked)}
              className="h-4 w-4 accent-rose-600"
            />
            Include in Budget
          </label>
        </div>

        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {destination.localTransport.map((option, idx) => {
            const active = idx === selectedTransportIndex;
            return (
              <button
                key={option.option}
                type="button"
                aria-pressed={active}
                onClick={() => onSelectTransportIndex(idx)}
                className={`cursor-pointer rounded-2xl border p-3.5 text-left transition ${
                  active
                    ? 'border-rose-500 bg-rose-50/40 ring-1 ring-rose-200'
                    : 'border-rose-100 hover:border-rose-300'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-bold text-ink">{option.option}</span>
                  <span className="shrink-0 font-mono text-xs font-bold text-amber-800">
                    {formatMoney(option.costPerDayINR * totalDays, currency)}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-muted">{option.tip}</p>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
