import React, { useEffect, useRef, useState } from 'react';
import {
  Users,
  HeartHandshake,
  Sparkles,
  Check,
  MessageCircle,
  Send,
  Calendar,
  MapPin,
  ShieldCheck,
  Plus,
  BadgePercent,
  UserPlus,
  HandHeart,
} from 'lucide-react';
import {
  CoupleGroupTrip,
  CoupleMeetup,
  CoupleVibe,
  CurrencyCode,
  DepartureCity,
  Destination,
  LoungeMessage,
} from '../types';
import { formatMoney } from '../utils/format';

interface CouplesCommunityTabProps {
  destination: Destination;
  departureCity: DepartureCity;
  selectedVibe: CoupleVibe;
  nights: number;
  currency: CurrencyCode;
  coupleNames: string;
  onChangeCoupleNames: (names: string) => void;
  groupTrips: CoupleGroupTrip[];
  joinedTripId: string | null;
  onToggleJoinTrip: (tripId: string) => void;
  onCreateGroupTrip: (title: string, datesLabel: string) => void;
  meetups: CoupleMeetup[];
  joinedMeetupIds: Record<string, boolean>;
  onToggleMeetup: (meetupId: string) => void;
  wavedCoupleIds: Record<string, boolean>;
  onToggleWave: (coupleId: string) => void;
  loungeMessages: LoungeMessage[];
  onSendLoungeMessage: (text: string) => void;
}

