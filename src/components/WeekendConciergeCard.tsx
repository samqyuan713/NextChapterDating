/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import {
  Sparkles,
  MapPin,
  Calendar,
  Compass,
  Volume2,
  MessageSquare,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  Heart,
  Briefcase,
  Lock,
  Crown
} from "lucide-react";
import { Profile, CuratedIntroduction, MembershipTier } from "../types";
import { audioVoiceService } from "../lib/audioService";

interface WeekendConciergeCardProps {
  curatedIntro: CuratedIntroduction;
  companion: Profile;
  membershipTier: MembershipTier;
  onUpgradeToPatron: () => void;
  onConnect: (companion: Profile, initialMessage?: string) => void;
}

export const WeekendConciergeCard: React.FC<WeekendConciergeCardProps> = ({
  curatedIntro,
  companion,
  membershipTier,
  onUpgradeToPatron,
  onConnect,
}) => {
  const [isExpanded, setIsExpanded] = useState<boolean>(true);
  const [isPlayingVoice, setIsPlayingVoice] = useState<boolean>(false);

  const isPatron = membershipTier === "patron";
  const isClub = membershipTier === "club";

  const handleToggleVoice = () => {
    if (isPlayingVoice) {
      audioVoiceService.stop();
      setIsPlayingVoice(false);
    } else {
      if (companion.voiceGreeting) {
        setIsPlayingVoice(true);
        audioVoiceService.playGreeting(
          companion.id,
          companion.voiceGreeting.transcript,
          companion.voiceGreeting.durationSeconds,
          companion.gender || "Neutral"
        );
      }
    }
  };

  return (
    <div className="bg-white border border-stone-200/90 rounded-2xl p-5 sm:p-6 shadow-2xs transition-all text-left">
      {/* Header Bar */}
      <div className="flex items-center justify-between gap-3 flex-wrap mb-4">
        <div className="flex items-center gap-2.5">
          <span className="p-2 rounded-xl bg-amber-50 text-amber-700 border border-amber-200/80">
            <Crown className="w-4 h-4 text-amber-600" />
          </span>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-serif font-semibold text-base sm:text-lg text-stone-900">
                Concierge · Weekend Introduction
              </h3>
              <span className="px-2 py-0.5 rounded-md bg-stone-900 text-amber-200 text-[10px] font-semibold uppercase tracking-wider">
                {curatedIntro.handpickedDate}
              </span>
            </div>
            <p className="text-xs text-stone-500">
              Curated introduction based on harmony alignment & comfortable distance
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-semibold tabular-nums">
            <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
            <span>{curatedIntro.matchScore}% Harmony</span>
          </span>

          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1.5 rounded-lg text-stone-500 hover:text-stone-900 hover:bg-stone-100 transition-colors cursor-pointer"
            title={isExpanded ? "Collapse Details" : "Expand Details"}
          >
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      {isExpanded && (
        <div className="space-y-4 animate-fade-in pt-1">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center bg-stone-50/70 border border-stone-200/80 rounded-xl p-4 sm:p-5">
            {/* Companion Portrait Photo */}
            <div className="md:col-span-4 flex items-center gap-3.5">
              <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden shrink-0 border border-stone-200 bg-stone-100">
                <img
                  src={companion.photoUrl}
                  alt={companion.name}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute bottom-1 right-1 p-1 bg-white/95 rounded-full shadow-2xs">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                </div>
              </div>

              <div className="min-w-0">
                <h4 className="font-serif font-semibold text-lg text-stone-900 truncate flex items-center gap-1.5 tabular-nums">
                  <span>{companion.name}</span>
                  <span className="text-sm font-sans font-normal text-stone-500">{companion.age}</span>
                </h4>
                <p className="text-xs text-stone-700 font-medium truncate flex items-center gap-1 mt-0.5">
                  <Briefcase className="w-3 h-3 text-stone-400 shrink-0" />
                  <span>{companion.occupation}</span>
                </p>
                <p className="text-xs text-stone-600 truncate flex items-center gap-1 mt-0.5 tabular-nums">
                  <MapPin className="w-3 h-3 text-emerald-600 shrink-0" />
                  <span>{companion.location}</span>
                  {companion.distanceMiles !== undefined && (
                    <span className="font-semibold text-emerald-700">
                      · {(companion.distanceKm !== undefined ? companion.distanceKm : companion.distanceMiles * 1.60934).toFixed(0)} km
                    </span>
                  )}
                </p>

                {companion.voiceGreeting && (
                  <button
                    type="button"
                    onClick={handleToggleVoice}
                    className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white hover:bg-stone-100 border border-stone-200 text-stone-800 text-[11px] font-semibold transition-colors cursor-pointer"
                  >
                    <Volume2 className={`w-3.5 h-3.5 ${isPlayingVoice ? "text-emerald-600" : "text-stone-600"}`} />
                    <span>{isPlayingVoice ? "Pause Greeting" : "Play Voice (0:18)"}</span>
                  </button>
                )}
              </div>
            </div>

            {/* Matchmaker Rationale & Suggested Rendezvous */}
            <div className="md:col-span-8 space-y-3 md:border-l md:border-stone-200/80 md:pl-5">
              <div>
                <p className="text-[11px] font-semibold text-stone-500 uppercase tracking-wider mb-1 flex items-center gap-1">
                  <Compass className="w-3.5 h-3.5 text-stone-500" />
                  <span>Concierge Matchmaker Rationale</span>
                </p>
                <p className="text-xs sm:text-sm text-stone-800 italic leading-relaxed bg-white p-2.5 rounded-lg border border-stone-200/70">
                  "{curatedIntro.conciergeRationale}"
                </p>
              </div>

              <div>
                <p className="text-[11px] font-semibold text-emerald-800 uppercase tracking-wider mb-1 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Suggested Weekend Rendezvous</span>
                </p>
                <p className="text-xs text-stone-700 font-medium">
                  {curatedIntro.suggestedRendezvous}
                </p>
              </div>

              {/* Highlight Themes */}
              <div className="flex items-center gap-1.5 flex-wrap pt-0.5 text-[11px] text-stone-600 font-medium">
                {curatedIntro.highlightThemes.map((theme, idx) => (
                  <React.Fragment key={theme}>
                    {idx > 0 && <span aria-hidden="true" className="text-stone-300">·</span>}
                    <span>{theme}</span>
                  </React.Fragment>
                ))}
              </div>
            </div>
          </div>

          {/* Action Row */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
            <div className="text-xs text-stone-500 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Identity Verified by Silver Shield</span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {isPatron || isClub ? (
                <button
                  type="button"
                  onClick={() =>
                    onConnect(
                      companion,
                      `Hello ${companion.name}, our NextChapter Concierge introduced us for this weekend. I read about your ${companion.chapterTheme} and would love to take a leisurely stroll or chat over tea!`
                    )
                  }
                  className="px-4 py-2 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-xs font-semibold transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
                >
                  <MessageSquare className="w-4 h-4 text-rose-300" />
                  <span>Accept Introduction & Open Dialogue</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onUpgradeToPatron}
                  className="px-4 py-2 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-xs font-semibold transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
                >
                  <Lock className="w-4 h-4 text-amber-300" />
                  <span>Unlock Weekly Concierge Introductions ($49.99/mo)</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
