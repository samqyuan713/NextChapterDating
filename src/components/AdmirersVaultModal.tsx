/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import {
  Heart,
  Sparkles,
  Lock,
  Unlock,
  ShieldCheck,
  MessageSquare,
  Volume2,
  X,
  CheckCircle2,
  MapPin,
  Briefcase,
  ChevronRight,
  UserCheck
} from "lucide-react";
import { Profile, MembershipTier } from "../types";
import { audioVoiceService } from "../lib/audioService";

interface AdmirersVaultModalProps {
  isOpen: boolean;
  onClose: () => void;
  admirers: Profile[];
  userProfile: any;
  membershipTier: MembershipTier;
  onUpgradeToClub: () => void;
  onUpgradeToPatron: () => void;
  onMatchBack: (companion: Profile) => void;
}

export const AdmirersVaultModal: React.FC<AdmirersVaultModalProps> = ({
  isOpen,
  onClose,
  admirers,
  userProfile,
  membershipTier,
  onUpgradeToClub,
  onUpgradeToPatron,
  onMatchBack
}) => {
  const [revealedSampleId, setRevealedSampleId] = useState<string | null>(null);
  const [playingVoiceId, setPlayingVoiceId] = useState<string | null>(null);

  if (!isOpen) return null;

  const isPaidMember = membershipTier === "club" || membershipTier === "patron";

  const handlePlayVoice = (companion: Profile) => {
    if (playingVoiceId === companion.id) {
      audioVoiceService.stop();
      setPlayingVoiceId(null);
    } else {
      if (companion.voiceGreeting) {
        setPlayingVoiceId(companion.id);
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-stone-950/50 backdrop-blur-xs animate-fade-in">
      <div className="bg-[#F8F7F4] border border-stone-200/90 rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-scale-up">
        {/* Top Header */}
        <div className="bg-stone-900 text-white p-5 sm:p-6 flex items-start justify-between relative shrink-0 border-b border-stone-800">
          <div className="space-y-1.5 pr-8">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="p-1.5 rounded-xl bg-white/10 border border-white/15">
                <Heart className="w-4 h-4 fill-rose-400 text-rose-400" />
              </span>
              <h2 className="font-serif font-bold text-xl sm:text-2xl text-white tracking-tight">
                Salon Admirers Vault
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-200 border border-rose-400/30 text-xs font-semibold tabular-nums">
                {admirers.length} Interested Hearts
              </span>
            </div>
            <p className="text-xs text-stone-300 leading-relaxed max-w-xl">
              These mature companions have thoughtfully reviewed your life story, chapter themes, and passions, and expressed interest in connecting.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-all cursor-pointer shrink-0 border border-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
            title="Close Vault"
            aria-label="Close Vault"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tier Status Ribbon */}
        <div className="px-5 py-3 bg-white border-b border-stone-200/80 flex items-center justify-between flex-wrap gap-2 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-stone-700">Your Membership Tier:</span>
            {membershipTier === "patron" ? (
              <span className="px-2.5 py-0.5 rounded-full bg-stone-900 text-amber-200 font-bold uppercase text-[10px] tracking-wider flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-300" />
                <span>Concierge Patron</span>
              </span>
            ) : membershipTier === "club" ? (
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold uppercase text-[10px] tracking-wider flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-emerald-600" />
                <span>Club Member (Full Access)</span>
              </span>
            ) : (
              <span className="px-2.5 py-0.5 rounded-full bg-stone-100 text-stone-700 border border-stone-200 font-bold uppercase text-[10px] tracking-wider">
                Guest of the Salon (Free Tier)
              </span>
            )}
          </div>

          {!isPaidMember ? (
            <button
              type="button"
              onClick={onUpgradeToClub}
              className="px-3 py-1.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-semibold text-xs shadow-2xs transition-all cursor-pointer flex items-center gap-1.5 tabular-nums"
            >
              <Unlock className="w-3.5 h-3.5 text-amber-300" />
              <span>Unlock All with Club Pass ($19.99/mo)</span>
            </button>
          ) : (
            <span className="text-[11px] font-semibold text-emerald-800 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>All portraits unblurred & instant matching active</span>
            </span>
          )}
        </div>

        {/* Admirers List Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-4 flex-1">
          {admirers.length === 0 ? (
            <div className="text-center py-12 space-y-3">
              <div className="w-16 h-16 rounded-full bg-white border border-stone-200 flex items-center justify-center mx-auto text-stone-500">
                <Heart className="w-7 h-7 text-stone-400" />
              </div>
              <h3 className="font-serif font-bold text-lg text-stone-900">Your Vault Is Gathering Admirers</h3>
              <p className="text-xs text-stone-600 max-w-sm mx-auto leading-relaxed">
                As local companions explore your profile card, incoming interest signals will arrive here in your private Salon Vault.
              </p>
            </div>
          ) : (
            admirers.map((admirer, index) => {
              const isSampleRevealed = revealedSampleId === admirer.id;
              const isRevealed = isPaidMember || isSampleRevealed;
              const sharedInterests = (admirer.interests || []).filter((i) =>
                (userProfile?.interests || []).some((ui: string) => ui.toLowerCase() === i.toLowerCase())
              );

              return (
                <div
                  key={admirer.id}
                  className="bg-white border border-stone-200/90 rounded-2xl p-4 sm:p-5 shadow-2xs hover:shadow-sm transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative overflow-hidden group"
                >
                  {/* Left: Avatar + Details */}
                  <div className="flex items-start gap-4 min-w-0 flex-1">
                    {/* Portrait Photo (Clear vs Frosted/Blurred) */}
                    <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden shrink-0 border border-stone-200 shadow-2xs bg-stone-100">
                      <img
                        src={admirer.photoUrl}
                        alt={isRevealed ? admirer.name : "Admirer silhouette"}
                        className={`w-full h-full object-cover transition-all duration-500 ${
                          isRevealed ? "filter-none" : "filter blur-md scale-110 select-none"
                        }`}
                        referrerPolicy="no-referrer"
                      />
                      {!isRevealed && (
                        <div className="absolute inset-0 bg-stone-900/35 backdrop-blur-xs flex flex-col items-center justify-center text-white p-1 text-center">
                          <Lock className="w-5 h-5 text-white drop-shadow" />
                          <span className="text-[9px] font-bold mt-0.5 uppercase tracking-wider text-stone-100">
                            Blurred
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Bio Snippet & Demographic Highlights */}
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-serif font-bold text-lg text-stone-900 truncate tabular-nums">
                          {isRevealed ? `${admirer.name}, ${admirer.age}` : `${admirer.name.charAt(0)}***, ${admirer.age}`}
                        </h3>
                        {isRevealed && (
                          <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 font-semibold border border-emerald-200">
                            <ShieldCheck className="w-3 h-3 text-emerald-600" />
                            <span>Verified Mature Member</span>
                          </span>
                        )}
                        <span className="text-[11px] text-stone-600 font-medium bg-stone-100 px-2 py-0.5 rounded-md border border-stone-200/80">
                          Expressed interest recently
                        </span>
                      </div>

                      <div className="flex items-center gap-3 text-xs text-stone-700 flex-wrap">
                        <span className="flex items-center gap-1 font-medium">
                          <Briefcase className="w-3.5 h-3.5 text-stone-500 shrink-0" />
                          <span>{admirer.occupation}</span>
                        </span>
                        <span className="flex items-center gap-1 text-stone-600 tabular-nums">
                          <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span>{admirer.location}</span>
                          {admirer.distanceMiles !== undefined && (
                            <span className="text-stone-500">({(admirer.distanceKm !== undefined ? admirer.distanceKm : admirer.distanceMiles * 1.60934).toFixed(0)} km)</span>
                          )}
                        </span>
                      </div>

                      {/* Shared Passions Hook */}
                      <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
                        {sharedInterests.length > 0 ? (
                          <>
                            <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider">
                              Shared Passions:
                            </span>
                            {sharedInterests.map((interest) => (
                              <span
                                key={interest}
                                className="text-[10px] px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-900 font-semibold"
                              >
                                {interest}
                              </span>
                            ))}
                          </>
                        ) : (
                          <span className="text-xs italic text-stone-600 line-clamp-1">
                            "{admirer.chapterTheme}"
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right: Actions */}
                  <div className="flex flex-row md:flex-col items-center md:items-end justify-between w-full md:w-auto gap-2 shrink-0 border-t md:border-t-0 border-stone-100 pt-3 md:pt-0">
                    {isRevealed ? (
                      <>
                        <button
                          type="button"
                          onClick={() => onMatchBack(admirer)}
                          className="flex-1 md:flex-initial py-2 px-4 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-xs font-semibold transition-all cursor-pointer shadow-2xs flex items-center justify-center gap-1.5"
                        >
                          <MessageSquare className="w-3.5 h-3.5 text-rose-300" />
                          <span>Match Back & Chat</span>
                        </button>

                        {admirer.voiceGreeting && (
                          <button
                            type="button"
                            onClick={() => handlePlayVoice(admirer)}
                            className="py-1.5 px-3 bg-white hover:bg-stone-50 text-stone-800 border border-stone-200 rounded-xl text-[11px] font-semibold transition-all cursor-pointer flex items-center gap-1.5"
                          >
                            <Volume2 className={`w-3.5 h-3.5 ${playingVoiceId === admirer.id ? "text-emerald-600" : "text-stone-600"}`} />
                            <span>{playingVoiceId === admirer.id ? "Pause Voice" : "Voice Note"}</span>
                          </button>
                        )}
                      </>
                    ) : (
                      <>
                        {index === 0 && !revealedSampleId ? (
                          <button
                            type="button"
                            onClick={() => setRevealedSampleId(admirer.id)}
                            className="py-2 px-3.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-semibold transition-all cursor-pointer shadow-2xs flex items-center gap-1.5"
                          >
                            <Sparkles className="w-3.5 h-3.5 text-emerald-200" />
                            <span>Reveal 1 Free Teaser</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={onUpgradeToClub}
                            className="py-2 px-3.5 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-xs font-semibold transition-all cursor-pointer shadow-2xs flex items-center gap-1.5"
                          >
                            <Lock className="w-3.5 h-3.5 text-amber-300" />
                            <span>Unlock with Club Pass</span>
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Bottom Subscription Upsell Banner (for free users) */}
        {!isPaidMember && (
          <div className="bg-white border-t border-stone-200/80 p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
            <div className="space-y-0.5 text-left">
              <p className="font-serif font-bold text-sm text-stone-900 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-600" />
                <span>NextChapter Club Membership & Concierge Tiers</span>
              </p>
              <p className="text-xs text-stone-600">
                Unlock all blurred admirers, listen to full voice greetings, and receive curated weekend companion introductions.
              </p>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                type="button"
                onClick={onUpgradeToClub}
                className="flex-1 sm:flex-initial px-4 py-2.5 bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold rounded-xl shadow-2xs transition-all cursor-pointer whitespace-nowrap tabular-nums"
              >
                Join Club ($19.99/mo)
              </button>
              <button
                type="button"
                onClick={onUpgradeToPatron}
                className="flex-1 sm:flex-initial px-4 py-2.5 bg-stone-100 hover:bg-stone-200 text-stone-900 border border-stone-200 text-xs font-semibold rounded-xl shadow-2xs transition-all cursor-pointer whitespace-nowrap tabular-nums"
              >
                Patron ($49.99/mo)
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