export const CouplesCommunityTab: React.FC<CouplesCommunityTabProps> = ({
  destination,
  departureCity,
  selectedVibe,
  nights,
  currency,
  coupleNames,
  onChangeCoupleNames,
  groupTrips,
  joinedTripId,
  onToggleJoinTrip,
  onCreateGroupTrip,
  meetups,
  joinedMeetupIds,
  onToggleMeetup,
  wavedCoupleIds,
  onToggleWave,
  loungeMessages,
  onSendLoungeMessage,
}) => {
  const [showHostForm, setShowHostForm] = useState(false);
  const [newTripTitle, setNewTripTitle] = useState(
    `${destination.name} Sunset & Slow Stays Cohort`
  );
  const [newTripDates, setNewTripDates] = useState('Jan 24 – Jan 28');
  const [hostErrors, setHostErrors] = useState<{ title?: string; dates?: string }>({});
  const [draftMessage, setDraftMessage] = useState('');
  const [chatError, setChatError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);
  const hostErrorRef = useRef<HTMLDivElement>(null);
  const prevMsgCountRef = useRef(loungeMessages.length);

  // Reset host trip title and form errors when destination changes
  useEffect(() => {
    setNewTripTitle(`${destination.name} Sunset & Slow Stays Cohort`);
    setShowHostForm(false);
    setHostErrors({});
    setChatError('');
  }, [destination.id, destination.name]);

  // Auto-scroll lounge chat to bottom when user posts a new message
  useEffect(() => {
    if (loungeMessages.length > prevMsgCountRef.current) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    prevMsgCountRef.current = loungeMessages.length;
  }, [loungeMessages.length]);

  const uniqueCouples = Array.from(
    new Map(
      groupTrips.flatMap((t) => t.joinedCouples).map((c) => [c.id, c])
    ).values()
  );

  const handleHostSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: { title?: string; dates?: string } = {};
    if (!newTripTitle.trim()) {
      nextErrors.title = 'Enter a trip title (e.g. Lake Sunset & Cafés).';
    }
    if (!newTripDates.trim()) {
      nextErrors.dates = 'Enter travel dates (e.g. Jan 24 – Jan 28).';
    }
    if (Object.keys(nextErrors).length > 0) {
      setHostErrors(nextErrors);
      setTimeout(() => hostErrorRef.current?.focus(), 0);
      return;
    }
    setHostErrors({});
    onCreateGroupTrip(newTripTitle.trim(), newTripDates.trim());
    setStatusMessage(`Published couple trip: ${newTripTitle.trim()}`);
    setShowHostForm(false);
  };

  const handleChatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftMessage.trim()) {
      setChatError('Write a quick note or tap an icebreaker before posting.');
      return;
    }
    setChatError('');
    onSendLoungeMessage(draftMessage.trim());
    setStatusMessage('Posted message to Couples Lounge.');
    setDraftMessage('');
  };

  const icebreakers = [
    `Anyone up for splitting a sunset excursion in ${destination.name}?`,
    'Looking for 1–2 couples for a double-date dinner!',
    'Happy to share airport transfer / local cab on Day 1.',
  ];

  return (
    <div className="animate-panel-enter space-y-6">
      <div role="status" aria-live="polite" className="sr-only">
        {statusMessage}
      </div>
      {/* Your Couple Profile Identity Strip */}
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-linear-to-r from-rose-50/90 via-white to-amber-50/70 p-4 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-plum-950 text-white">
            <HeartHandshake className="h-5 w-5 text-rose-300" aria-hidden="true" />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-rose-700">
              Your Couple Profile
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={coupleNames}
                onChange={(e) => onChangeCoupleNames(e.target.value)}
                aria-label="Your couple names"
                className="rounded-lg border border-rose-200 bg-white px-2.5 py-1 text-sm font-bold text-ink"
              />
              <span className="text-xs text-subtle">
                from {departureCity.split(' ')[0]} •{' '}
                {selectedVibe === 'All Vibes' ? 'Open to all vibes' : selectedVibe}
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          aria-expanded={showHostForm}
          onClick={() => setShowHostForm((s) => !s)}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-ink px-3.5 py-2 text-xs font-bold text-white hover:bg-rose-700"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          Post Your Own Trip Dates
        </button>
      </section>

      {/* Host New Couple Group Trip Form */}
      {showHostForm && (
        <form
          noValidate
          onSubmit={handleHostSubmit}
          className="rounded-2xl border border-rose-300 bg-white p-5 shadow-sm"
        >
          <h2 className="font-editorial text-lg font-bold text-ink">
            Create a Joinable Couple Trip to {destination.name} ({nights}N)
          </h2>
          <p className="mt-0.5 text-xs text-subtle">
            Other verified couples looking at {destination.name} on similar dates can join your cohort and split experiences.
          </p>

          {(hostErrors.title || hostErrors.dates) && (
            <div
              ref={hostErrorRef}
              role="alert"
              tabIndex={-1}
              className="mt-3 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-900"
            >
              <strong className="block font-bold">Please fix the following:</strong>
              <ul className="mt-1 list-disc pl-4">
                {hostErrors.title && (
                  <li>
                    <a href="#host-trip-title" className="underline">
                      {hostErrors.title}
                    </a>
                  </li>
                )}
                {hostErrors.dates && (
                  <li>
                    <a href="#host-trip-dates" className="underline">
                      {hostErrors.dates}
                    </a>
                  </li>
                )}
              </ul>
            </div>
          )}

          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label htmlFor="host-trip-title" className="mb-1 block text-[11px] font-semibold text-muted">
                Trip Title
              </label>
              <input
                id="host-trip-title"
                type="text"
                value={newTripTitle}
                aria-invalid={Boolean(hostErrors.title)}
                aria-describedby={hostErrors.title ? 'host-title-error' : undefined}
                onChange={(e) => {
                  setNewTripTitle(e.target.value);
                  if (hostErrors.title && e.target.value.trim()) {
                    setHostErrors((prev) => ({ ...prev, title: undefined }));
                  }
                }}
                placeholder="Trip title (e.g. Lake Sunset & Cafés)"
                className={`w-full rounded-xl border px-3 py-2 text-xs font-medium text-ink ${
                  hostErrors.title ? 'border-red-400 bg-red-50/30' : 'border-rose-200'
                }`}
              />
              {hostErrors.title && (
                <p id="host-title-error" className="mt-1 text-[11px] font-medium text-red-700">
                  {hostErrors.title}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="host-trip-dates" className="mb-1 block text-[11px] font-semibold text-muted">
                Travel Dates
              </label>
              <input
                id="host-trip-dates"
                type="text"
                value={newTripDates}
                aria-invalid={Boolean(hostErrors.dates)}
                aria-describedby={hostErrors.dates ? 'host-dates-error' : undefined}
                onChange={(e) => {
                  setNewTripDates(e.target.value);
                  if (hostErrors.dates && e.target.value.trim()) {
                    setHostErrors((prev) => ({ ...prev, dates: undefined }));
                  }
                }}
                placeholder="Dates (e.g. Jan 24 – Jan 28)"
                className={`w-full rounded-xl border px-3 py-2 text-xs font-medium text-ink ${
                  hostErrors.dates ? 'border-red-400 bg-red-50/30' : 'border-rose-200'
                }`}
              />
              {hostErrors.dates && (
                <p id="host-dates-error" className="mt-1 text-[11px] font-medium text-red-700">
                  {hostErrors.dates}
                </p>
              )}
            </div>
          </div>

          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setHostErrors({});
                setShowHostForm(false);
              }}
              className="min-h-9 cursor-pointer rounded-xl border border-rose-200 px-3 py-1.5 text-xs font-semibold text-muted"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-9 cursor-pointer rounded-xl bg-rose-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-rose-700"
            >
              Publish Couple Trip
            </button>
          </div>
        </form>
      )}

      {/* Joinable Couples Departures */}
      <section className="space-y-3">
        <div>
          <p className="font-romance text-lg leading-none text-rose-600">
            double-date adventures
          </p>
          <h2 className="font-editorial text-xl font-bold text-ink">
            Joinable Couple Trips to {destination.name}
          </h2>
          <p className="text-xs text-subtle">
            Other couples traveling on these dates — join a cohort to co-explore, split boats/cabs, and save on group charters.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {groupTrips.map((trip) => {
            const isJoined = joinedTripId === trip.id;
            const currentCount = trip.joinedCouples.length + (isJoined ? 1 : 0);
            const spotsLeft = Math.max(0, trip.maxCouples - currentCount);

            return (
              <div
                key={trip.id}
                className={`flex flex-col justify-between rounded-2xl border p-5 transition ${
                  isJoined
                    ? 'border-emerald-400 bg-emerald-50/30 shadow-md ring-1 ring-emerald-200'
                    : 'border-rose-200/80 bg-white shadow-xs hover:border-rose-300'
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-bold text-rose-900">
                      <Calendar className="h-3 w-3" aria-hidden="true" /> {trip.datesLabel} • {trip.nights}N
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                      <BadgePercent className="h-3 w-3" aria-hidden="true" /> Save ~{trip.sharedSavingsPercent}% together
                    </span>
                  </div>

                  <h3 className="mt-2.5 text-base font-bold text-ink">
                    {trip.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-subtle">
                    Hosted by <strong>{trip.hostCouple}</strong> • Ages {trip.ageRange} • Focus:{' '}
                    <span className="font-semibold text-rose-800">{trip.vibeFocus}</span>
                  </p>

                  {/* Avatar Stack */}
                  <div className="mt-3 flex items-center justify-between rounded-xl bg-rose-50/50 px-3 py-2">
                    <div className="flex items-center gap-2">
                      <div className="flex -space-x-2">
                        {trip.joinedCouples.map((c) => (
                          <span
                            key={c.id}
                            title={c.names}
                            className={`flex h-7 w-7 items-center justify-center rounded-full text-[10px] font-bold text-white ring-2 ring-white ${c.avatarColor}`}
                          >
                            {c.initials}
                          </span>
                        ))}
                        {isJoined && (
                          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-ink text-[10px] font-bold text-white ring-2 ring-white">
                            YOU
                          </span>
                        )}
                      </div>
                      <span className="text-xs font-semibold text-ink">
                        {currentCount}/{trip.maxCouples} Couples Joined
                      </span>
                    </div>
                    <span className="text-[11px] font-semibold text-amber-800">
                      {spotsLeft === 0 ? 'Full' : `${spotsLeft} couple spots left`}
                    </span>
                  </div>

                  <ul className="mt-3 space-y-1">
                    {trip.groupPerks.map((perk) => (
                      <li
                        key={perk}
                        className="flex items-start gap-1.5 text-xs text-muted"
                      >
                        <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-600" aria-hidden="true" />
                        <span>{perk}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-4 border-t border-rose-100 pt-3">
                  <button
                    type="button"
                    aria-pressed={isJoined}
                    onClick={() => onToggleJoinTrip(trip.id)}
                    className={`flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                      isJoined
                        ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                        : 'bg-rose-600 text-white hover:bg-rose-700'
                    }`}
                  >
                    {isJoined ? (
                      <>
                        <Check className="h-4 w-4" aria-hidden="true" /> Joined This Couple Trip (Click to Leave)
                      </>
                    ) : (
                      <>
                        <UserPlus className="h-4 w-4" aria-hidden="true" /> Join This Couple Trip
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Meet the Other Couples Going */}
      <section className="rounded-2xl border border-rose-200/80 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-editorial text-xl font-bold text-ink">
              Couples Also Visiting {destination.name}
            </h2>
            <p className="text-xs text-subtle">
              Verified duo profiles open to double-date dinners, boat splits & sunrise trails.
            </p>
          </div>
          <span className="rounded-full bg-rose-50 px-3 py-1 text-xs font-bold text-rose-800">
            {uniqueCouples.length} Active Couples
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          {uniqueCouples.map((couple) => {
            const waved = Boolean(wavedCoupleIds[couple.id]);
            return (
              <div
                key={couple.id}
                className="flex flex-col justify-between rounded-2xl border border-rose-100 bg-[#FFFCFA] p-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${couple.avatarColor}`}
                      >
                        {couple.initials}
                      </span>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <h3 className="text-sm font-bold text-ink">
                            {couple.names}
                          </h3>
                          {couple.verified && (
                            <ShieldCheck
                              className="h-4 w-4 text-emerald-600"
                              aria-label="Verified couple"
                            />
                          )}
                        </div>
                        <p className="text-[11px] text-subtle">
                          {couple.ages} • From {couple.city} • Staying in {couple.stayingArea}
                        </p>
                      </div>
                    </div>
                    <span className="rounded-full bg-emerald-50 px-2 py-0.5 font-mono text-[11px] font-bold text-emerald-800">
                      {couple.compatibility}% Vibe Match
                    </span>
                  </div>

                  <p className="mt-2.5 text-xs leading-relaxed text-muted">
                    {couple.bio}
                  </p>

                  <div className="mt-2 rounded-xl bg-amber-50/70 p-2.5 text-[11px] text-amber-950">
                    <strong>Open to:</strong> {couple.lookingFor}
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between gap-2 border-t border-rose-100 pt-2.5">
                  <div className="flex flex-wrap gap-1">
                    {couple.vibes.map((v) => (
                      <span
                        key={v}
                        className="rounded-full bg-rose-100/70 px-2 py-0.5 text-[10px] font-semibold text-rose-900"
                      >
                        {v}
                      </span>
                    ))}
                  </div>
                  <button
                    type="button"
                    aria-pressed={waved}
                    aria-label={waved ? `Connected with ${couple.names}` : `Say hi to ${couple.names}`}
                    onClick={() => onToggleWave(couple.id)}
                    className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                      waved
                        ? 'bg-emerald-600 text-white'
                        : 'border border-rose-300 bg-white text-rose-700 hover:bg-rose-50'
                    }`}
                  >
                    {waved ? (
                      <>
                        <Check className="h-3.5 w-3.5" aria-hidden="true" /> Connected
                      </>
                    ) : (
                      <>
                        <HandHeart className="h-3.5 w-3.5" aria-hidden="true" /> Say Hi
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Shared Meetups & Live Lounge Grid */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Shared Meetups (6 cols) */}
        <section className="rounded-2xl border border-rose-200/80 bg-white p-5 shadow-xs lg:col-span-6">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-rose-600" aria-hidden="true" />
            <h2 className="font-editorial text-lg font-bold text-ink">
              Couple Meetups & Split Charters
            </h2>
          </div>
          <p className="mt-0.5 text-xs text-subtle">
            Drop into an open couple meetup to share experiences & split private charter costs.
          </p>

          <div className="mt-3 space-y-3">
            {meetups.length === 0 ? (
              <p className="rounded-xl bg-rose-50/50 p-4 text-xs text-subtle">
                No meetups posted yet for {destination.name} — start one in the Lounge chat!
              </p>
            ) : (
              meetups.map((mu) => {
                const joined = Boolean(joinedMeetupIds[mu.id]);
                const going = mu.couplesGoing + (joined ? 1 : 0);
                return (
                  <div
                    key={mu.id}
                    className="rounded-2xl border border-rose-100 bg-[#FFFCFA] p-3.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                          Day {mu.dayNumber} • {mu.timeSlot}
                        </span>
                        <h4 className="mt-1 text-sm font-bold text-ink">
                          {mu.title}
                        </h4>
                        <p className="flex items-center gap-1 text-[11px] text-subtle">
                          <MapPin className="h-3 w-3 text-rose-500" aria-hidden="true" /> {mu.spot} • Host:{' '}
                          {mu.hostNames}
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="font-mono text-sm font-bold text-emerald-700">
                          {formatMoney(mu.costPerCoupleINR, currency)}
                        </div>
                        <div className="text-[10px] text-subtle">per couple</div>
                      </div>
                    </div>
                    <p className="mt-2 text-[11px] text-muted">{mu.note}</p>
                    <div className="mt-2.5 flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-rose-800">
                        {going}/{mu.maxCouples} couples going
                      </span>
                      <button
                        type="button"
                        aria-pressed={joined}
                        onClick={() => {
                          onToggleMeetup(mu.id);
                          setStatusMessage(
                            joined ? `Removed RSVP for ${mu.title}` : `RSVP confirmed for ${mu.title}`
                          );
                        }}
                        className={`min-h-8 cursor-pointer rounded-xl px-3 py-1.5 text-xs font-bold ${
                          joined
                            ? 'bg-emerald-600 text-white'
                            : 'bg-plum-950 text-white hover:bg-rose-700'
                        }`}
                      >
                        {joined ? 'RSVP’d' : 'Join Meetup'}
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* Couples Trip Lounge Chat (6 cols) */}
        <section className="flex flex-col justify-between rounded-2xl border border-rose-200/80 bg-white p-5 shadow-xs lg:col-span-6">
          <div>
            <div className="flex items-center gap-2">
              <MessageCircle className="h-5 w-5 text-amber-700" aria-hidden="true" />
              <h2 className="font-editorial text-lg font-bold text-ink">
                {destination.name} Couples Lounge
              </h2>
            </div>
            <p className="mt-0.5 text-xs text-subtle">
              Coordinate sunset boats, double-date tables, or airport cab shares with fellow couples.
            </p>

            <div className="mt-3 max-h-64 space-y-2.5 overflow-y-auto pr-1">
              {loungeMessages.length === 0 ? (
                <p className="rounded-xl bg-rose-50/40 p-4 text-xs text-subtle">
                  Say hello to other couples planning a trip to {destination.name}!
                </p>
              ) : (
                loungeMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className="rounded-2xl border border-rose-100 bg-rose-50/40 p-3 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-ink">
                        {msg.senderNames}{' '}
                        <span className="font-normal text-subtle">
                          ({msg.senderCity})
                        </span>
                      </span>
                      <span className="text-[10px] text-hint">{msg.timeLabel}</span>
                    </div>
                    <p className="mt-1 leading-relaxed text-muted">{msg.text}</p>
                  </div>
                ))
              )}
              <div ref={chatEndRef} />
            </div>
          </div>

          <div className="mt-3 border-t border-rose-100 pt-3">
            <div className="mb-2 flex flex-wrap gap-1.5">
              {icebreakers.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => {
                    setDraftMessage(prompt);
                    setChatError('');
                  }}
                  className="cursor-pointer rounded-full border border-rose-200 bg-rose-50/50 px-2.5 py-1 text-[10px] font-semibold text-rose-800 hover:bg-rose-100"
                >
                  + {prompt}
                </button>
              ))}
            </div>
            <form noValidate onSubmit={handleChatSubmit}>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={draftMessage}
                  aria-invalid={Boolean(chatError)}
                  aria-describedby={chatError ? 'lounge-chat-error' : undefined}
                  onChange={(e) => {
                    setDraftMessage(e.target.value);
                    if (chatError && e.target.value.trim()) setChatError('');
                  }}
                  aria-label={`Message couples going to ${destination.name}`}
                  placeholder={`Message couples going to ${destination.name}...`}
                  className={`flex-1 rounded-xl border bg-rose-50/30 px-3 py-2 text-xs text-ink placeholder-hint ${
                    chatError ? 'border-red-400' : 'border-rose-200'
                  }`}
                />
                <button
                  type="submit"
                  className="inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-rose-700"
                >
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  Post
                </button>
              </div>
              {chatError && (
                <p id="lounge-chat-error" role="alert" className="mt-1.5 text-[11px] font-medium text-red-700">
                  {chatError}
                </p>
              )}
            </form>
          </div>
        </section>
      </div>
    </div>
  );
};
