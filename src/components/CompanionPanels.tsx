import React, { useRef, useEffect, useState, useMemo } from "react";
import { createPortal } from "react-dom";
import { apiFetch, safeJsonFetch } from "../lib/api";
import { 
  Compass, Search, MessageSquare, Coffee, BookOpen, Heart, MapPin, 
  Sparkles, Ruler, Scale, ChevronRight, Send, Loader2, CheckCircle2, 
  SlidersHorizontal, User, Disc, Volume2, Play, Pause, Music, Save, Trash2, Plus,
  Navigation, Radio, LocateFixed, ChevronDown, Target, X,
  Shield, ShieldAlert, ShieldCheck, Lock, Unlock, ExternalLink, AlertTriangle, Crown, MessageCircle,
  GraduationCap, Clock,
  Mail, MailOpen, Star, Paperclip, ArrowUpDown, Calendar, Inbox, Check
} from "lucide-react";
import { Profile, Message, CompatibilityAnalysis } from "../types";
import { formatDistance, POPULAR_CITY_PRESETS, getPresetsForLocation } from "../lib/locationService";
import { filterCompanions } from "../data/mockProfiles";
import { detectPlatformLeakage, CURATED_DAILY_PROMPTS, CuratedDailyPrompt, getCompanionPromptReflection } from "../lib/safetyGuard";
import { VoiceGreetingPlayer } from "./VoiceGreetingPlayer";
import { audioVoiceService } from "../lib/audioService";
import { 
  resolveCompanionEmailData, 
  getCompanionLetter, 
  EmailInboxItemData 
} from "../data/companionCorrespondence";

// Constant presets matching App.tsx
const INTERESTS_PRESETS = [
  "Sourdough Baking", "Watercolor Painting", "Organic Gardening",
  "Classical Music", "Sailing & Boating", "Vintage Literature",
  "Couples Travel", "Chai & Conversations", "Book Clubs & Literature",
  "Pickleball & Tennis", "Hiking & Nature Walks", "Creative Writing",
  "Art History & Museums", "Acoustic Guitar", "Mindful Yoga & Tea"
];

const HEIGHT_OPTIONS = Array.from({ length: 25 }, (_, i) => 54 + i); // 4'6" to 6'6"

function formatHeight(inches: number): string {
  const ft = Math.floor(inches / 12);
  const inch = inches % 12;
  const cm = Math.round(inches * 2.54);
  return `${ft}'${inch}" (${cm} cm)`;
}

/**
 * Formats a message timestamp to include both Date and Time.
 * If today: "Today, 11:19 PM"
 * If yesterday: "Yesterday, 11:19 PM"
 * If same year: "Sep 17, 11:19 PM"
 * If different year: "Sep 17, 2025, 11:19 PM"
 */
export function formatMessageTimestamp(timestampStr: string): string {
  try {
    const d = new Date(timestampStr);
    if (isNaN(d.getTime())) return timestampStr;

    const now = new Date();
    const isToday =
      d.getDate() === now.getDate() &&
      d.getMonth() === now.getMonth() &&
      d.getFullYear() === now.getFullYear();

    const yesterday = new Date(now);
    yesterday.setDate(now.getDate() - 1);
    const isYesterday =
      d.getDate() === yesterday.getDate() &&
      d.getMonth() === yesterday.getMonth() &&
      d.getFullYear() === yesterday.getFullYear();

    const timeStr = d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

    if (isToday) {
      return `Today, ${timeStr}`;
    } else if (isYesterday) {
      return `Yesterday, ${timeStr}`;
    } else {
      const isSameYear = d.getFullYear() === now.getFullYear();
      const dateStr = d.toLocaleDateString([], {
        month: "short",
        day: "numeric",
        ...(isSameYear ? {} : { year: "numeric" })
      });
      return `${dateStr}, ${timeStr}`;
    }
  } catch {
    return timestampStr;
  }
}

/**
 * Formats a timestamp concisely for inbox thread previews (e.g. "Just now", "5m ago", "11:19 AM", "Yesterday", "Sep 17").
 */
export function formatInboxTimestamp(timestampStr: string): string {
  try {
    const d = new Date(timestampStr);
    if (isNaN(d.getTime())) return "";

    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffMin = Math.floor(diffMs / 60000);

    if (diffMin < 1) return "Just now";
    if (diffMin < 60) return `${diffMin}m ago`;

    const isToday =
      d.getDate() === now.getDate() &&
      d.getMonth() === now.getMonth() &&
      d.getFullYear() === now.getFullYear();

    if (isToday) {
      return d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
    }

    const yesterday = new Date(now);
    yesterday.setDate(now.getDate() - 1);
    const isYesterday =
      d.getDate() === yesterday.getDate() &&
      d.getMonth() === yesterday.getMonth() &&
      d.getFullYear() === yesterday.getFullYear();

    if (isYesterday) {
      return "Yesterday";
    }

    const isSameYear = d.getFullYear() === now.getFullYear();
    return d.toLocaleDateString([], {
      month: "short",
      day: "numeric",
      ...(isSameYear ? {} : { year: "numeric" })
    });
  } catch {
    return "";
  }
}

/**
 * Returns a clean day/date header label for grouping messages in chat stream.
 */
export function getMessageDateHeader(timestampStr: string): string {
  try {
    const d = new Date(timestampStr);
    if (isNaN(d.getTime())) return "";

    const now = new Date();
    const isToday =
      d.getDate() === now.getDate() &&
      d.getMonth() === now.getMonth() &&
      d.getFullYear() === now.getFullYear();

    const yesterday = new Date(now);
    yesterday.setDate(now.getDate() - 1);
    const isYesterday =
      d.getDate() === yesterday.getDate() &&
      d.getMonth() === yesterday.getMonth() &&
      d.getFullYear() === yesterday.getFullYear();

    if (isToday) return "Today";
    if (isYesterday) return "Yesterday";

    return d.toLocaleDateString([], {
      weekday: "short",
      month: "short",
      day: "numeric",
      ...(d.getFullYear() === now.getFullYear() ? {} : { year: "numeric" })
    });
  } catch {
    return "";
  }
}

// Sparks mapping matching App.tsx
const CONVERSATION_SPARKS: Record<string, string[]> = {
  "companion-arthur": [
    "What is your absolute favorite piece of literature to read on a slow rainy afternoon?",
    "I would love to hear your favorite story or memory from your teaching years.",
    "Which cozy local spot in Sausalito is your favorite place to unwind?"
  ],
  "companion-evelyn": [
    "Could you describe the most beautiful sunset you've ever painted?",
    "What does a perfect quiet morning of watercolors look like to you?",
    "Where is your favorite scenic nature view around Northern California?"
  ],
  "companion-sanjay": [
    "What is your favorite blend of tea for peaceful morning reflection?",
    "I'd love to hear how you integrate mindfulness and gratitude into daily retired life.",
    "What are some of your favorite local garden paths to walk on?"
  ],
  "companion-eleanor": [
    "Which piece of music brings you the most profound sense of comfort or nostalgia?",
    "If we were to co-write a story, what era or setting would you choose?",
    "What is the most beautiful coastal town you've visited on your travels?"
  ]
};

// Component 1: Discovery Compass
interface DiscoveryCompassProps {
  matches: Profile[];
  compatibilityReports: Record<string, CompatibilityAnalysis>;
  searchKeyword: string;
  setSearchKeyword: (val: string) => void;
  searchGender: string;
  setSearchGender: (val: string) => void;
  searchAgeMin: number;
  setSearchAgeMin: (val: number) => void;
  searchAgeMax: number;
  setSearchAgeMax: (val: number) => void;
  searchHeightMin: number;
  setSearchHeightMin: (val: number) => void;
  searchHeightMax: number;
  setSearchHeightMax: (val: number) => void;
  searchWeightMin: number;
  setSearchWeightMin: (val: number) => void;
  searchWeightMax: number;
  setSearchWeightMax: (val: number) => void;
  searchSelectedHobbies: string[];
  setSearchSelectedHobbies: (val: string[]) => void;
  compassFocus: string;
  setCompassFocus: (val: string) => void;
  setSelectedMatch: (profile: Profile) => void;
  setActiveTab: (tab: string) => void;
  userLocation?: { latitude: number; longitude: number; city?: string; source: string } | null;
  onDetectLocation?: () => void;
  isLocating?: boolean;
  locationStatus?: string;
  nearbyRadiusMiles?: number;
  setNearbyRadiusMiles?: (val: number) => void;
  onlyShowNearby?: boolean;
  setOnlyShowNearby?: (val: boolean) => void;
  sortByDistance?: boolean;
  setSortByDistance?: (val: boolean) => void;
  onSelectPresetCity?: (city: string) => void;
  userProfile?: {
    name?: string;
    age?: number;
    location?: string;
    interests?: string[];
    bio?: string;
    relationshipGoal?: string;
  } | null;
  onExploreInDeck?: () => void;
  onResetAllFilters?: () => void;
}

export const DiscoveryCompassPanel: React.FC<DiscoveryCompassProps> = ({
  matches,
  compatibilityReports,
  searchKeyword,
  setSearchKeyword,
  searchGender,
  setSearchGender,
  searchAgeMin,
  setSearchAgeMin,
  searchAgeMax,
  setSearchAgeMax,
  searchHeightMin,
  setSearchHeightMin,
  searchHeightMax,
  setSearchHeightMax,
  searchWeightMin,
  setSearchWeightMin,
  searchWeightMax,
  setSearchWeightMax,
  searchSelectedHobbies,
  setSearchSelectedHobbies,
  compassFocus,
  setCompassFocus,
  setSelectedMatch,
  setActiveTab,
  userLocation,
  onDetectLocation,
  isLocating,
  locationStatus,
  nearbyRadiusMiles = 50,
  setNearbyRadiusMiles,
  onlyShowNearby = false,
  setOnlyShowNearby,
  sortByDistance = false,
  setSortByDistance,
  onSelectPresetCity,
  userProfile,
  onExploreInDeck,
  onResetAllFilters
}) => {
  const displayCompanions = useMemo(() => {
    return filterCompanions(matches, {
      searchGender,
      searchAgeMin,
      searchAgeMax,
      searchHeightMin,
      searchHeightMax,
      searchWeightMin,
      searchWeightMax,
      searchSelectedHobbies,
      searchKeyword,
      onlyShowNearby,
      nearbyRadiusMiles,
      sortByDistance
    });
  }, [
    matches,
    searchGender,
    searchAgeMin,
    searchAgeMax,
    searchHeightMin,
    searchHeightMax,
    searchWeightMin,
    searchWeightMax,
    searchSelectedHobbies,
    searchKeyword,
    onlyShowNearby,
    nearbyRadiusMiles,
    sortByDistance
  ]);

  const handleReset = () => {
    if (onResetAllFilters) {
      onResetAllFilters();
    } else {
      setSearchGender("All");
      setSearchAgeMin(35);
      setSearchAgeMax(85);
      setSearchHeightMin(54);
      setSearchHeightMax(78);
      setSearchWeightMin(100);
      setSearchWeightMax(240);
      setSearchSelectedHobbies([]);
      setSearchKeyword("");
      setCompassFocus("all");
      if (setOnlyShowNearby) setOnlyShowNearby(false);
    }
  };

  const handleAlignWithMyProfile = () => {
    const age = userProfile?.age || 50;
    setSearchAgeMin(Math.max(35, age - 10));
    setSearchAgeMax(Math.min(85, age + 10));
    setSearchGender("All");
    if (userProfile?.interests && userProfile.interests.length > 0) {
      setSearchSelectedHobbies(userProfile.interests);
    }
    setSearchKeyword("");
    setCompassFocus("all");
    if (setOnlyShowNearby) setOnlyShowNearby(true);
    if (setNearbyRadiusMiles) setNearbyRadiusMiles(50);
  };

  return (
    <div id="compass-pane" className="space-y-6 animate-fade-in w-full">
      <div className="bg-white border border-stone-200/90 rounded-2xl p-5 md:p-6 shadow-2xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="space-y-1">
          <h2 className="text-2xl font-serif font-bold text-stone-900 flex items-center gap-2 tracking-tight">
            <Compass className="w-5 h-5 text-emerald-600" />
            <span>Discovery Compass</span>
          </h2>
          <p className="text-xs sm:text-sm text-stone-600 max-w-2xl">
            Filter by physical metrics, recreation interests, or use our visual Alignment Dial to tune in on companion cores.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          {userProfile && (
            <button
              type="button"
              onClick={handleAlignWithMyProfile}
              title="Filter companions matching your age range, interests and Singapore proximity"
              className="px-3 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 font-semibold border border-emerald-200 rounded-xl transition-all text-xs cursor-pointer flex items-center gap-1.5"
            >
              <Target className="w-3.5 h-3.5 text-emerald-700" />
              <span>Align with My Profile</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleReset}
            className="px-3 py-2 bg-white hover:bg-stone-50 text-stone-700 font-semibold border border-stone-200 rounded-xl transition-all text-xs cursor-pointer"
          >
            Reset All Filters
          </button>
          {onExploreInDeck && (
            <button
              type="button"
              onClick={onExploreInDeck}
              className="px-3.5 py-2 bg-stone-900 hover:bg-stone-800 text-white font-semibold rounded-xl transition-all text-xs cursor-pointer flex items-center gap-1.5 shadow-2xs tabular-nums"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Companion Cards ({displayCompanions.length})</span>
            </button>
          )}
        </div>
      </div>

      <div className="bg-white border border-stone-200/90 rounded-2xl p-6 md:p-8 shadow-2xs space-y-6">
        <div className="text-center max-w-xl mx-auto space-y-1.5">
          <h3 className="font-serif text-lg font-bold text-stone-900 flex items-center justify-center gap-2">
            <Compass className="w-5 h-5 text-emerald-600" />
            <span>The Alignment Dial</span>
          </h3>
          <p className="text-xs text-stone-600 leading-relaxed">
            Click an alignment direction on the compass to automatically tune your discovery focus toward specific companion values.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 max-w-3xl mx-auto">
          <button
            type="button"
            onClick={() => {
              setCompassFocus("all");
              setSearchKeyword("");
              setSearchSelectedHobbies([]);
            }}
            className={`p-3.5 rounded-xl border text-center transition-all cursor-pointer ${
              compassFocus === "all"
                ? "bg-stone-900 border-stone-900 text-white font-semibold shadow-2xs"
                : "bg-stone-50/70 border-stone-200 text-stone-800 hover:bg-stone-100/70"
            }`}
          >
            <span className={`block text-[10px] font-bold uppercase tracking-widest mb-1 ${compassFocus === "all" ? "text-emerald-300" : "text-emerald-600"}`}>Center</span>
            <span className="text-xs">All Connections</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setCompassFocus("intellectual");
              setSearchKeyword("");
              setSearchSelectedHobbies(["Book Clubs & Literature", "Art History & Museums", "Classical Music"]);
            }}
            className={`p-3.5 rounded-xl border text-center transition-all cursor-pointer ${
              compassFocus === "intellectual"
                ? "bg-stone-900 border-stone-900 text-white font-semibold shadow-2xs"
                : "bg-stone-50/70 border-stone-200 text-stone-800 hover:bg-stone-100/70"
            }`}
          >
            <span className={`block text-[10px] font-bold uppercase tracking-widest mb-1 ${compassFocus === "intellectual" ? "text-rose-300" : "text-rose-600"}`}>North</span>
            <span className="text-xs">Intellectual Depth</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setCompassFocus("sports");
              setSearchKeyword("");
              setSearchSelectedHobbies(["Sailing & Boating", "Hiking & Nature Walks", "Pickleball & Tennis"]);
            }}
            className={`p-3.5 rounded-xl border text-center transition-all cursor-pointer ${
              compassFocus === "sports"
                ? "bg-stone-900 border-stone-900 text-white font-semibold shadow-2xs"
                : "bg-stone-50/70 border-stone-200 text-stone-800 hover:bg-stone-100/70"
            }`}
          >
            <span className={`block text-[10px] font-bold uppercase tracking-widest mb-1 ${compassFocus === "sports" ? "text-emerald-300" : "text-emerald-600"}`}>East</span>
            <span className="text-xs">Sports & Outings</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setCompassFocus("cozy");
              setSearchKeyword("");
              setSearchSelectedHobbies(["Organic Gardening", "Sourdough Baking", "Chai & Conversations"]);
            }}
            className={`p-3.5 rounded-xl border text-center transition-all cursor-pointer ${
              compassFocus === "cozy"
                ? "bg-stone-900 border-stone-900 text-white font-semibold shadow-2xs"
                : "bg-stone-50/70 border-stone-200 text-stone-800 hover:bg-stone-100/70"
            }`}
          >
            <span className={`block text-[10px] font-bold uppercase tracking-widest mb-1 ${compassFocus === "cozy" ? "text-amber-300" : "text-amber-600"}`}>South</span>
            <span className="text-xs">Cozy Quietude</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setCompassFocus("romance");
              setSearchKeyword("");
              setSearchSelectedHobbies(["Watercolor Painting", "Couples Travel", "Sailing & Boating"]);
            }}
            className={`p-3.5 rounded-xl border text-center transition-all cursor-pointer ${
              compassFocus === "romance"
                ? "bg-stone-900 border-stone-900 text-white font-semibold shadow-2xs"
                : "bg-stone-50/70 border-stone-200 text-stone-800 hover:bg-stone-100/70"
            }`}
          >
            <span className={`block text-[10px] font-bold uppercase tracking-widest mb-1 ${compassFocus === "romance" ? "text-purple-300" : "text-purple-600"}`}>West</span>
            <span className="text-xs">Romance & Travel</span>
          </button>
        </div>
      </div>

      <div className="bg-white border border-stone-200/90 rounded-2xl p-6 md:p-8 shadow-2xs space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6">
          <div className="space-y-2 lg:col-span-1">
            <label className="block text-xs font-bold text-stone-700 uppercase tracking-widest flex items-center gap-1">
              <Search className="w-3.5 h-3.5 text-stone-500" />
              <span>Keyword Search</span>
            </label>
            <input
              type="text"
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              placeholder="Search name, occupation..."
              className="w-full bg-stone-50/70 border border-stone-200 rounded-xl px-3 py-2.5 text-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900/10 focus:bg-white transition-all text-xs font-medium"
            />
          </div>

          <div className="space-y-2 lg:col-span-1">
            <label className="block text-xs font-bold text-stone-700 uppercase tracking-widest flex items-center gap-1">
              <SlidersHorizontal className="w-3.5 h-3.5 text-stone-500" />
              <span>Gender</span>
            </label>
            <select
              value={searchGender}
              onChange={(e) => setSearchGender(e.target.value)}
              className="w-full bg-stone-50/70 border border-stone-200 rounded-xl px-2.5 py-2.5 text-stone-900 focus:outline-none focus:bg-white text-xs font-medium"
            >
              <option value="All">All Genders</option>
              <option value="Female">Female Only</option>
              <option value="Male">Male Only</option>
            </select>
          </div>

          <div className="space-y-2 lg:col-span-1">
            <label className="block text-xs font-bold text-stone-700 uppercase tracking-widest">
              <span>Age Range</span>
            </label>
            <div className="flex items-center gap-2">
              <select
                value={searchAgeMin}
                onChange={(e) => setSearchAgeMin(Number(e.target.value))}
                className="flex-1 bg-stone-50/70 border border-stone-200 rounded-xl px-2.5 py-2.5 text-stone-900 focus:outline-none text-xs font-medium tabular-nums"
              >
                {Array.from({ length: 51 }, (_, i) => 35 + i).map((age) => (
                  <option key={age} value={age}>{age}</option>
                ))}
              </select>
              <span className="text-xs text-stone-500">to</span>
              <select
                value={searchAgeMax}
                onChange={(e) => setSearchAgeMax(Number(e.target.value))}
                className="flex-1 bg-stone-50/70 border border-stone-200 rounded-xl px-2.5 py-2.5 text-stone-900 focus:outline-none text-xs font-medium tabular-nums"
              >
                {Array.from({ length: 51 }, (_, i) => 35 + i).map((age) => (
                  <option key={age} value={age}>{age}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2 lg:col-span-1">
            <label className="block text-xs font-bold text-stone-700 uppercase tracking-widest flex items-center gap-1">
              <Ruler className="w-3.5 h-3.5 text-rose-500" />
              <span>Height Range</span>
            </label>
            <div className="flex items-center gap-2">
              <select
                value={searchHeightMin}
                onChange={(e) => setSearchHeightMin(Number(e.target.value))}
                className="flex-1 bg-stone-50/70 border border-stone-200 rounded-xl px-2 py-2 text-stone-900 focus:outline-none text-xs font-medium tabular-nums"
              >
                {HEIGHT_OPTIONS.map((inch) => (
                  <option key={inch} value={inch}>
                    {formatHeight(inch)}
                  </option>
                ))}
              </select>
              <span className="text-xs text-stone-500">to</span>
              <select
                value={searchHeightMax}
                onChange={(e) => setSearchHeightMax(Number(e.target.value))}
                className="flex-1 bg-stone-50/70 border border-stone-200 rounded-xl px-2 py-2 text-stone-900 focus:outline-none text-xs font-medium tabular-nums"
              >
                {HEIGHT_OPTIONS.map((inch) => (
                  <option key={inch} value={inch}>
                    {formatHeight(inch)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2 lg:col-span-1">
            <label className="block text-xs font-bold text-stone-700 uppercase tracking-widest flex items-center gap-1">
              <Scale className="w-3.5 h-3.5 text-emerald-600" />
              <span>Weight Range</span>
            </label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                value={searchWeightMin}
                onChange={(e) => setSearchWeightMin(Number(e.target.value))}
                className="w-16 sm:w-20 bg-stone-50/70 border border-stone-200 rounded-xl px-2 py-2.5 text-stone-900 focus:outline-none text-xs font-medium text-center tabular-nums"
              />
              <span className="text-xs text-stone-500">to</span>
              <input
                type="number"
                value={searchWeightMax}
                onChange={(e) => setSearchWeightMax(Number(e.target.value))}
                className="w-16 sm:w-20 bg-stone-50/70 border border-stone-200 rounded-xl px-2 py-2.5 text-stone-900 focus:outline-none text-xs font-medium text-center tabular-nums"
              />
              <span className="text-xs text-emerald-700 font-semibold">lbs</span>
            </div>
          </div>
        </div>

        <div className="border-t border-stone-100 pt-5 space-y-3">
          <div className="flex justify-between items-center flex-wrap gap-2">
            <label className="block text-xs font-bold text-stone-700 uppercase tracking-widest tabular-nums">
              <span>Filter by Sports, Recreation & Hobbies ({searchSelectedHobbies.length} selected)</span>
            </label>
            {searchSelectedHobbies.length > 0 && (
              <button
                type="button"
                onClick={() => setSearchSelectedHobbies([])}
                className="text-[11px] text-stone-600 hover:text-stone-900 font-semibold underline transition-all cursor-pointer bg-transparent border-none"
              >
                Clear hobby selections
              </button>
            )}
          </div>
          
          <div className="flex flex-wrap gap-1.5 max-h-[160px] overflow-y-auto p-2.5 bg-stone-50/60 border border-stone-200/80 rounded-xl">
            {INTERESTS_PRESETS.map((interest) => {
              const isSelected = searchSelectedHobbies.includes(interest);
              return (
                <button
                  type="button"
                  key={interest}
                  onClick={() => {
                    if (isSelected) {
                      setSearchSelectedHobbies(searchSelectedHobbies.filter((h) => h !== interest));
                    } else {
                      setSearchSelectedHobbies([...searchSelectedHobbies, interest]);
                    }
                  }}
                  className={`text-[11px] px-3 py-1.5 rounded-lg border transition-all cursor-pointer ${
                    isSelected
                      ? "bg-stone-900 border-stone-900 text-white font-semibold"
                      : "bg-white border-stone-200 text-stone-700 hover:bg-stone-100/70"
                  }`}
                >
                  {interest}
                </button>
              );
            })}
          </div>
        </div>

        {/* GPS Proximity / Tinder-style Nearby Radar Control */}
        <div className="border-t border-stone-100 pt-5 space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div className="space-y-1">
              <label className="block text-xs font-bold text-stone-700 uppercase tracking-widest flex items-center gap-1.5">
                <LocateFixed className="w-3.5 h-3.5 text-emerald-600" />
                <span>GPS Proximity & Nearby Matching</span>
              </label>
              <p className="text-[11px] text-stone-500">
                Filter singles by distance from your current location using device GPS or local regions.
              </p>
            </div>

            <div className="flex items-center gap-2">
              {onDetectLocation && (
                <button
                  type="button"
                  onClick={onDetectLocation}
                  disabled={isLocating}
                  className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white text-xs font-semibold rounded-xl shadow-2xs transition-all cursor-pointer flex items-center gap-1.5"
                >
                  {isLocating ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Pinpointing GPS...</span>
                    </>
                  ) : (
                    <>
                      <Radio className="w-3.5 h-3.5" />
                      <span>Acquire Device GPS</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-stone-50/70 border border-stone-200/80 p-4 rounded-xl">
            {/* Detected Location Display & Preset Picker */}
            <div className="space-y-1.5">
              <span className="text-[10px] font-bold text-stone-600 uppercase tracking-wider block">
                Current Reference Location
              </span>
              <div className="flex items-center gap-1.5 text-xs text-stone-900 font-semibold bg-white px-3 py-2 rounded-xl border border-stone-200 shadow-2xs">
                <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span className="truncate tabular-nums">
                  {userLocation ? (
                    `${userLocation.city || "Detected GPS"} (${userLocation.latitude.toFixed(2)}°, ${userLocation.longitude.toFixed(2)}°)`
                  ) : (
                    "GPS not yet locked (Defaulting to Singapore)"
                  )}
                </span>
              </div>
              {onSelectPresetCity && (() => {
                const presetsData = getPresetsForLocation(userLocation?.latitude, userLocation?.longitude);
                return (
                  <div className="relative w-full max-w-full min-w-0 overflow-hidden pt-0.5">
                    <select
                      value={userLocation?.city || "Singapore"}
                      onChange={(e) => {
                        if (e.target.value) onSelectPresetCity(e.target.value);
                      }}
                      className="w-full bg-white border border-stone-200 rounded-xl px-2.5 py-1.5 pr-7 text-stone-800 text-[11px] font-medium focus:outline-none cursor-pointer truncate appearance-none block"
                    >
                      <option value="" disabled>Presets ({presetsData.regionShortBadge})...</option>
                      <optgroup label={presetsData.regionLabel}>
                        {presetsData.regionalPresets.map((preset) => (
                          <option key={preset.name} value={preset.name}>
                            {preset.flag ? `${preset.flag} ` : ""}{preset.label}
                          </option>
                        ))}
                      </optgroup>
                      {presetsData.otherPresets.length > 0 && (
                        <optgroup label="Other World Regions">
                          {presetsData.otherPresets.map((preset) => (
                            <option key={preset.name} value={preset.name}>
                              {preset.flag ? `${preset.flag} ` : ""}{preset.label}
                            </option>
                          ))}
                        </optgroup>
                      )}
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 top-0.5 flex items-center px-2 text-stone-500">
                      <ChevronDown className="w-3.5 h-3.5" />
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* Distance Radius Filter Buttons */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-[10px] font-bold text-stone-600 uppercase tracking-wider">
                <span>Maximum Radius</span>
                <span className="tabular-nums">{nearbyRadiusMiles > 0 ? `${nearbyRadiusMiles} km` : "Any distance"}</span>
              </div>
              <div className="flex flex-wrap gap-1">
                {[25, 50, 100, 200, 500].map((radius) => (
                  <button
                    key={radius}
                    type="button"
                    onClick={() => {
                      if (setNearbyRadiusMiles) setNearbyRadiusMiles(radius);
                      if (setOnlyShowNearby) setOnlyShowNearby(true);
                    }}
                    className={`text-[10px] px-2.5 py-1.5 rounded-lg border font-semibold transition-all cursor-pointer tabular-nums ${
                      onlyShowNearby && nearbyRadiusMiles === radius
                        ? "bg-stone-900 text-white border-stone-900 shadow-2xs"
                        : "bg-white text-stone-700 border-stone-200 hover:bg-stone-100"
                    }`}
                  >
                    &lt; {radius} km
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    if (setOnlyShowNearby) setOnlyShowNearby(false);
                  }}
                  className={`text-[10px] px-2.5 py-1.5 rounded-lg border font-semibold transition-all cursor-pointer ${
                    !onlyShowNearby
                      ? "bg-stone-900 text-white border-stone-900 shadow-2xs"
                      : "bg-white text-stone-700 border-stone-200 hover:bg-stone-100"
                  }`}
                >
                  Anywhere
                </button>
              </div>
              {locationStatus && (
                <p className="text-[10px] text-emerald-700 font-medium italic mt-1">
                  {locationStatus}
                </p>
              )}
            </div>

            {/* Distance Sorting & Toggle Options */}
            <div className="space-y-2 flex flex-col justify-center">
              <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-stone-800">
                <input
                  type="checkbox"
                  checked={onlyShowNearby}
                  onChange={(e) => setOnlyShowNearby && setOnlyShowNearby(e.target.checked)}
                  className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4 cursor-pointer"
                />
                <span className="tabular-nums">Only show matches within {nearbyRadiusMiles} km</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-stone-800">
                <input
                  type="checkbox"
                  checked={sortByDistance}
                  onChange={(e) => setSortByDistance && setSortByDistance(e.target.checked)}
                  className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4 cursor-pointer"
                />
                <span>Sort list by nearest distance first</span>
              </label>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <h3 className="text-xs font-bold text-stone-700 uppercase tracking-widest flex items-center gap-2 tabular-nums">
            <span>Found {displayCompanions.length} Compatible Match Alignments</span>
            {sortByDistance && <span className="text-emerald-700 font-semibold lowercase">sorted by proximity</span>}
          </h3>
          {onExploreInDeck && displayCompanions.length > 0 && (
            <button
              type="button"
              onClick={onExploreInDeck}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-stone-900 hover:bg-stone-800 text-white font-semibold rounded-xl transition-all text-xs shadow-2xs cursor-pointer tabular-nums"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Explore in Cards ({displayCompanions.length})</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {displayCompanions.length === 0 ? (
            <div className="col-span-2 bg-white border border-stone-200/90 rounded-2xl p-12 text-center space-y-4">
              <p className="text-sm text-stone-600 font-medium">
                No direct companions match your chosen proximity or criteria. Try expanding your distance radius or clearing filters.
              </p>
              <button
                type="button"
                onClick={handleReset}
                className="px-6 py-2.5 bg-stone-900 hover:bg-stone-800 text-white font-semibold rounded-xl transition-all text-xs cursor-pointer shadow-2xs"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            displayCompanions.map((companion) => {
              const companionReport = compatibilityReports[companion.id];
              return (
                <div
                  key={companion.id}
                  className="bg-white border border-stone-200/90 rounded-2xl p-6 shadow-2xs hover:shadow-sm transition-all flex flex-col justify-between space-y-6"
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className={`w-14 h-14 rounded-full bg-gradient-to-tr ${companion.avatarColor} shrink-0 flex items-center justify-center text-3xl shadow-inner border border-stone-200/60 overflow-hidden relative`}>
                          {companion.photoUrl ? (
                            <img
                              src={companion.photoUrl}
                              alt={companion.name}
                              className="w-full h-full object-cover object-center"
                              referrerPolicy="no-referrer"
                              onError={(e) => {
                                (e.currentTarget as HTMLElement).style.display = "none";
                              }}
                            />
                          ) : null}
                          <span className={`${companion.photoUrl ? "absolute inset-0 flex items-center justify-center -z-10" : ""}`}>
                            {companion.avatarEmoji}
                          </span>
                        </div>
                        <div>
                          <h4 className="font-serif font-bold text-stone-900 text-lg leading-tight tabular-nums">
                            {companion.name}, <span className="font-sans text-sm font-semibold text-stone-600">{companion.age}</span>
                          </h4>
                          <p className="text-xs text-stone-600 font-medium">{companion.occupation}</p>
                          <div className="flex items-center gap-2 mt-1 flex-wrap">
                            <span className="inline-flex items-center gap-1 text-[10px] text-stone-600 font-bold uppercase tracking-wider">
                              <MapPin className="w-3 h-3 text-emerald-600" />
                              {companion.location}
                            </span>
                            {companion.distanceMiles !== undefined && (
                              <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold tabular-nums">
                                {formatDistance(companion.distanceMiles, companion.distanceKm)}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {companionReport && (
                        <span className="shrink-0 text-[10px] px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200 font-semibold flex items-center gap-1 tabular-nums">
                          <Sparkles className="w-3 h-3 text-rose-500" />
                          {companionReport.matchScore}% Align
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-4 bg-stone-50/70 border border-stone-200/70 p-3 rounded-xl">
                      <div className="flex items-center gap-2">
                        <Ruler className="w-4 h-4 text-stone-500 shrink-0" />
                        <div className="text-xs">
                          <p className="text-[10px] text-stone-500 font-bold uppercase tracking-wider leading-none">Height</p>
                          <p className="font-semibold text-stone-900 mt-0.5 tabular-nums">{companion.height ? formatHeight(companion.height) : "N/A"}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Scale className="w-4 h-4 text-stone-500 shrink-0" />
                        <div className="text-xs">
                          <p className="text-[10px] text-stone-500 font-bold uppercase tracking-wider leading-none">Weight</p>
                          <p className="font-semibold text-stone-900 mt-0.5 tabular-nums">{companion.weight ? `${companion.weight} lbs` : "N/A"}</p>
                        </div>
                      </div>
                    </div>

                    <p className="text-xs text-stone-700 leading-relaxed line-clamp-3 italic">
                      "{companion.bio}"
                    </p>

                    <div className="space-y-1.5">
                      <p className="text-[10px] text-stone-500 font-bold uppercase tracking-widest">Recreation & Hobbies</p>
                      <div className="flex flex-wrap gap-1.5">
                        {companion.interests.map((hobby) => {
                          const isHobbyFiltered = searchSelectedHobbies.includes(hobby);
                          return (
                            <span
                              key={hobby}
                              className={`text-[10px] px-2.5 py-1 rounded-lg border font-medium ${
                                isHobbyFiltered
                                  ? "bg-stone-900 border-stone-900 text-white"
                                  : "bg-stone-50 border-stone-200 text-stone-700"
                              }`}
                            >
                              {hobby}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-stone-100 flex items-center justify-between gap-4">
                    <span className="text-[10px] text-stone-500 font-medium">
                      {companion.relationshipGoal}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedMatch(companion);
                        setActiveTab("conversations");
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-stone-900 hover:bg-stone-800 text-white font-semibold rounded-xl transition-all shadow-2xs text-xs cursor-pointer"
                    >
                      <MessageSquare className="w-3.5 h-3.5 text-rose-300" />
                      <span>Connect & Chat</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};


// Component 2: Community Cafe
interface CafePost {
  id: string;
  senderId: string;
  senderName: string;
  avatarColor?: string;
  avatarEmoji: string;
  text: string;
  timestamp: string;
  likes: number;
  likedByMe: boolean;
  replies: {
    id: string;
    senderName: string;
    avatarEmoji: string;
    text: string;
  }[];
}

interface CommunityCafeProps {
  cafePosts: CafePost[];
  newPostText: string;
  setNewPostText: (val: string) => void;
  isCommentReplying: boolean;
  handleLikePost: (postId: string) => void;
  handleCreatePost: () => void;
  userProfile?: any;
  onOpenSubscriptionModal?: () => void;
  onConnectOneOnOne?: (companionId: string, initialPromptText?: string) => void;
}

export const CommunityCafePanel: React.FC<CommunityCafeProps> = ({
  cafePosts,
  newPostText,
  setNewPostText,
  isCommentReplying,
  handleLikePost,
  handleCreatePost,
  userProfile,
  onOpenSubscriptionModal,
  onConnectOneOnOne
}) => {
  const [selectedPromptId, setSelectedPromptId] = useState<string>(CURATED_DAILY_PROMPTS[0].id);
  const [demoSubscribedOverride, setDemoSubscribedOverride] = useState<boolean>(false);
  const [showSafetyModal, setShowSafetyModal] = useState<boolean>(false);
  const [localSubmissionWarning, setLocalSubmissionWarning] = useState<string | null>(null);

  const activePrompt = useMemo(() => {
    return CURATED_DAILY_PROMPTS.find(p => p.id === selectedPromptId) || CURATED_DAILY_PROMPTS[0];
  }, [selectedPromptId]);

  const isSubscribedUser = Boolean(userProfile?.isSubscribed) || demoSubscribedOverride;

  // Real-time Anti-Leakage check on currently typed text
  const leakageCheck = useMemo(() => {
    return detectPlatformLeakage(newPostText);
  }, [newPostText]);

  const handleAttemptPost = () => {
    if (!isSubscribedUser) {
      if (onOpenSubscriptionModal) {
        onOpenSubscriptionModal();
      }
      return;
    }

    if (leakageCheck.isLeak) {
      setLocalSubmissionWarning(leakageCheck.reason || "External contact details are blocked to protect community safety.");
      return;
    }

    setLocalSubmissionWarning(null);
    handleCreatePost();
  };

  return (
    <div id="cafe-pane" className="space-y-6 animate-fade-in">
      {/* Top Lounge Banner */}
      <div className="bg-white border border-stone-200/90 rounded-2xl p-5 sm:p-6 shadow-2xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="w-8 h-8 rounded-xl bg-stone-100 border border-stone-200 flex items-center justify-center text-stone-700 shrink-0">
              <Coffee className="w-4 h-4" />
            </span>
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-stone-900 tracking-tight">
              Curated Daily Prompt Lounge
            </h2>
            <span className="text-[10px] px-2.5 py-0.5 rounded-full font-semibold uppercase tracking-wider bg-stone-100 text-stone-700 border border-stone-200">
              Formerly Community Cafe
            </span>
          </div>
          <p className="text-xs sm:text-sm text-stone-600 max-w-2xl leading-relaxed">
            Slow, reflective icebreakers designed for mature companionship. Every prompt leads directly into intentional 1-on-1 conversations without off-platform noise or scams.
          </p>
        </div>

        {/* Safety Shield Badge & Membership Pill */}
        <div className="flex items-center gap-2 flex-wrap shrink-0">
          <button
            type="button"
            onClick={() => setShowSafetyModal(true)}
            className="px-3 py-1.5 rounded-full bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200 text-[11px] font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
            title="View Safety & Anti-Leakage Policy"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Anti-Leakage Guarded</span>
          </button>

          {isSubscribedUser ? (
            <span className="px-3 py-1.5 rounded-full bg-stone-900 text-amber-200 text-[11px] font-semibold flex items-center gap-1.5">
              <Crown className="w-3 h-3 text-amber-300" />
              <span>Premium Lounge</span>
            </span>
          ) : (
            <button
              type="button"
              onClick={() => onOpenSubscriptionModal && onOpenSubscriptionModal()}
              className="px-3 py-1.5 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-800 border border-stone-200 text-[11px] font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Lock className="w-3 h-3 text-stone-600" />
              <span>Preview Mode · Upgrade</span>
            </button>
          )}
        </div>
      </div>

      {/* Option B: Active Curated Daily Prompt Carousel / Selector */}
      <div className="bg-white border border-stone-200/90 rounded-2xl p-5 sm:p-6 shadow-2xs space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <span className="text-lg">{activePrompt.icon}</span>
            <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-stone-100 border border-stone-200 text-stone-700">
              Today's Curated Theme: {activePrompt.category}
            </span>
          </div>

          {/* Prompt Switcher Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full">
            {CURATED_DAILY_PROMPTS.map((prompt) => (
              <button
                key={prompt.id}
                type="button"
                onClick={() => setSelectedPromptId(prompt.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer border ${
                  prompt.id === activePrompt.id
                    ? "bg-stone-900 text-white border-stone-900 shadow-2xs"
                    : "bg-stone-50 text-stone-700 hover:bg-stone-100 border-stone-200"
                }`}
              >
                {prompt.category.split(" ")[0]}
              </button>
            ))}
          </div>
        </div>

        {/* Featured Prompt Display */}
        <div className="bg-stone-50/80 border border-stone-200/80 rounded-xl p-4 sm:p-5">
          <h3 className="font-serif font-bold text-base sm:text-lg text-stone-900 leading-snug">
            "{activePrompt.title}"
          </h3>
          <p className="text-xs text-stone-600 mt-1 font-medium">
            {activePrompt.subtitle}
          </p>
        </div>
      </div>

      {/* Main Grid: Left = Reflection Input / Tier Guard; Right = Curated Companion Responses */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
        {/* Left Column: Response Composer or Paid-Access Upgrade Card */}
        <div className="lg:col-span-4 space-y-5">
          {isSubscribedUser ? (
            /* Unlocked Composer for Paid Members */
            <div className="bg-white border border-stone-200/90 rounded-2xl p-5 shadow-2xs space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 bg-stone-900 text-white rounded-lg flex items-center justify-center font-bold text-xs">
                    <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  </div>
                  <h4 className="font-serif font-bold text-sm text-stone-900">
                    Your Reflection
                  </h4>
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 font-semibold border border-emerald-200">
                  Patron Access
                </span>
              </div>

              <p className="text-xs text-stone-600 leading-relaxed">
                Share your personal answer to today's prompt. Companions can read your response and invite you into slow, 1-on-1 dialogues.
              </p>

              {/* Real-time Anti-Leakage Alert if detected */}
              {leakageCheck.isLeak && (
                <div className="bg-rose-50 border border-rose-200 rounded-xl p-3 text-xs text-rose-950 space-y-1 animate-scale-up">
                  <div className="flex items-center gap-1.5 font-bold text-rose-900">
                    <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0" />
                    <span>Anti-Leakage Guard: {leakageCheck.label} Blocked</span>
                  </div>
                  <p className="text-[11px] leading-relaxed text-rose-800">
                    {leakageCheck.reason}
                  </p>
                  {leakageCheck.matchSnippet && (
                    <span className="inline-block mt-0.5 font-mono text-[10px] bg-white px-2 py-0.5 rounded border border-rose-200 text-rose-700">
                      Detected: {leakageCheck.matchSnippet}
                    </span>
                  )}
                </div>
              )}

              {localSubmissionWarning && !leakageCheck.isLeak && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-2.5 text-xs text-amber-900">
                  {localSubmissionWarning}
                </div>
              )}

              <div className="space-y-3">
                <textarea
                  value={newPostText}
                  onChange={(e) => {
                    setNewPostText(e.target.value);
                    if (localSubmissionWarning) setLocalSubmissionWarning(null);
                  }}
                  placeholder="In this chapter of life, my morning peace looks like..."
                  className={`w-full h-32 bg-stone-50/70 border rounded-xl p-3 text-xs text-stone-900 outline-none transition-all font-medium resize-none ${
                    leakageCheck.isLeak
                      ? "border-rose-300 focus:ring-2 focus:ring-rose-500/20 bg-rose-50/20"
                      : "border-stone-200 focus:bg-white focus:ring-2 focus:ring-stone-900/10 focus:border-stone-400"
                  }`}
                />

                <button
                  type="button"
                  onClick={handleAttemptPost}
                  disabled={!newPostText.trim() || isCommentReplying || leakageCheck.isLeak}
                  className={`w-full py-2.5 rounded-xl text-xs font-semibold transition-all shadow-2xs cursor-pointer flex items-center justify-center gap-1.5 ${
                    leakageCheck.isLeak
                      ? "bg-rose-100 text-rose-400 cursor-not-allowed border border-rose-200"
                      : "bg-stone-900 hover:bg-stone-800 disabled:opacity-50 text-white"
                  }`}
                >
                  <Send className="w-3.5 h-3.5 text-stone-300" />
                  <span>
                    {leakageCheck.isLeak ? "Contact Sharing Blocked" : "Share Reflection in Lounge"}
                  </span>
                </button>
              </div>
            </div>
          ) : (
            /* Option B: Paid-Access Upgrade Banner for Free Users */
            <div className="bg-white border border-stone-200/90 rounded-2xl p-5 shadow-2xs space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-stone-900 text-amber-300 flex items-center justify-center shrink-0">
                  <Lock className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-serif font-bold text-sm text-stone-900">
                    Curated Daily Lounge
                  </h4>
                  <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider">
                    Paid Members Exclusive
                  </span>
                </div>
              </div>

              <p className="text-xs text-stone-600 leading-relaxed">
                To prevent unmoderated group noise, romance scam links, and off-platform disintermediation, answering daily prompts is reserved for verified Premium patrons.
              </p>

              <div className="space-y-2 bg-stone-50 border border-stone-200/70 p-3 rounded-xl text-xs text-stone-700">
                <div className="flex items-center gap-2 font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>Post reflections on daily curated questions</span>
                </div>
                <div className="flex items-center gap-2 font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>Directly invite companions into 1-on-1 chats</span>
                </div>
                <div className="flex items-center gap-2 font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>Protected by Anti-Leakage Guardrails</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onOpenSubscriptionModal && onOpenSubscriptionModal()}
                className="w-full py-2.5 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-xs font-semibold transition-all shadow-2xs cursor-pointer flex items-center justify-center gap-2"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>Upgrade to Join Daily Lounge</span>
              </button>

              {/* Instant Evaluation Toggle so the tester/user can try the paid experience immediately */}
              <button
                type="button"
                onClick={() => setDemoSubscribedOverride(true)}
                className="w-full py-1.5 text-[11px] font-semibold text-stone-600 hover:text-stone-900 underline text-center cursor-pointer transition-colors"
              >
                Evaluating the app? Simulate Premium Access
              </button>
            </div>
          )}

          {/* Anti-Leakage Education & Safe Haven Rules Card */}
          <div className="bg-white border border-stone-200/90 rounded-2xl p-5 space-y-3 shadow-2xs">
            <div className="flex items-center gap-2 text-stone-900 font-serif font-bold text-sm">
              <Shield className="w-4 h-4 text-emerald-600" />
              <span>Why We Protect This Space</span>
            </div>

            <p className="text-xs text-stone-600 leading-relaxed">
              Unlike open Facebook or Telegram groups where conversations leak into unmoderated channels and expose seniors to romance scams, Next Chapter enforces strict guardrails:
            </p>

            <ul className="space-y-1.5 text-[11px] text-stone-700 font-medium">
              <li className="flex items-start gap-1.5">
                <span className="text-rose-500 font-bold shrink-0">✕</span>
                <span>No Telegram handles or WhatsApp links allowed</span>
              </li>
              <li className="flex items-start gap-1.5">
                <span className="text-rose-500 font-bold shrink-0">✕</span>
                <span>No phone numbers or external web links</span>
              </li>
              <li className="flex items-start gap-1.5">
                <span className="text-emerald-600 font-bold shrink-0">✓</span>
                <span>All connections happen 1-on-1 inside verified Dialogue</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Right Column: Companion & Community Responses */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between px-1">
            <h4 className="font-serif font-bold text-base text-stone-900 flex items-center gap-2">
              <span>Companion Reflections</span>
              <span className="text-xs font-sans font-semibold px-2 py-0.5 rounded-full bg-stone-100 text-stone-700 tabular-nums">
                {activePrompt.companionResponses.length + (cafePosts.length > 0 ? cafePosts.length : 0)} Responses
              </span>
            </h4>
            <span className="text-[11px] text-stone-500 font-medium hidden sm:inline">
              Tap "Connect 1-on-1" to start a private conversation
            </span>
          </div>

          {/* User's local posts if any have been created */}
          {cafePosts.map((post) => (
            <div
              key={post.id}
              className="bg-white border border-stone-200/90 rounded-2xl p-5 sm:p-6 shadow-2xs transition-all space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-tr ${post.avatarColor || "from-rose-500 to-amber-500"} flex items-center justify-center text-xl shadow-inner border border-stone-200/50 shrink-0`}>
                    {post.avatarEmoji}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-serif font-bold text-stone-900 text-sm">{post.senderName}</h4>
                      <span className="px-2 py-0.5 rounded-full bg-stone-100 text-stone-700 text-[10px] font-semibold">You</span>
                    </div>
                    <span className="text-[10px] text-stone-500 font-medium tabular-nums">
                      {formatMessageTimestamp(post.timestamp)}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleLikePost(post.id)}
                  className={`px-3 py-1.5 rounded-full border text-[11px] font-semibold transition-all flex items-center gap-1.5 cursor-pointer tabular-nums ${
                    post.likedByMe
                      ? "bg-rose-50 border-rose-200 text-rose-600"
                      : "bg-white border-stone-200 text-stone-700 hover:bg-stone-50"
                  }`}
                >
                  <Heart className={`w-3.5 h-3.5 ${post.likedByMe ? "fill-rose-500 text-rose-500" : ""}`} />
                  <span>{post.likes} Likes</span>
                </button>
              </div>

              <p className="text-xs sm:text-sm text-stone-800 leading-relaxed pl-1">
                "{post.text}"
              </p>

              {post.replies.length > 0 && (
                <div className="mt-3 pt-3 border-t border-stone-100 space-y-2 pl-3 sm:pl-6">
                  {post.replies.map((reply: any) => (
                    <div
                      key={reply.id}
                      className="bg-stone-50 border border-stone-200/80 p-2.5 rounded-xl flex items-start gap-2.5"
                    >
                      <span className="text-lg shrink-0">{reply.avatarEmoji}</span>
                      <div className="text-xs space-y-0.5">
                        <h5 className="font-bold text-stone-900">{reply.senderName}</h5>
                        <p className="text-stone-700 leading-relaxed">{reply.text}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}

          {/* Curated Companion Responses on Active Daily Prompt */}
          {activePrompt.companionResponses.map((item, idx) => {
            const isGated = !isSubscribedUser && idx > 0;

            return (
              <div
                key={item.companionId}
                className={`bg-white border border-stone-200/90 rounded-2xl p-5 sm:p-6 shadow-2xs hover:shadow-sm transition-all space-y-3.5 relative overflow-hidden ${
                  isGated ? "select-none" : ""
                }`}
              >
                {isGated && (
                  <div className="absolute inset-0 bg-white/80 backdrop-blur-[2px] z-10 flex flex-col items-center justify-center p-4 text-center">
                    <Lock className="w-5 h-5 text-stone-700 mb-1" />
                    <span className="text-xs font-bold text-stone-900">
                      Curated Companion Reflection Locked
                    </span>
                    <p className="text-[11px] text-stone-600 max-w-xs mt-0.5">
                      Upgrade to Premium to read all companion reflections and connect 1-on-1.
                    </p>
                    <button
                      type="button"
                      onClick={() => onOpenSubscriptionModal && onOpenSubscriptionModal()}
                      className="mt-2.5 px-4 py-1.5 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-xs font-semibold shadow-2xs cursor-pointer"
                    >
                      Unlock with Premium
                    </button>
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-11 h-11 rounded-xl bg-gradient-to-tr ${item.avatarColor} flex items-center justify-center text-2xl shadow-sm border border-stone-200/50 shrink-0`}>
                      {item.avatarEmoji}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h4 className="font-serif font-bold text-stone-900 text-sm sm:text-base">
                          {item.companionName}
                        </h4>
                        <span className="text-xs font-semibold text-stone-500 tabular-nums">
                          ({item.companionAge})
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-[10px] font-semibold border border-emerald-200">
                          Verified
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-[11px] text-stone-500 font-medium mt-0.5">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-emerald-600" />
                          {item.companionLocation}
                        </span>
                        <span>·</span>
                        <span>{item.publishedTime}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-semibold text-rose-600 bg-rose-50 px-2.5 py-1 rounded-full border border-rose-200 flex items-center gap-1 tabular-nums">
                      <Heart className="w-3 h-3 fill-rose-500 text-rose-500" />
                      <span>{item.likes}</span>
                    </span>
                  </div>
                </div>

                {/* The reflection content */}
                <p className="text-xs sm:text-sm text-stone-800 leading-relaxed bg-stone-50/70 p-3.5 rounded-xl border border-stone-200/70">
                  "{item.reflection}"
                </p>

                {/* Direct 1-on-1 Dialogue Connection Button */}
                <div className="pt-1 flex items-center justify-between flex-wrap gap-2">
                  <span className="text-[11px] text-stone-500 italic">
                    Inspired by {item.companionName}'s answer?
                  </span>

                  <button
                    type="button"
                    onClick={() => {
                      if (!isSubscribedUser) {
                        if (onOpenSubscriptionModal) onOpenSubscriptionModal();
                        return;
                      }
                      if (onConnectOneOnOne) {
                        const starter = `Hi ${item.companionName}, I loved your reflection on today's prompt ("${activePrompt.title}"). It really resonated with me, and I would love to hear more!`;
                        onConnectOneOnOne(item.companionId, starter);
                      }
                    }}
                    className="px-4 py-2 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-xs font-semibold transition-all shadow-2xs cursor-pointer flex items-center gap-1.5"
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-rose-300" />
                    <span>Connect & Chat 1-on-1</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Safety Guardrail Explanation Modal */}
      {showSafetyModal && (
        <div
          className="fixed inset-0 bg-stone-950/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowSafetyModal(false);
          }}
        >
          <div className="bg-[#F8F7F4] border border-stone-200 rounded-2xl max-w-lg w-full shadow-2xl p-6 space-y-4 animate-scale-up">
            <div className="flex items-center justify-between border-b border-stone-200/80 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <h3 className="font-serif font-bold text-base text-stone-900">
                  Anti-Leakage & Safety Policy
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowSafetyModal(false)}
                className="w-7 h-7 rounded-full bg-stone-200/70 hover:bg-stone-200 text-stone-700 flex items-center justify-center transition-all cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="text-xs text-stone-700 space-y-3 leading-relaxed">
              <p>
                <strong className="text-stone-900">Why we restrict off-platform contacts and links:</strong> Studies show that over 85% of online romance scams occur when fraudsters quickly move mature singles away from safe apps onto Telegram or WhatsApp.
              </p>
              <div className="bg-white p-3.5 rounded-xl border border-stone-200 space-y-2">
                <div className="font-bold text-stone-900">Protected in Next Chapter Dating:</div>
                <ul className="space-y-1 list-disc list-inside text-stone-600">
                  <li>Automated blocking of Telegram handles and external URLs.</li>
                  <li>Prevention of phone number harvesting in public rooms.</li>
                  <li>Curated daily icebreakers that lead directly into genuine 1-on-1 chats.</li>
                  <li>Intelligent compatibility harmony reports and respectful moderation.</li>
                </ul>
              </div>
              <p className="text-stone-500 italic">
                By keeping discussions inside our protected salon, you can get to know companions at a calm, pressure-free pace.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowSafetyModal(false)}
              className="w-full py-2.5 bg-stone-900 text-white rounded-xl text-xs font-semibold hover:bg-stone-800 transition-all cursor-pointer"
            >
              Understood & Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};


// Component 3: Conversation Center
interface ConversationCenterProps {
  matches: Profile[];
  allMatches?: Profile[];
  conversations: Record<string, Message[]>;
  setConversations?: React.Dispatch<React.SetStateAction<Record<string, Message[]>>>;
  compatibilityReports: Record<string, CompatibilityAnalysis>;
  selectedMatch: Profile | null;
  setSelectedMatch: (p: Profile) => void;
  idToken: string | null;
  currentUser: string | null;
  isCompanionTyping: boolean;
  chatInputValue: string;
  setChatInputValue: (val: string) => void;
  handleSendMessage: (textToSend?: string) => void;
  setActiveTab: (tab: string) => void;
  cafePosts?: CafePost[];
  newPostText?: string;
  setNewPostText?: (val: string) => void;
  isCommentReplying?: boolean;
  handleLikePost?: (postId: string) => void;
  handleCreatePost?: () => void;
  initialSalonMode?: "dialogue" | "cafe";
  userProfile?: any;
  onOpenSubscriptionModal?: () => void;
  searchGender?: string;
  setSearchGender?: (val: string) => void;
  searchAgeMin?: number;
  searchAgeMax?: number;
  setSearchAgeMin?: (val: number) => void;
  setSearchAgeMax?: (val: number) => void;
  onlyShowNearby?: boolean;
  setOnlyShowNearby?: (val: boolean) => void;
  nearbyRadiusMiles?: number;
  setNearbyRadiusMiles?: (val: number) => void;
  hasActiveCompassFilters?: boolean;
  handleResetAllFilters?: () => void;
}

export const ConversationCenterPanel: React.FC<ConversationCenterProps> = ({
  matches,
  conversations,
  setConversations,
  compatibilityReports,
  selectedMatch,
  setSelectedMatch,
  idToken,
  currentUser,
  isCompanionTyping,
  chatInputValue,
  setChatInputValue,
  handleSendMessage,
  setActiveTab,
  cafePosts,
  newPostText,
  setNewPostText,
  isCommentReplying,
  handleLikePost,
  handleCreatePost,
  initialSalonMode = "dialogue",
  userProfile,
  onOpenSubscriptionModal,
  searchGender,
  setSearchGender,
  searchAgeMin,
  setSearchAgeMin,
  searchAgeMax,
  setSearchAgeMax,
  onlyShowNearby,
  setOnlyShowNearby,
  nearbyRadiusMiles,
  setNearbyRadiusMiles,
  hasActiveCompassFilters,
  handleResetAllFilters,
  allMatches
}) => {
  const chatBoxRef = useRef<HTMLDivElement>(null);
  const currentMatchChatHistory = selectedMatch ? (conversations[selectedMatch.id] || []) : [];
  const [salonMode, setSalonMode] = useState<"dialogue" | "cafe">(initialSalonMode);
  const [conversationMode, setConversationMode] = useState<"chat" | "melody">("chat");
  const [conversationsMobileTab, setConversationsMobileTab] = useState<"list" | "chat">(selectedMatch ? "chat" : "list");
  const [showProfileModal, setShowProfileModal] = useState<boolean>(false);
  const prevMessagesCountRef = useRef(currentMatchChatHistory.length);
  const prevSelectedMatchIdRef = useRef(selectedMatch?.id);

  // Email-style inbox states: search, filter tabs, sorting & starring/read state
  const [searchMailQuery, setSearchMailQuery] = useState<string>("");
  const [mailFilterTab, setMailFilterTab] = useState<"all" | "unread" | "starred">("all");
  const [sortDirection, setSortDirection] = useState<"desc" | "asc">("desc");
  const [groupByDate, setGroupByDate] = useState<boolean>(true);

  const [starredIds, setStarredIds] = useState<string[]>(() => {
    try {
      const saved = typeof localStorage !== "undefined" ? localStorage.getItem("ncd_starred_correspondence") : null;
      return saved ? JSON.parse(saved) : ["arthur"];
    } catch {
      return ["arthur"];
    }
  });

  const [readIds, setReadIds] = useState<string[]>(() => {
    try {
      const saved = typeof localStorage !== "undefined" ? localStorage.getItem("ncd_read_correspondence") : null;
      return saved ? JSON.parse(saved) : ["arthur"];
    } catch {
      return ["arthur"];
    }
  });

  const handleToggleStar = (companionId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setStarredIds((prev) => {
      const next = prev.includes(companionId) ? prev.filter((id) => id !== companionId) : [...prev, companionId];
      try {
        if (typeof localStorage !== "undefined") {
          localStorage.setItem("ncd_starred_correspondence", JSON.stringify(next));
        }
      } catch {}
      return next;
    });
  };

  const handleMarkAsRead = (companionId: string) => {
    setReadIds((prev) => {
      if (prev.includes(companionId)) return prev;
      const next = [...prev, companionId];
      try {
        if (typeof localStorage !== "undefined") {
          localStorage.setItem("ncd_read_correspondence", JSON.stringify(next));
        }
      } catch {}
      return next;
    });
  };

  // Convert each companion into an EmailInboxItemData with authentic subject, email handle, and date/time
  const emailItems: EmailInboxItemData[] = useMemo(() => {
    return matches.map((companion) => resolveCompanionEmailData(companion, conversations));
  }, [matches, conversations]);

  // Filter items by search query & filter tab
  const filteredEmailItems = useMemo(() => {
    const q = searchMailQuery.trim().toLowerCase();
    return emailItems.filter((item) => {
      // 1. Search Query
      if (q) {
        const matchName = item.companion.name.toLowerCase().includes(q);
        const matchSubject = item.subject.toLowerCase().includes(q);
        const matchEmail = item.senderEmail.toLowerCase().includes(q);
        const matchText = item.previewText.toLowerCase().includes(q);
        const matchLoc = (item.companion.location || "").toLowerCase().includes(q);
        if (!matchName && !matchSubject && !matchEmail && !matchText && !matchLoc) {
          return false;
        }
      }

      // 2. Tab Filter
      const isStarred = starredIds.includes(item.companion.id);
      const isUnread = !readIds.includes(item.companion.id) && !item.isUserLastSender;

      if (mailFilterTab === "unread" && !isUnread) return false;
      if (mailFilterTab === "starred" && !isStarred) return false;

      return true;
    });
  }, [emailItems, searchMailQuery, mailFilterTab, starredIds, readIds]);

  // Sort by Date and Timestamp strictly
  const sortedEmailItems = useMemo(() => {
    return [...filteredEmailItems].sort((a, b) => {
      if (sortDirection === "desc") {
        return b.timestampMs - a.timestampMs;
      } else {
        return a.timestampMs - b.timestampMs;
      }
    });
  }, [filteredEmailItems, sortDirection]);

  // Date sections for "arranged by date and time"
  const groupedEmailSections = useMemo(() => {
    const sections: { key: "Today" | "Yesterday" | "This Week" | "Earlier"; label: string; items: EmailInboxItemData[] }[] = [
      { key: "Today", label: "Today", items: [] },
      { key: "Yesterday", label: "Yesterday", items: [] },
      { key: "This Week", label: "This Week", items: [] },
      { key: "Earlier", label: "Earlier", items: [] }
    ];

    sortedEmailItems.forEach((item) => {
      const targetSec = sections.find((s) => s.key === item.dateCategory);
      if (targetSec) {
        targetSec.items.push(item);
      } else {
        sections[3].items.push(item);
      }
    });

    return sections.filter((s) => s.items.length > 0);
  }, [sortedEmailItems]);

  const unreadCount = useMemo(() => {
    return emailItems.filter((item) => !readIds.includes(item.companion.id) && !item.isUserLastSender).length;
  }, [emailItems, readIds]);

  const starredCount = useMemo(() => {
    return emailItems.filter((item) => starredIds.includes(item.companion.id)).length;
  }, [emailItems, starredIds]);

  // Resolve selected email item for letterhead in reading pane
  const selectedEmailData = useMemo(() => {
    if (!selectedMatch) return null;
    return resolveCompanionEmailData(selectedMatch, conversations);
  }, [selectedMatch, conversations]);

  // Handler when selecting an email item
  const handleSelectEmail = (companion: Profile, itemData: EmailInboxItemData) => {
    setSelectedMatch(companion);
    setConversationsMobileTab("chat");
    handleMarkAsRead(companion.id);

    // If conversation history is currently empty, seed the initial companion welcome letter into conversations
    if (setConversations && (!conversations[companion.id] || conversations[companion.id].length === 0)) {
      setConversations((prev) => ({
        ...prev,
        [companion.id]: [
          {
            id: `seed-${companion.id}-${Date.now()}`,
            senderId: companion.id,
            text: itemData.previewText,
            timestamp: itemData.timestamp
          }
        ]
      }));
    }
  };

  // Customize Draft & AI Writing Assistant state
  const chatInputRef = useRef<HTMLInputElement>(null);
  const [showDraftModal, setShowDraftModal] = useState<boolean>(false);
  const [draftMessage, setDraftMessage] = useState<string>("");
  const [draftTone, setDraftTone] = useState<"warm" | "intellectual" | "cozy" | "romantic">("warm");
  const [isPolishingDraft, setIsPolishingDraft] = useState<boolean>(false);
  const [polishSuccessNotice, setPolishSuccessNotice] = useState<string | null>(null);
  const [reflectionSentNotice, setReflectionSentNotice] = useState<string | null>(null);
  const [aiToolbarOpen, setAiToolbarOpen] = useState<boolean>(true);

  const handlePolishMessage = async (
    rawText: string,
    tone: "warm" | "intellectual" | "cozy" | "romantic" = "warm",
    target: "modal" | "input" = "modal"
  ) => {
    if (!selectedMatch) return;

    let textToPolish = (rawText || "").trim();
    const isGeneratingOpening = !textToPolish;

    if (!textToPolish) {
      const compReflection = getCompanionPromptReflection(selectedMatch.id);
      if (compReflection) {
        textToPolish = `I was really moved by your reflection on "${compReflection.promptTitle}". How has that journey shaped your next chapter?`;
      } else if (selectedMatch.interests && selectedMatch.interests.length > 0) {
        textToPolish = `Hello ${selectedMatch.name}, I noticed your passion for ${selectedMatch.interests.slice(0, 2).join(" and ")}. I'd love to hear how that journey began for you.`;
      } else {
        textToPolish = `Hello ${selectedMatch.name}, your profile and outlook on life really resonated with me. What has brought you the greatest joy in this chapter?`;
      }
    }

    setIsPolishingDraft(true);
    setPolishSuccessNotice(null);
    try {
      const activeToken = idToken || `sandbox-token-${currentUser || "guest"}`;
      const compReflection = getCompanionPromptReflection(selectedMatch.id);
      const res = await safeJsonFetch("/api/polish-message", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${activeToken}`
        },
        body: JSON.stringify({
          currentMessage: textToPolish,
          companionName: selectedMatch.name,
          companionReflection: compReflection ? compReflection.reflection : undefined,
          tone
        })
      });
      if (res.ok && res.data?.polishedMessage) {
        if (target === "modal") {
          setDraftMessage(res.data.polishedMessage);
        } else {
          setChatInputValue(res.data.polishedMessage);
        }
        setPolishSuccessNotice(isGeneratingOpening ? "✨ Opening message crafted with AI!" : "✨ Draft polished with AI writing!");
        setTimeout(() => setPolishSuccessNotice(null), 3500);
      } else {
        // Fallback to our curated thoughtful draft
        if (target === "modal") {
          setDraftMessage(textToPolish);
        } else {
          setChatInputValue(textToPolish);
        }
        setPolishSuccessNotice("✨ Thoughtful draft prepared!");
        setTimeout(() => setPolishSuccessNotice(null), 3500);
      }
    } catch (err) {
      console.warn("Failed to polish message:", err);
      if (target === "modal") {
        setDraftMessage(textToPolish);
      } else {
        setChatInputValue(textToPolish);
      }
      setPolishSuccessNotice("✨ Draft prepared!");
      setTimeout(() => setPolishSuccessNotice(null), 3500);
    } finally {
      setIsPolishingDraft(false);
      setTimeout(() => {
        chatInputRef.current?.focus();
      }, 80);
    }
  };

  const handleOpenCustomizeDraft = (reflectionPromptTitle?: string) => {
    const starter = reflectionPromptTitle
      ? `I was really touched by your thought on "${reflectionPromptTitle}". How did that experience shape your next chapter?`
      : (chatInputValue.trim() || `I was thinking about what you shared, and it truly resonated with me. How has that journey shaped your next chapter?`);
    setDraftMessage(starter);
    setChatInputValue(starter);
    setDraftTone("warm");
    setAiToolbarOpen(true);
    setShowDraftModal(true);
    setTimeout(() => {
      chatInputRef.current?.focus();
    }, 100);
  };

  // Default to the top on initial mount or when switching selected match
  useEffect(() => {
    // If selectedMatch changed or initial mount, default strictly to the top
    if (prevSelectedMatchIdRef.current !== selectedMatch?.id) {
      prevSelectedMatchIdRef.current = selectedMatch?.id;
      prevMessagesCountRef.current = currentMatchChatHistory.length;
      if (selectedMatch) {
        setConversationsMobileTab("chat");
        setSalonMode("dialogue");
      }
      window.scrollTo({ top: 0, behavior: "instant" });
      if (chatBoxRef.current) {
        chatBoxRef.current.scrollTop = 0;
      }
      return;
    }

    // Only scroll within the chat box if a NEW message was actually appended during an ongoing conversation
    if (currentMatchChatHistory.length > prevMessagesCountRef.current) {
      prevMessagesCountRef.current = currentMatchChatHistory.length;
      if (chatBoxRef.current) {
        chatBoxRef.current.scrollTo({
          top: chatBoxRef.current.scrollHeight,
          behavior: "smooth"
        });
      }
    } else {
      prevMessagesCountRef.current = currentMatchChatHistory.length;
    }
  }, [currentMatchChatHistory.length, selectedMatch?.id]);

  // When AI starts typing during an active dialogue, gently scroll inside chat box only
  useEffect(() => {
    if (isCompanionTyping && chatBoxRef.current) {
      chatBoxRef.current.scrollTo({
        top: chatBoxRef.current.scrollHeight,
        behavior: "smooth"
      });
    }
  }, [isCompanionTyping]);

  // Reset conversationMode to chat when the selected match changes
  useEffect(() => {
    setConversationMode("chat");
  }, [selectedMatch?.id]);

  // Automatically focus on chat screen on mobile when selectedMatch is selected
  useEffect(() => {
    if (selectedMatch) {
      setConversationsMobileTab("chat");
    }
  }, [selectedMatch?.id]);

  return (
    <div id="conversations-pane" className="space-y-6 animate-fade-in w-full">
      {/* Header Bar */}
      <div className="bg-white border border-stone-200/90 rounded-2xl p-5 md:p-6 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-xl md:text-2xl font-serif font-semibold text-stone-900 flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-rose-500" />
            <span>Private 1-on-1 Dialogue</span>
          </h2>
          <p className="text-xs sm:text-sm text-stone-500 font-normal">
            Confidential conversations with aligned companions. Connect over heartfelt reflections and authentic life experiences.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-medium text-emerald-800 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-200 shrink-0">
          <Shield className="w-3.5 h-3.5 text-emerald-600" />
          <span>100% Private &amp; Protected</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-7">
      {/* Mobile View Toggle Bar */}
      <div className="block lg:hidden col-span-1 bg-stone-100 p-1 rounded-xl border border-stone-200/80 mb-1">
        <div className="grid grid-cols-2 gap-1 text-center">
          <button
            type="button"
            onClick={() => setConversationsMobileTab("list")}
            className={`py-2 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer tabular-nums ${
              conversationsMobileTab === "list"
                ? "bg-stone-900 text-white shadow-xs"
                : "text-stone-700 hover:bg-white/60"
            }`}
          >
            Inbox List ({matches.length})
          </button>
          <button
            type="button"
            onClick={() => {
              if (selectedMatch) {
                setConversationsMobileTab("chat");
              } else if (sortedEmailItems[0]) {
                handleSelectEmail(sortedEmailItems[0].companion, sortedEmailItems[0]);
              }
            }}
            disabled={!selectedMatch && sortedEmailItems.length === 0}
            className={`py-2 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer disabled:opacity-40 ${
              conversationsMobileTab === "chat"
                ? "bg-stone-900 text-white shadow-xs"
                : "text-stone-700 hover:bg-white/60"
            }`}
          >
            {selectedMatch ? `Chat with ${selectedMatch.name}` : "Dialogue Chat"}
          </button>
        </div>
      </div>

      <div className={`lg:col-span-4 space-y-4 ${conversationsMobileTab === "list" ? "block" : "hidden lg:block"}`}>
        <div className="bg-white border border-stone-200/90 rounded-2xl p-4 sm:p-5 shadow-xs space-y-3">
          {/* Email Mailbox Header */}
          <div className="flex items-center justify-between pb-2.5 border-b border-stone-100 gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-stone-900 text-white flex items-center justify-center shrink-0">
                <Mail className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h2 className="text-xs font-semibold text-stone-900 uppercase tracking-wider flex items-center gap-1.5 font-serif truncate">
                  <span>Correspondence Mailbox</span>
                </h2>
                <p className="text-[11px] text-stone-500 font-normal truncate tabular-nums">
                  {sortedEmailItems.length} {sortedEmailItems.length === 1 ? "letter" : "letters"} · Arranged by date &amp; time
                </p>
              </div>
            </div>

            {/* Unread Counter Badge */}
            {unreadCount > 0 && (
              <span className="flex items-center gap-1.5 text-rose-700 font-semibold bg-rose-50 px-2.5 py-0.5 rounded-full border border-rose-200 text-[10px] shrink-0 tabular-nums">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-600"></span>
                {unreadCount} unread
              </span>
            )}
          </div>

          {/* Mailbox Search Bar */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchMailQuery}
              onChange={(e) => setSearchMailQuery(e.target.value)}
              placeholder="Search sender, subject, or message..."
              className="w-full pl-8 pr-7 py-2 text-xs bg-stone-50/70 border border-stone-200 rounded-xl text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-stone-900/10 focus:border-stone-400 focus:bg-white transition-all font-normal"
            />
            {searchMailQuery && (
              <button
                type="button"
                onClick={() => setSearchMailQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 cursor-pointer"
                title="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Email Filter Tabs & Sorting Toolbar */}
          <div className="space-y-2 pt-0.5 pb-1.5 border-b border-stone-100">
            <div className="flex items-center justify-between gap-1 flex-wrap">
              {/* Folder Tabs */}
              <div className="flex items-center gap-0.5 bg-stone-100 p-0.5 rounded-xl border border-stone-200/70 text-[11px] font-semibold">
                <button
                  type="button"
                  onClick={() => setMailFilterTab("all")}
                  className={`px-2 py-1 rounded-lg transition-all cursor-pointer tabular-nums ${
                    mailFilterTab === "all"
                      ? "bg-stone-900 text-white shadow-2xs"
                      : "text-stone-600 hover:bg-white/60 hover:text-stone-900"
                  }`}
                >
                  All ({emailItems.length})
                </button>
                <button
                  type="button"
                  onClick={() => setMailFilterTab("unread")}
                  className={`px-2 py-1 rounded-lg transition-all cursor-pointer flex items-center gap-1 tabular-nums ${
                    mailFilterTab === "unread"
                      ? "bg-stone-900 text-white shadow-2xs"
                      : "text-stone-600 hover:bg-white/60 hover:text-stone-900"
                  }`}
                >
                  <span>Unread</span>
                  {unreadCount > 0 && <span className="text-[9px] opacity-90">({unreadCount})</span>}
                </button>
                <button
                  type="button"
                  onClick={() => setMailFilterTab("starred")}
                  className={`px-2 py-1 rounded-lg transition-all cursor-pointer flex items-center gap-1 tabular-nums ${
                    mailFilterTab === "starred"
                      ? "bg-stone-900 text-white shadow-2xs"
                      : "text-stone-600 hover:bg-white/60 hover:text-stone-900"
                  }`}
                >
                  <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                  <span>Starred</span>
                  {starredCount > 0 && <span className="text-[9px] opacity-90">({starredCount})</span>}
                </button>
              </div>

              {/* Date Sorting Order & Grouping Controls */}
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setSortDirection((prev) => (prev === "desc" ? "asc" : "desc"))}
                  className="px-2 py-1 bg-white border border-stone-200 hover:bg-stone-100 rounded-lg text-[10px] font-semibold text-stone-700 transition-colors flex items-center gap-1 cursor-pointer shadow-2xs"
                  title="Toggle sort order by date & timestamp"
                >
                  <ArrowUpDown className="w-3 h-3 text-stone-500" />
                  <span>{sortDirection === "desc" ? "Newest First" : "Oldest First"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setGroupByDate((prev) => !prev)}
                  className={`px-2 py-1 border rounded-lg text-[10px] font-semibold transition-colors flex items-center gap-1 cursor-pointer shadow-2xs ${
                    groupByDate
                      ? "bg-stone-100 border-stone-300 text-stone-900"
                      : "bg-white border-stone-200 text-stone-600 hover:bg-stone-100"
                  }`}
                  title="Group letters by Day (Today, Yesterday, etc.)"
                >
                  <Calendar className="w-3 h-3 text-stone-500" />
                  <span>{groupByDate ? "By Day" : "Flat"}</span>
                </button>
              </div>
            </div>

            {/* Quick Reset criteria when active */}
            {hasActiveCompassFilters && handleResetAllFilters && (
              <div className="flex items-center justify-between text-[10px] text-stone-600 pt-0.5">
                <span>Filter active</span>
                <button
                  type="button"
                  onClick={handleResetAllFilters}
                  className="font-semibold text-rose-600 hover:text-rose-800 underline cursor-pointer"
                >
                  Reset Match Filters
                </button>
              </div>
            )}
          </div>

          {/* Mailbox Letters Stream */}
          <div className="space-y-3 max-h-[540px] overflow-y-auto pr-0.5">
            {sortedEmailItems.length === 0 ? (
              <div className="p-6 text-center text-stone-500 space-y-3 bg-stone-50/60 rounded-xl border border-dashed border-stone-200">
                <Inbox className="w-8 h-8 mx-auto text-stone-300" />
                <p className="text-xs font-medium">No letters match this view or search.</p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchMailQuery("");
                    setMailFilterTab("all");
                    if (handleResetAllFilters) handleResetAllFilters();
                  }}
                  className="px-3.5 py-1.5 bg-stone-900 text-white rounded-xl text-xs font-semibold hover:bg-stone-800 transition-all cursor-pointer shadow-2xs"
                >
                  Show All Correspondence
                </button>
              </div>
            ) : groupByDate ? (
              groupedEmailSections.map((section) => (
                <div key={section.key} className="space-y-2">
                  {/* Date Section Header Divider */}
                  <div className="flex items-center gap-2 pt-2 pb-0.5 px-1 select-none">
                    <span className="text-[10px] font-semibold text-stone-600 uppercase tracking-widest font-mono flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-stone-400"></span>
                      <span>{section.label}</span>
                    </span>
                    <div className="flex-1 h-px bg-stone-200/70" />
                    <span className="text-[10px] text-stone-500 font-medium font-mono tabular-nums">
                      {section.items.length} {section.items.length === 1 ? "letter" : "letters"}
                    </span>
                  </div>

                  {/* Letters in this date group */}
                  <div className="space-y-2">
                    {section.items.map((item) => {
                      const companion = item.companion;
                      const isSelected = selectedMatch?.id === companion.id;
                      const isStarred = starredIds.includes(companion.id);
                      const isUnread = !readIds.includes(companion.id) && !item.isUserLastSender;
                      const companionReport = compatibilityReports[companion.id];

                      return (
                        <div
                          key={companion.id}
                          onClick={() => handleSelectEmail(companion, item)}
                          className={`p-3 rounded-xl border transition-all cursor-pointer text-left relative ${
                            isSelected
                              ? "bg-white border-stone-900 ring-1 ring-stone-900/10 shadow-xs"
                              : isUnread
                              ? "bg-white hover:bg-stone-50 border-stone-300 shadow-2xs"
                              : "bg-stone-50/50 hover:bg-stone-100/60 border-stone-200/70"
                          }`}
                        >
                          {/* Top Row: Sender & Timestamp */}
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              {isUnread ? (
                                <span className="w-2 h-2 rounded-full bg-rose-600 shrink-0" title="Unread letter" />
                              ) : (
                                <span title="Read letter" className="shrink-0 flex items-center">
                                  <MailOpen className="w-3 h-3 text-stone-400" />
                                </span>
                              )}

                              {/* Avatar thumbnail */}
                              <div className={`w-6 h-6 rounded-full bg-gradient-to-tr ${companion.avatarColor} shrink-0 flex items-center justify-center text-xs overflow-hidden border border-stone-200 relative`}>
                                {companion.photoUrl ? (
                                  <img
                                    src={companion.photoUrl}
                                    alt={companion.name}
                                    className="w-full h-full object-cover"
                                    referrerPolicy="no-referrer"
                                    onError={(e) => {
                                      (e.currentTarget as HTMLElement).style.display = "none";
                                    }}
                                  />
                                ) : null}
                                <span className={companion.photoUrl ? "absolute inset-0 flex items-center justify-center -z-10" : ""}>
                                  {companion.avatarEmoji}
                                </span>
                              </div>

                              {/* Sender Name */}
                              <span className={`font-serif text-xs truncate ${isUnread ? "font-semibold text-stone-950" : "font-medium text-stone-800"}`}>
                                {companion.name}
                              </span>

                              {/* Sender Email Address */}
                              <span className="text-[10px] text-stone-400 font-mono truncate hidden sm:inline">
                                &lt;{item.senderEmail}&gt;
                              </span>
                            </div>

                            {/* Right side: Star & Exact Date/Time Stamp */}
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={(e) => handleToggleStar(companion.id, e)}
                                className="p-0.5 text-stone-400 hover:text-amber-500 transition-colors cursor-pointer"
                                title={isStarred ? "Starred letter" : "Star letter"}
                              >
                                <Star className={`w-3.5 h-3.5 ${isStarred ? "fill-amber-400 text-amber-500" : "text-stone-300 hover:text-amber-500"}`} />
                              </button>
                              <span className={`text-[10px] font-mono tabular-nums shrink-0 ${isUnread ? "font-semibold text-stone-900" : "font-normal text-stone-500"}`}>
                                {item.formattedDisplay}
                              </span>
                            </div>
                          </div>

                          {/* Subject Line */}
                          <div className="mt-1 flex items-baseline gap-1.5 min-w-0">
                            <span className="text-[10px] uppercase font-semibold text-stone-400 font-mono shrink-0">
                              Subject:
                            </span>
                            <span className={`text-xs truncate ${isUnread ? "font-semibold text-stone-900" : "font-medium text-stone-700"}`}>
                              {item.subject}
                            </span>
                          </div>

                          {/* Excerpt Body Preview */}
                          <p className="text-[11px] text-stone-600 line-clamp-2 leading-relaxed mt-1 font-normal">
                            {item.previewText}
                          </p>

                          {/* Footer Meta */}
                          <div className="mt-2 pt-1.5 border-t border-stone-100 flex items-center justify-between text-[10px] text-stone-500">
                            <div className="flex items-center gap-1.5 truncate">
                              <span>{companion.location}</span>
                              <span aria-hidden="true">·</span>
                              <span className="tabular-nums">{companion.age} yrs</span>
                              {companionReport && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="font-semibold text-emerald-700 tabular-nums">{companionReport.matchScore}% Match</span>
                                </>
                              )}
                            </div>
                            <span className={`shrink-0 font-medium ${isUnread ? "text-rose-700" : "text-stone-500"}`}>
                              {item.isUserLastSender ? "You replied" : isUnread ? "New letter" : "Read"}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))
            ) : (
              <div className="space-y-2">
                {sortedEmailItems.map((item) => {
                  const companion = item.companion;
                  const isSelected = selectedMatch?.id === companion.id;
                  const isStarred = starredIds.includes(companion.id);
                  const isUnread = !readIds.includes(companion.id) && !item.isUserLastSender;
                  const companionReport = compatibilityReports[companion.id];

                  return (
                    <div
                      key={companion.id}
                      onClick={() => handleSelectEmail(companion, item)}
                      className={`p-3 rounded-xl border transition-all cursor-pointer text-left relative ${
                        isSelected
                          ? "bg-white border-stone-900 ring-1 ring-stone-900/10 shadow-xs"
                          : isUnread
                          ? "bg-white hover:bg-stone-50 border-stone-300 shadow-2xs"
                          : "bg-stone-50/50 hover:bg-stone-100/60 border-stone-200/70"
                      }`}
                    >
                      {/* Top Row: Sender & Timestamp */}
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          {isUnread ? (
                            <span className="w-2 h-2 rounded-full bg-rose-600 shrink-0" title="Unread letter" />
                          ) : (
                            <span title="Read letter" className="shrink-0 flex items-center">
                              <MailOpen className="w-3 h-3 text-stone-400" />
                            </span>
                          )}

                          <div className={`w-6 h-6 rounded-full bg-gradient-to-tr ${companion.avatarColor} shrink-0 flex items-center justify-center text-xs overflow-hidden border border-stone-200 relative`}>
                            {companion.photoUrl ? (
                              <img
                                src={companion.photoUrl}
                                alt={companion.name}
                                className="w-full h-full object-cover"
                                referrerPolicy="no-referrer"
                                onError={(e) => {
                                  (e.currentTarget as HTMLElement).style.display = "none";
                                }}
                              />
                            ) : null}
                            <span className={companion.photoUrl ? "absolute inset-0 flex items-center justify-center -z-10" : ""}>
                              {companion.avatarEmoji}
                            </span>
                          </div>

                          <span className={`font-serif text-xs truncate ${isUnread ? "font-semibold text-stone-950" : "font-medium text-stone-800"}`}>
                            {companion.name}
                          </span>

                          <span className="text-[10px] text-stone-400 font-mono truncate hidden sm:inline">
                            &lt;{item.senderEmail}&gt;
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={(e) => handleToggleStar(companion.id, e)}
                            className="p-0.5 text-stone-400 hover:text-amber-500 transition-colors cursor-pointer"
                            title={isStarred ? "Starred letter" : "Star letter"}
                          >
                            <Star className={`w-3.5 h-3.5 ${isStarred ? "fill-amber-400 text-amber-500" : "text-stone-300 hover:text-amber-500"}`} />
                          </button>
                          <span className={`text-[10px] font-mono tabular-nums shrink-0 ${isUnread ? "font-semibold text-stone-900" : "font-normal text-stone-500"}`}>
                            {item.formattedDisplay}
                          </span>
                        </div>
                      </div>

                      {/* Subject Line */}
                      <div className="mt-1 flex items-baseline gap-1.5 min-w-0">
                        <span className="text-[10px] uppercase font-semibold text-stone-400 font-mono shrink-0">
                          Subject:
                        </span>
                        <span className={`text-xs truncate ${isUnread ? "font-semibold text-stone-900" : "font-medium text-stone-700"}`}>
                          {item.subject}
                        </span>
                      </div>

                      {/* Excerpt Body Preview */}
                      <p className="text-[11px] text-stone-600 line-clamp-2 leading-relaxed mt-1 font-normal">
                        {item.previewText}
                      </p>

                      {/* Footer Meta */}
                      <div className="mt-2 pt-1.5 border-t border-stone-100 flex items-center justify-between text-[10px] text-stone-500">
                        <div className="flex items-center gap-1.5 truncate">
                          <span>{companion.location}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{companion.age} yrs</span>
                          {companionReport && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-semibold text-emerald-700 tabular-nums">{companionReport.matchScore}% Match</span>
                            </>
                          )}
                        </div>
                        <span className={`shrink-0 font-medium ${isUnread ? "text-rose-700" : "text-stone-500"}`}>
                          {item.isUserLastSender ? "You replied" : isUnread ? "New letter" : "Read"}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Mindful Correspondence Callout */}
        <div className="bg-white border border-stone-200/90 rounded-2xl p-4 sm:p-5 shadow-xs text-stone-700 space-y-1.5 text-left">
          <h4 className="font-serif font-semibold text-sm text-stone-900 flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5 text-stone-500" />
            <span>Epistolary Dating Etiquette</span>
          </h4>
          <p className="text-xs leading-relaxed text-stone-600">
            In Next Chapter, every message is an authentic letter. Take your time to read their reflections and reply with unhurried warmth.
          </p>
        </div>
      </div>

      <div className={`lg:col-span-8 ${conversationsMobileTab === "chat" ? "block" : "hidden lg:block"}`}>
        {selectedMatch ? (
          <div className="bg-white border border-stone-200/90 rounded-2xl p-5 md:p-7 shadow-xs space-y-5">
            {/* Mobile Back Button */}
            <div className="block lg:hidden">
              <button
                type="button"
                onClick={() => setConversationsMobileTab("list")}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-stone-100 hover:bg-stone-200 text-stone-800 font-semibold rounded-xl border border-stone-200 text-xs transition-all cursor-pointer animate-fade-in"
              >
                <ChevronRight className="w-4 h-4 rotate-180 text-stone-600" />
                <span>Back to Correspondence Mailbox</span>
              </button>
            </div>

            {/* Email Reading Pane Letterhead Banner */}
            {selectedEmailData && (
              <div className="bg-[#F8F7F4] border border-stone-200/90 rounded-2xl p-3.5 sm:p-4 text-left space-y-1.5 animate-fade-in">
                <div className="flex items-start justify-between gap-3 flex-wrap sm:flex-nowrap">
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap text-xs">
                      <span className="text-[10px] uppercase font-semibold text-stone-500 font-mono">From:</span>
                      <span className="font-serif font-semibold text-stone-900">{selectedMatch.name}</span>
                      <span className="text-stone-500 font-mono text-[11px]">&lt;{selectedEmailData.senderEmail}&gt;</span>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap text-xs">
                      <span className="text-[10px] uppercase font-semibold text-stone-500 font-mono">Subject:</span>
                      <span className="font-medium text-stone-900">{selectedEmailData.subject}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-[10px] text-stone-500 font-medium font-mono tabular-nums">
                      <Clock className="w-3 h-3 text-stone-400 shrink-0" />
                      <span>Received: {selectedEmailData.formattedDate} at {selectedEmailData.formattedTime}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => handleToggleStar(selectedMatch.id, e)}
                      className="px-2.5 py-1 bg-white border border-stone-200 rounded-xl text-[11px] font-semibold text-stone-700 hover:bg-stone-100 transition-colors flex items-center gap-1 shadow-2xs cursor-pointer"
                      title={starredIds.includes(selectedMatch.id) ? "Starred letter" : "Star letter"}
                    >
                      <Star className={`w-3.5 h-3.5 ${starredIds.includes(selectedMatch.id) ? "fill-amber-400 text-amber-500" : "text-stone-400"}`} />
                      <span>{starredIds.includes(selectedMatch.id) ? "Starred" : "Star"}</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between border-b border-stone-100 pb-4 gap-3 flex-wrap sm:flex-nowrap">
              <div 
                onClick={() => setShowProfileModal(true)}
                className="flex items-center gap-3 cursor-pointer group hover:opacity-95 transition-opacity"
                title="Click to view companion profile"
              >
                <div className={`w-12 h-12 rounded-full bg-gradient-to-tr ${selectedMatch.avatarColor} flex items-center justify-center text-2xl shadow-2xs border border-stone-200 group-hover:scale-105 transition-transform shrink-0 overflow-hidden relative`}>
                  {selectedMatch.photoUrl ? (
                    <img
                      src={selectedMatch.photoUrl}
                      alt={selectedMatch.name}
                      className="w-full h-full object-cover object-center"
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        (e.currentTarget as HTMLElement).style.display = "none";
                      }}
                    />
                  ) : null}
                  <span className={`${selectedMatch.photoUrl ? "absolute inset-0 flex items-center justify-center -z-10" : ""}`}>
                    {selectedMatch.avatarEmoji}
                  </span>
                </div>
                <div className="min-w-0">
                  <h3 className="font-serif font-semibold text-stone-900 text-lg leading-tight flex items-center gap-1.5 flex-wrap">
                    <span>Dialogue with {selectedMatch.name}</span>
                    <span className="text-xs font-sans font-medium text-stone-500 tabular-nums">({selectedMatch.age})</span>
                  </h3>
                  <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                    <p className="text-xs font-normal text-stone-600">{selectedMatch.occupation} · {selectedMatch.location}</p>
                    <span className="inline-flex items-center gap-1.5 text-[10px] font-medium text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                      Cloud Sync (Phone &amp; Web)
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0 flex-wrap">
                {selectedMatch.voiceGreeting && (
                  <button
                    type="button"
                    onClick={() => {
                      if (audioVoiceService.state.isPlaying && audioVoiceService.state.activeProfileId === selectedMatch.id) {
                        audioVoiceService.stop();
                      } else {
                        audioVoiceService.playGreeting(
                          selectedMatch.id,
                          selectedMatch.voiceGreeting!.transcript,
                          selectedMatch.voiceGreeting!.durationSeconds || 16,
                          selectedMatch.gender || "Neutral"
                        );
                      }
                    }}
                    className="text-xs text-stone-800 hover:text-stone-950 font-semibold hover:bg-stone-200 transition-all cursor-pointer flex items-center gap-1.5 bg-stone-100 border border-stone-200 px-3 py-1.5 rounded-xl"
                    title={`Listen to ${selectedMatch.name}'s voice greeting`}
                  >
                    <Volume2 className="w-3.5 h-3.5 text-stone-600" />
                    <span>Voice Note</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setShowProfileModal(true)}
                  className="text-xs text-stone-800 hover:text-stone-950 font-semibold hover:bg-stone-200 transition-all cursor-pointer flex items-center gap-1.5 bg-stone-100 border border-stone-200 px-3 py-1.5 rounded-xl"
                  title="View full companion profile"
                >
                  <User className="w-3.5 h-3.5 text-rose-500" />
                  <span>Profile &amp; Bio</span>
                </button>
              </div>
            </div>

            {/* Tabs for Chat vs Melody Lounge */}
            <div className="flex gap-2 border-b border-stone-100 pb-3 -mt-1">
              <button
                type="button"
                onClick={() => setConversationMode("chat")}
                className={`flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl transition-all cursor-pointer border ${
                  conversationMode === "chat"
                    ? "bg-stone-900 text-white border-stone-900 shadow-xs"
                    : "bg-stone-50 hover:bg-stone-100 border-stone-200 text-stone-700"
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Dialogue Center</span>
              </button>
              <button
                type="button"
                onClick={() => setConversationMode("melody")}
                className={`flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl transition-all cursor-pointer border ${
                  conversationMode === "melody"
                    ? "bg-stone-900 text-white border-stone-900 shadow-xs"
                    : "bg-stone-50 hover:bg-stone-100 border-stone-200 text-stone-700"
                }`}
              >
                <Disc className={`w-3.5 h-3.5 ${conversationMode === "melody" ? "text-amber-300" : "text-stone-500"}`} />
                <span>Melody &amp; Vinyl Lounge</span>
              </button>
            </div>

            {conversationMode === "chat" ? (
              <div className="space-y-4">
                {/* 1-on-1 Companion Prompt Reflection Icebreaker */}
                {(() => {
                  const compReflection = getCompanionPromptReflection(selectedMatch.id);
                  if (!compReflection) return null;
                  return (
                    <div className="bg-[#F8F7F4] border border-stone-200/90 rounded-2xl p-4 text-left space-y-3 animate-fade-in">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-2.5">
                          <span className="text-base sm:text-lg">{compReflection.promptIcon}</span>
                          <div>
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-serif font-semibold text-sm text-stone-900">
                                {selectedMatch.name}&apos;s Prompt Reflection
                              </span>
                              <span className="text-[10px] px-2 py-0.5 rounded-full bg-white text-stone-700 font-semibold border border-stone-200">
                                {compReflection.promptCategory}
                              </span>
                            </div>
                            <p className="text-[11px] text-stone-500 font-normal">
                              &ldquo;{compReflection.promptTitle}&rdquo;
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            disabled={isCompanionTyping}
                            onClick={() => {
                              const replyText = `I was really touched by your thought on "${compReflection.promptTitle}". How did that experience shape your next chapter?`;
                              handleSendMessage(replyText);
                              setReflectionSentNotice(`Sent inquiry to ${selectedMatch.name}`);
                              setTimeout(() => setReflectionSentNotice(null), 5000);
                              setTimeout(() => {
                                if (chatBoxRef.current) {
                                  chatBoxRef.current.scrollTo({
                                    top: chatBoxRef.current.scrollHeight,
                                    behavior: "smooth"
                                  });
                                }
                              }, 80);
                            }}
                            className="px-3.5 py-1.5 rounded-xl bg-stone-900 hover:bg-stone-800 disabled:opacity-50 text-white text-[11px] font-semibold shadow-xs transition-all cursor-pointer flex items-center gap-1.5"
                            title="Send this reflection inquiry directly to companion"
                          >
                            <Sparkles className={`w-3.5 h-3.5 text-amber-300 ${isCompanionTyping ? "animate-spin" : ""}`} />
                            <span>{isCompanionTyping ? "Replying..." : "Reply to reflection"}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              handleOpenCustomizeDraft(compReflection.promptTitle);
                            }}
                            className="px-3 py-1.5 rounded-xl bg-white hover:bg-stone-100 text-stone-800 border border-stone-200 text-[11px] font-semibold transition-all cursor-pointer shadow-2xs flex items-center gap-1"
                            title="Open writing assistant to customize and polish your draft"
                          >
                            <span>Customize Draft</span>
                          </button>
                        </div>
                      </div>

                      {reflectionSentNotice && (
                        <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-1.5 text-xs text-emerald-800 font-medium flex items-center justify-between animate-fade-in">
                          <span className="flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            <span>{reflectionSentNotice}</span>
                          </span>
                          <span className="text-[10px] text-emerald-700 font-normal">
                            {isCompanionTyping ? "Companion typing..." : "Waiting for reply"}
                          </span>
                        </div>
                      )}

                      <p className="text-xs text-stone-800 italic font-serif leading-relaxed bg-white border border-stone-200/80 rounded-xl p-3">
                        &ldquo;{compReflection.reflection}&rdquo;
                      </p>
                    </div>
                  );
                })()}

                <div ref={chatBoxRef} className="bg-[#F8F7F4]/80 border border-stone-200/80 rounded-2xl p-4 h-[360px] overflow-y-auto space-y-3.5">
                  {currentMatchChatHistory.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center p-6 text-center text-stone-500 space-y-2">
                      <Coffee className="w-8 h-8 text-stone-300" />
                      <p className="text-xs font-medium max-w-sm leading-relaxed">
                        Choose one of the Conversation Sparks below to begin your unhurried dialogue.
                      </p>
                    </div>
                  ) : (
                    currentMatchChatHistory.map((msg, idx) => {
                      const isUser = msg.senderId === "user";
                      const isSystem = msg.senderId === "system";

                      // Check if date divider should be displayed
                      const currentDateHeader = getMessageDateHeader(msg.timestamp);
                      const prevDateHeader = idx > 0 ? getMessageDateHeader(currentMatchChatHistory[idx - 1].timestamp) : null;
                      const showDateDivider = Boolean(currentDateHeader && currentDateHeader !== prevDateHeader);

                      if (isSystem) {
                        return (
                          <React.Fragment key={msg.id}>
                            {showDateDivider && (
                              <div className="flex items-center justify-center my-3">
                                <span className="text-[10px] font-semibold text-stone-600 bg-white border border-stone-200/90 px-3 py-0.5 rounded-full shadow-2xs tabular-nums">
                                  {currentDateHeader}
                                </span>
                              </div>
                            )}
                            <div className="flex justify-center my-4 animate-scale-up">
                              <div className="bg-white border border-amber-200 text-stone-800 rounded-2xl px-5 py-4 max-w-[90%] text-xs shadow-xs space-y-2.5">
                                <div className="flex items-center gap-2">
                                  <Sparkles className="w-4 h-4 text-amber-600" />
                                  <span className="font-semibold uppercase tracking-wider text-[10px] text-amber-800">Membership Notice</span>
                                </div>
                                <p className="font-normal leading-relaxed text-stone-700">{msg.text}</p>
                                <div className="flex justify-end gap-2 pt-1">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const event = new CustomEvent("open-subscription-modal");
                                      window.dispatchEvent(event);
                                    }}
                                    className="px-3.5 py-1.5 bg-stone-900 hover:bg-stone-800 text-white font-semibold rounded-xl text-[11px] transition-all cursor-pointer shadow-xs"
                                  >
                                    Upgrade to Premium
                                  </button>
                                </div>
                              </div>
                            </div>
                          </React.Fragment>
                        );
                      }

                      return (
                        <React.Fragment key={msg.id}>
                          {showDateDivider && (
                            <div className="flex items-center justify-center my-3">
                              <span className="text-[10px] font-semibold text-stone-600 bg-white border border-stone-200/90 px-3 py-0.5 rounded-full shadow-2xs tabular-nums">
                                {currentDateHeader}
                              </span>
                            </div>
                          )}
                          <div
                            className={`flex ${isUser ? "justify-end" : "justify-start"} animate-scale-up`}
                          >
                            <div
                              className={`max-w-[75%] rounded-2xl px-4 py-3 text-xs leading-relaxed ${
                                isUser
                                  ? "bg-stone-900 text-white font-normal shadow-xs rounded-br-none"
                                  : "bg-white border border-stone-200/90 text-stone-800 shadow-2xs rounded-bl-none font-normal"
                              }`}
                            >
                              <p>{msg.text}</p>
                              <span className={`block text-[9px] text-right mt-1.5 tabular-nums ${isUser ? "text-stone-300" : "text-stone-400"}`}>
                                {formatMessageTimestamp(msg.timestamp)}
                              </span>
                            </div>
                          </div>
                        </React.Fragment>
                      );
                    })
                  )}

                  {isCompanionTyping && (
                    <div className="flex justify-start">
                      <div className="bg-white border border-stone-200/90 text-stone-800 rounded-2xl rounded-bl-none px-4 py-3 max-w-[75%] text-xs shadow-2xs">
                        <div className="flex items-center gap-2">
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-stone-600" />
                          <span className="font-medium italic text-stone-600">{selectedMatch.name} is composing a reply...</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <span className="block text-[11px] font-semibold text-stone-500 uppercase tracking-wider">Conversation Sparks (Tap to ask)</span>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {(CONVERSATION_SPARKS[selectedMatch.id] || []).map((spark, index) => (
                      <button
                        key={index}
                        onClick={() => handleSendMessage(spark)}
                        disabled={isCompanionTyping}
                        className="text-left text-xs bg-stone-50/70 hover:bg-stone-100 border border-stone-200/80 p-2.5 rounded-xl text-stone-800 outline-none transition-all cursor-pointer font-medium"
                      >
                        &ldquo;{spark}&rdquo;
                      </button>
                    ))}
                  </div>
                </div>

                {/* Writing Assistant Toolbar directly on Dialogue Page */}
                <div className="bg-[#F8F7F4] border border-stone-200/90 rounded-2xl p-3.5 space-y-2.5 text-left">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-stone-900">
                      <Sparkles className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      <span>Writing Assistant for {selectedMatch.name}</span>
                      <span className="text-[11px] text-stone-500 font-normal hidden sm:inline">
                        · Personalize tone &amp; polish thoughts
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 flex-wrap">
                      {polishSuccessNotice && (
                        <span className="text-[10px] font-semibold text-emerald-700 flex items-center gap-1 animate-fade-in mr-1">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          <span>{polishSuccessNotice}</span>
                        </span>
                      )}

                      {(() => {
                        const compRefl = getCompanionPromptReflection(selectedMatch.id);
                        if (!compRefl) return null;
                        return (
                          <button
                            type="button"
                            onClick={() => {
                              const starter = `I was really touched by your thought on "${compRefl.promptTitle}". How did that experience shape your next chapter?`;
                              setChatInputValue(starter);
                              chatInputRef.current?.focus();
                            }}
                            className="text-[10px] font-semibold px-2.5 py-1 rounded-lg bg-white border border-stone-200 text-stone-700 hover:bg-stone-100 transition-all cursor-pointer flex items-center gap-1 shadow-2xs"
                            title="Insert thought on companion reflection"
                          >
                            <span>Reflection Inquiry</span>
                          </button>
                        );
                      })()}

                      <button
                        type="button"
                        onClick={() => handleOpenCustomizeDraft()}
                        className="text-[10px] font-semibold px-2.5 py-1 rounded-lg bg-white border border-stone-200 text-stone-700 hover:bg-stone-100 transition-all cursor-pointer flex items-center gap-1 shadow-2xs"
                        title="Open full draft customizer modal"
                      >
                        <span>Draft Studio</span>
                      </button>
                    </div>
                  </div>

                  {/* Tone selector */}
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[10px] font-semibold text-stone-500 uppercase tracking-wider mr-0.5">
                      Tone:
                    </span>
                    {[
                      { key: "warm", label: "Warm", desc: "Heartfelt & Kind" },
                      { key: "intellectual", label: "In-Depth", desc: "Reflective & Wise" },
                      { key: "cozy", label: "Cozy", desc: "Relaxed Morning Coffee" },
                      { key: "romantic", label: "Romantic", desc: "Poetic & Sincere" }
                    ].map((t) => (
                      <button
                        key={t.key}
                        type="button"
                        disabled={isPolishingDraft}
                        onClick={() => {
                          setDraftTone(t.key as any);
                          handlePolishMessage(chatInputValue, t.key as any, "input");
                        }}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-all cursor-pointer flex items-center gap-1 ${
                          draftTone === t.key
                            ? "bg-stone-900 text-white border-stone-900 shadow-2xs"
                            : "bg-white text-stone-700 border-stone-200 hover:bg-stone-100"
                        }`}
                        title={t.desc}
                      >
                        <span>{t.label}</span>
                      </button>
                    ))}

                    <button
                      type="button"
                      disabled={isPolishingDraft}
                      onClick={() => handlePolishMessage(chatInputValue, draftTone, "input")}
                      className="ml-auto px-3.5 py-1.5 rounded-xl bg-stone-900 hover:bg-stone-800 disabled:opacity-40 text-white text-[11px] font-semibold transition-all cursor-pointer flex items-center gap-1.5 shadow-2xs"
                      title={chatInputValue.trim() ? "Refine and elevate your draft thought" : "Generate a personalized opening message for this companion"}
                    >
                      <Sparkles className={`w-3.5 h-3.5 text-amber-300 ${isPolishingDraft ? "animate-spin" : ""}`} />
                      <span>{isPolishingDraft ? "Polishing..." : chatInputValue.trim() ? "Polish Draft" : "Draft Opening"}</span>
                    </button>
                  </div>
                </div>

                <div className="pt-1 flex items-center gap-2">
                  <input
                    ref={chatInputRef}
                    type="text"
                    value={chatInputValue}
                    onChange={(e) => setChatInputValue(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleSendMessage();
                    }}
                    placeholder={`Draft a warm response to ${selectedMatch.name}...`}
                    className="flex-1 bg-white border border-stone-200 rounded-xl px-4 py-3 text-sm text-stone-900 outline-none focus:ring-2 focus:ring-stone-900/10 focus:border-stone-400 transition-all font-normal placeholder:text-stone-400"
                  />
                  <button
                    type="button"
                    onClick={() => handlePolishMessage(chatInputValue, draftTone, "input")}
                    disabled={isPolishingDraft}
                    className="py-3 px-3 bg-stone-100 hover:bg-stone-200 border border-stone-200 text-stone-800 rounded-xl text-xs font-semibold transition-all cursor-pointer outline-none shrink-0 flex items-center gap-1.5 disabled:opacity-40"
                    title={chatInputValue.trim() ? "Polish current draft" : "Draft opening message"}
                  >
                    <Sparkles className={`w-3.5 h-3.5 text-amber-600 ${isPolishingDraft ? "animate-spin" : ""}`} />
                    <span className="hidden sm:inline">{isPolishingDraft ? "Polishing..." : chatInputValue.trim() ? "Polish" : "Draft"}</span>
                  </button>
                  <button
                    onClick={() => handleSendMessage()}
                    disabled={!chatInputValue.trim() || isCompanionTyping}
                    className="p-3 bg-stone-900 hover:bg-stone-800 disabled:opacity-40 text-white rounded-xl shadow-xs transition-all cursor-pointer outline-none shrink-0"
                    title="Send message"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>

                {polishSuccessNotice && (
                  <div className="pt-1 flex items-center justify-between text-[11px] font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-1.5 animate-fade-in">
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>{polishSuccessNotice}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setPolishSuccessNotice(null)}
                      className="text-emerald-700 hover:text-emerald-950 text-[10px] underline ml-2 cursor-pointer"
                    >
                      Dismiss
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <MelodyVinylLounge 
                selectedMatch={selectedMatch}
                idToken={idToken}
                currentUser={currentUser}
              />
            )}
          </div>
        ) : (
          <div className="h-full flex items-center justify-center bg-white border border-stone-200/90 rounded-2xl p-12 text-center text-stone-500">
            <p className="text-sm font-normal">Please select a companion from your inbox to begin a dialogue.</p>
          </div>
        )}
      </div>
    </div>

  {/* Customize Draft & AI Writing Polish Modal */}
  {showDraftModal && selectedMatch && typeof document !== "undefined" && createPortal(
    <div 
      className="fixed inset-0 bg-stone-950/50 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 z-[100] animate-fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) setShowDraftModal(false);
      }}
    >
      <div className="bg-[#F8F7F4] border border-stone-200/90 rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-scale-up">
        {/* Modal Header */}
        <div className="bg-white border-b border-stone-200/80 p-4 sm:p-5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-full bg-gradient-to-tr ${selectedMatch.avatarColor} shrink-0 flex items-center justify-center text-xl overflow-hidden relative border border-stone-200 shadow-2xs`}>
              {selectedMatch.photoUrl ? (
                <img src={selectedMatch.photoUrl} alt={selectedMatch.name} className="w-full h-full object-cover" />
              ) : (
                <span>{selectedMatch.avatarEmoji}</span>
              )}
            </div>
            <div>
              <h3 className="font-serif font-semibold text-base sm:text-lg text-stone-900 leading-tight flex items-center gap-1.5">
                <span>Customize Draft for {selectedMatch.name}</span>
                <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
              </h3>
              <p className="text-xs text-stone-500 font-normal">
                Personalize your message or refine its tone
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowDraftModal(false)}
            className="w-8 h-8 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-700 flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-4">
          {/* Reflection Context preview */}
          {(() => {
            const refl = getCompanionPromptReflection(selectedMatch.id);
            if (!refl) return null;
            return (
              <div className="bg-white border border-stone-200/80 rounded-xl p-3.5 text-xs space-y-1.5 text-left">
                <div className="flex items-center gap-1.5 text-stone-500 font-semibold text-[10px] uppercase tracking-wider">
                  <span>Companion Reflection · &ldquo;{refl.promptTitle}&rdquo;</span>
                </div>
                <p className="text-stone-800 italic font-serif leading-relaxed bg-[#F8F7F4] border border-stone-200/60 rounded-lg p-2.5">
                  &ldquo;{refl.reflection}&rdquo;
                </p>
              </div>
            );
          })()}

          {/* Editable Textarea */}
          <div className="space-y-1.5 text-left">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-semibold text-stone-500 uppercase tracking-wider flex items-center gap-1">
                <span>Your Thoughtful Note</span>
              </label>
              {polishSuccessNotice && (
                <span className="text-[11px] font-semibold text-emerald-700 animate-fade-in flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{polishSuccessNotice}</span>
                </span>
              )}
            </div>
            <textarea
              value={draftMessage}
              onChange={(e) => setDraftMessage(e.target.value)}
              rows={4}
              placeholder={`Write your heartfelt note to ${selectedMatch.name}...`}
              className="w-full bg-white border border-stone-200 rounded-xl p-3.5 text-sm text-stone-900 font-normal outline-none focus:ring-2 focus:ring-stone-900/10 focus:border-stone-400 transition-all leading-relaxed placeholder:text-stone-400"
            />
          </div>

          {/* AI Writing Polish Options */}
          <div className="space-y-2.5 bg-white border border-stone-200/90 rounded-xl p-3.5 text-left">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-stone-800 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                <span>Writing Assistant (Select Tone)</span>
              </span>
              {isPolishingDraft && (
                <span className="text-[10px] font-medium text-stone-500 flex items-center gap-1">
                  <Loader2 className="w-3 h-3 animate-spin text-stone-600" />
                  <span>Refining...</span>
                </span>
              )}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              <button
                type="button"
                disabled={isPolishingDraft}
                onClick={() => {
                  setDraftTone("warm");
                  handlePolishMessage(draftMessage, "warm", "modal");
                }}
                className={`py-2 px-1.5 rounded-xl text-[11px] font-semibold border transition-all cursor-pointer flex flex-col items-center justify-center gap-0.5 text-center ${
                  draftTone === "warm" && !isPolishingDraft
                    ? "bg-stone-900 text-white border-stone-900 shadow-xs"
                    : "bg-stone-50/70 text-stone-700 border-stone-200 hover:bg-stone-100"
                }`}
              >
                <span>Warm</span>
                <span className="text-[9px] font-normal opacity-80">Sincere &amp; Kind</span>
              </button>

              <button
                type="button"
                disabled={isPolishingDraft}
                onClick={() => {
                  setDraftTone("intellectual");
                  handlePolishMessage(draftMessage, "intellectual", "modal");
                }}
                className={`py-2 px-1.5 rounded-xl text-[11px] font-semibold border transition-all cursor-pointer flex flex-col items-center justify-center gap-0.5 text-center ${
                  draftTone === "intellectual" && !isPolishingDraft
                    ? "bg-stone-900 text-white border-stone-900 shadow-xs"
                    : "bg-stone-50/70 text-stone-700 border-stone-200 hover:bg-stone-100"
                }`}
              >
                <span>In-Depth</span>
                <span className="text-[9px] font-normal opacity-80">Reflective Life</span>
              </button>

              <button
                type="button"
                disabled={isPolishingDraft}
                onClick={() => {
                  setDraftTone("cozy");
                  handlePolishMessage(draftMessage, "cozy", "modal");
                }}
                className={`py-2 px-1.5 rounded-xl text-[11px] font-semibold border transition-all cursor-pointer flex flex-col items-center justify-center gap-0.5 text-center ${
                  draftTone === "cozy" && !isPolishingDraft
                    ? "bg-stone-900 text-white border-stone-900 shadow-xs"
                    : "bg-stone-50/70 text-stone-700 border-stone-200 hover:bg-stone-100"
                }`}
              >
                <span>Cozy</span>
                <span className="text-[9px] font-normal opacity-80">Morning Coffee</span>
              </button>

              <button
                type="button"
                disabled={isPolishingDraft}
                onClick={() => {
                  setDraftTone("romantic");
                  handlePolishMessage(draftMessage, "romantic", "modal");
                }}
                className={`py-2 px-1.5 rounded-xl text-[11px] font-semibold border transition-all cursor-pointer flex flex-col items-center justify-center gap-0.5 text-center ${
                  draftTone === "romantic" && !isPolishingDraft
                    ? "bg-stone-900 text-white border-stone-900 shadow-xs"
                    : "bg-stone-50/70 text-stone-700 border-stone-200 hover:bg-stone-100"
                }`}
              >
                <span>Romantic</span>
                <span className="text-[9px] font-normal opacity-80">Poetic &amp; Sincere</span>
              </button>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="bg-white border-t border-stone-200/80 p-4 sm:p-5 flex items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setChatInputValue(draftMessage);
              setShowDraftModal(false);
              setTimeout(() => {
                chatInputRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
                chatInputRef.current?.focus();
              }, 120);
            }}
            className="px-3.5 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 border border-stone-200 text-xs font-semibold transition-all cursor-pointer"
          >
            Load in Composer
          </button>

          <button
            type="button"
            disabled={!draftMessage.trim() || isCompanionTyping || isPolishingDraft}
            onClick={() => {
              setShowDraftModal(false);
              handleSendMessage(draftMessage);
            }}
            className="px-5 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 disabled:opacity-50 text-white text-xs font-semibold shadow-xs transition-all cursor-pointer flex items-center gap-1.5"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Send to {selectedMatch.name}</span>
          </button>
        </div>
      </div>
    </div>,
    document.body
  )}

  {/* Companion Profile Details Modal Popup */}
  {showProfileModal && selectedMatch && typeof document !== "undefined" && createPortal(
    <div 
      className="fixed inset-0 bg-stone-950/50 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 z-[100] animate-fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) setShowProfileModal(false);
      }}
    >
      <div className="bg-[#F8F7F4] border border-stone-200/90 rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-scale-up">
        {/* Modal Header */}
        <div className="bg-white border-b border-stone-200/80 p-4 sm:p-5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-rose-50 border border-rose-200/80 flex items-center justify-center text-rose-600 shrink-0">
              <User className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-serif font-semibold text-base sm:text-lg text-stone-900 leading-tight">
                Companion Profile
              </h3>
              <p className="text-[11px] text-stone-500 font-normal">
                Verified Next Chapter Member
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowProfileModal(false)}
            className="w-8 h-8 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-700 flex items-center justify-center transition-colors cursor-pointer"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body: Scrollable */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-4 text-left">
          {/* Avatar & Key Overview */}
          <div className="bg-white border border-stone-200/90 rounded-2xl p-4 shadow-2xs flex items-center gap-4">
            <div className={`w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-tr ${selectedMatch.avatarColor} flex items-center justify-center text-3xl sm:text-4xl shadow-xs border border-stone-200 shrink-0 overflow-hidden relative`}>
              {selectedMatch.photoUrl ? (
                <img
                  src={selectedMatch.photoUrl}
                  alt={selectedMatch.name}
                  className="w-full h-full object-cover object-center"
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    (e.currentTarget as HTMLElement).style.display = "none";
                  }}
                />
              ) : null}
              <span className={`${selectedMatch.photoUrl ? "absolute inset-0 flex items-center justify-center -z-10" : ""}`}>
                {selectedMatch.avatarEmoji}
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h4 className="font-serif font-semibold text-lg sm:text-xl text-stone-900">
                  {selectedMatch.name}
                </h4>
                <span className="text-sm font-sans font-medium text-stone-500 tabular-nums">
                  ({selectedMatch.age})
                </span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-[10px] font-semibold border border-emerald-200">
                  Active
                </span>
              </div>

              <p className="text-xs font-medium text-stone-700 mt-0.5">{selectedMatch.occupation}</p>

              <div className="flex items-center gap-2 mt-1.5 text-xs text-stone-600 flex-wrap">
                <span className="flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-emerald-700" />
                  <span>{selectedMatch.location}</span>
                </span>
                {selectedMatch.distanceMiles !== undefined && (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 font-semibold text-[10px] border border-emerald-200 tabular-nums">
                    {formatDistance(selectedMatch.distanceMiles, selectedMatch.distanceKm)}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Authentic Companion Voice Greeting Audio Player */}
          {selectedMatch.voiceGreeting && (
            <div className="pt-0.5">
              <VoiceGreetingPlayer
                greeting={selectedMatch.voiceGreeting}
                companionName={selectedMatch.name}
                gender={selectedMatch.gender}
                accent={selectedMatch.voiceGreeting.accent}
                isUnlocked={true}
              />
            </div>
          )}

          {/* Physical Metrics, Education & Life Chapter */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="bg-white border border-stone-200/90 rounded-xl p-2.5">
              <span className="text-[10px] uppercase font-semibold text-stone-500 tracking-wider block">Height</span>
              <span className="text-xs font-semibold text-stone-900 flex items-center gap-1 mt-0.5 tabular-nums">
                <Ruler className="w-3 h-3 text-stone-500" />
                {selectedMatch.height ? formatHeight(selectedMatch.height) : "Not listed"}
              </span>
            </div>

            <div className="bg-white border border-stone-200/90 rounded-xl p-2.5">
              <span className="text-[10px] uppercase font-semibold text-stone-500 tracking-wider block">Weight</span>
              <span className="text-xs font-semibold text-stone-900 flex items-center gap-1 mt-0.5 tabular-nums">
                <Scale className="w-3 h-3 text-stone-500" />
                {selectedMatch.weight ? `${selectedMatch.weight} lbs` : "Not listed"}
              </span>
            </div>

            {selectedMatch.educationLevel && (
              <div className="bg-white border border-stone-200/90 rounded-xl p-2.5">
                <span className="text-[10px] uppercase font-semibold text-stone-500 tracking-wider block flex items-center gap-1">
                  <GraduationCap className="w-3 h-3 text-stone-500" />
                  <span>Education</span>
                </span>
                <span className="text-xs font-semibold text-stone-900 truncate block mt-0.5" title={selectedMatch.educationLevel}>
                  {selectedMatch.educationLevel}
                </span>
              </div>
            )}

            <div className={`bg-white border border-stone-200/90 rounded-xl p-2.5 ${selectedMatch.educationLevel ? "" : "col-span-2"}`}>
              <span className="text-[10px] uppercase font-semibold text-stone-500 tracking-wider block">Life Chapter</span>
              <span className="text-xs font-semibold text-stone-900 truncate block mt-0.5">
                {selectedMatch.chapterTheme || "New Chapter"}
              </span>
            </div>
          </div>

          {/* Relationship Goal Banner */}
          <div className="bg-rose-50/70 border border-rose-200/80 rounded-xl p-3 flex items-center gap-2.5">
            <Heart className="w-4 h-4 text-rose-500 shrink-0" />
            <div className="text-xs">
              <span className="font-semibold text-rose-950">Looking for: </span>
              <span className="text-rose-900 font-normal">{selectedMatch.relationshipGoal}</span>
            </div>
          </div>

          {/* Bio Introduction */}
          <div className="bg-white border border-stone-200/90 rounded-2xl p-4 space-y-1.5 shadow-2xs">
            <h5 className="text-[10px] font-semibold text-stone-500 uppercase tracking-wider">
              Personal Story &amp; Introduction
            </h5>
            <p className="text-xs text-stone-800 leading-relaxed italic bg-[#F8F7F4] p-3 rounded-xl border border-stone-200/70">
              &ldquo;{selectedMatch.bio}&rdquo;
            </p>
          </div>

          {/* Passions & Hobbies */}
          <div className="bg-white border border-stone-200/90 rounded-2xl p-4 space-y-2 shadow-2xs">
            <h5 className="text-[10px] font-semibold text-stone-500 uppercase tracking-wider">
              Passions, Arts &amp; Hobbies
            </h5>
            <div className="flex flex-wrap gap-1.5">
              {(selectedMatch.interests || []).map((interest) => (
                <span
                  key={interest}
                  className="text-xs px-2.5 py-1 bg-stone-50 border border-stone-200 text-stone-800 rounded-lg font-medium"
                >
                  {interest}
                </span>
              ))}
            </div>
          </div>

          {/* Values */}
          {selectedMatch.values && selectedMatch.values.length > 0 && (
            <div className="bg-white border border-stone-200/90 rounded-2xl p-4 space-y-2 shadow-2xs">
              <h5 className="text-[10px] font-semibold text-stone-500 uppercase tracking-wider">
                Core Life Values
              </h5>
              <div className="flex flex-wrap gap-1.5">
                {selectedMatch.values.map((val) => (
                  <span
                    key={val}
                    className="text-xs px-2.5 py-1 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-lg font-medium"
                  >
                    {val}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* AI Compatibility Harmony Report if available */}
          {compatibilityReports[selectedMatch.id] && (
            <div className="bg-white border border-emerald-200 rounded-2xl p-4 space-y-2">
              <div className="flex items-center justify-between">
                <h5 className="text-[10px] font-semibold text-emerald-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Compatibility Harmony</span>
                </h5>
                <span className="text-xs font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 tabular-nums">
                  {compatibilityReports[selectedMatch.id].matchScore}% Alignment
                </span>
              </div>
              <p className="text-xs text-stone-700 italic leading-relaxed">
                &ldquo;{compatibilityReports[selectedMatch.id].summary}&rdquo;
              </p>
              {compatibilityReports[selectedMatch.id].sharedStrengths && (
                <div className="pt-1.5">
                  <span className="text-[10px] font-semibold text-emerald-800 uppercase tracking-wider block mb-1">
                    Shared Strengths
                  </span>
                  <ul className="space-y-1">
                    {compatibilityReports[selectedMatch.id].sharedStrengths.map((strength, sIdx) => (
                      <li key={sIdx} className="text-xs text-stone-800 flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                        <span>{strength}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Modal Footer Actions */}
        <div className="bg-white border-t border-stone-200/80 p-3.5 sm:p-4 flex items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setShowProfileModal(false);
              setActiveTab("storyroom");
            }}
            className="px-3.5 py-2 bg-stone-100 hover:bg-stone-200 text-stone-800 border border-stone-200 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5"
          >
            <BookOpen className="w-3.5 h-3.5 text-stone-600" />
            <span className="hidden sm:inline">Co-create Story in Storyroom</span>
            <span className="sm:hidden">Storyroom</span>
          </button>

          <button
            type="button"
            onClick={() => setShowProfileModal(false)}
            className="px-5 py-2 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 shadow-xs"
          >
            <MessageSquare className="w-3.5 h-3.5 text-stone-300" />
            <span>Continue Dialogue</span>
          </button>
        </div>
      </div>
    </div>,
    document.body
  )}
</div>
  );
};


// Component 4: Storyroom
interface SavedStory {
  id: string;
  authorName: string;
  authorEmoji: string;
  scenario: string;
  text: string;
  timestamp: string;
}

interface StoryroomProps {
  matches: Profile[];
  storyAuthorId: string;
  setStoryAuthorId: (val: string) => void;
  storyPrompt: string;
  setStoryPrompt: (val: string) => void;
  storyCustomPrompt: string;
  setStoryCustomPrompt: (val: string) => void;
  isGeneratingStory: boolean;
  generatedStory: string;
  storyCollection: SavedStory[];
  savedStorySuccess: boolean;
  handleGenerateStory: () => void;
  handleSaveStoryToMemories: () => void;
  handleDeleteSavedStory: (id: string) => void;
}

export const StoryroomPanel: React.FC<StoryroomProps> = ({
  matches,
  storyAuthorId,
  setStoryAuthorId,
  storyPrompt,
  setStoryPrompt,
  storyCustomPrompt,
  setStoryCustomPrompt,
  isGeneratingStory,
  generatedStory,
  storyCollection,
  savedStorySuccess,
  handleGenerateStory,
  handleSaveStoryToMemories,
  handleDeleteSavedStory
}) => {
  return (
    <div id="storyroom-pane" className="space-y-6 animate-fade-in w-full">
      <div className="bg-white border border-stone-200/90 rounded-2xl p-5 md:p-6 shadow-2xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="space-y-1">
          <h2 className="text-2xl font-serif font-bold text-stone-900 flex items-center gap-2 tracking-tight">
            <BookOpen className="w-5 h-5 text-sky-600" />
            <span>Storyroom</span>
          </h2>
          <p className="text-xs sm:text-sm text-stone-600 max-w-2xl">
            Collaborate with your selected companion to draft a romantic, heartwarming narrative scene about a future dream date or a quiet shared memory.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-stone-200/90 rounded-2xl p-6 shadow-2xs space-y-5">
            <h3 className="font-serif font-bold text-base text-stone-900 pb-2 border-b border-stone-100">Configure Narrative Settings</h3>
            
            <div className="space-y-2">
              <label className="block text-xs font-bold text-stone-700 uppercase tracking-widest">Co-Author Companion</label>
              <select
                value={storyAuthorId}
                onChange={(e) => setStoryAuthorId(e.target.value)}
                className="w-full bg-stone-50/70 border border-stone-200 rounded-xl px-3 py-2.5 text-stone-900 font-medium focus:outline-none focus:bg-white text-xs"
              >
                {matches.map(m => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.occupation})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-stone-700 uppercase tracking-widest">Select Narrative Setting</label>
              <select
                value={storyPrompt}
                onChange={(e) => setStoryPrompt(e.target.value)}
                className="w-full bg-stone-50/70 border border-stone-200 rounded-xl px-3 py-2.5 text-stone-900 font-medium focus:outline-none focus:bg-white text-xs"
              >
                <option value="A peaceful autumn stroll in a coastal town sharing deep childhood memories.">A peaceful autumn stroll in Sausalito</option>
                <option value="Sailing into the golden twilight of a calm ocean, feeling the salty breeze.">Sailing into the golden twilight</option>
                <option value="Growing an organic winter greenhouse together, nurturing rare orchids.">Nurturing a winter greenhouse together</option>
                <option value="A cozy rainy day in a quiet independent bookstore, sharing poetry over coffee.">Cozy rainy day in a quiet bookstore</option>
                <option value="custom">Create Your Own Custom Scenario...</option>
              </select>
            </div>

            {storyPrompt === "custom" && (
              <div className="space-y-2 animate-scale-up">
                <label className="block text-xs font-bold text-stone-700 uppercase tracking-widest">Custom Scenario Draft</label>
                <textarea
                  value={storyCustomPrompt}
                  onChange={(e) => setStoryCustomPrompt(e.target.value)}
                  placeholder="e.g., Cooking wood-fired sourdough pizzas in a brick oven during a warm summer evening..."
                  className="w-full h-24 bg-stone-50/70 border border-stone-200 rounded-xl p-3 text-xs text-stone-900 focus:outline-none focus:bg-white font-medium resize-none"
                />
                {(() => {
                  const leak = detectPlatformLeakage(storyCustomPrompt);
                  if (leak.isLeak) {
                    return (
                      <div className="flex items-start gap-2 p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-[11px] animate-fade-in">
                        <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-bold">Contact Info Detected ({leak.label})</p>
                          <p className="text-[10px] text-rose-700 leading-tight mt-0.5">{leak.reason}</p>
                        </div>
                      </div>
                    );
                  }
                  return null;
                })()}
              </div>
            )}

            <button
              type="button"
              onClick={handleGenerateStory}
              disabled={isGeneratingStory || (storyPrompt === "custom" && (!storyCustomPrompt.trim() || detectPlatformLeakage(storyCustomPrompt).isLeak))}
              className="w-full py-3 bg-stone-900 hover:bg-stone-800 disabled:opacity-50 text-white font-semibold rounded-xl text-xs transition-all shadow-2xs flex items-center justify-center gap-2 cursor-pointer border-none"
            >
              {isGeneratingStory ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Weaving Your Shared Story...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span>Co-Write Story</span>
                </>
              )}
            </button>
          </div>

          <div className="bg-white border border-stone-200/90 rounded-2xl p-6 text-stone-700 space-y-2 shadow-2xs">
            <h4 className="font-serif font-bold text-sm text-stone-900">Why We Co-Write</h4>
            <p className="text-[11px] leading-relaxed text-stone-600">
              Shared narratives allow mature hearts to explore compatibility, travel expectations, and mutual humor without pressure. Your generated story will be written in refined third-person. Save it to build a co-authored memories library.
            </p>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-6">
          {isGeneratingStory ? (
            <div className="bg-white border border-stone-200/90 rounded-2xl p-12 flex flex-col justify-center items-center text-center space-y-4 min-h-[300px]">
              <Loader2 className="w-10 h-10 text-stone-600 animate-spin" />
              <div>
                <h4 className="font-serif font-bold text-stone-900 text-base">Weaving the Threads</h4>
                <p className="text-xs text-stone-600 max-w-sm mt-1 leading-relaxed">
                  Crafting a cozy, dignified story tailored specifically to your profile details and selected scenario. One moment...
                </p>
              </div>
            </div>
          ) : generatedStory ? (
            <div className="bg-white border border-stone-200/90 p-7 sm:p-8 rounded-2xl shadow-sm space-y-6 animate-scale-up">
              <div className="flex justify-between items-center border-b border-stone-100 pb-3">
                <span className="text-[10px] font-bold text-stone-700 uppercase tracking-widest flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  Co-Authored Narrative Scene
                </span>
                <span className="text-xs font-serif font-semibold italic text-stone-500">Chapter draft</span>
              </div>

              <div className="space-y-4">
                {generatedStory.split("\n\n").map((para, idx) => (
                  <p key={idx} className="font-serif text-sm sm:text-base leading-relaxed text-stone-800 text-justify indent-4">
                    {para}
                  </p>
                ))}
              </div>

              <div className="border-t border-stone-100 pt-5 flex flex-wrap gap-2 justify-between items-center">
                <button
                  type="button"
                  onClick={handleSaveStoryToMemories}
                  disabled={savedStorySuccess}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold shadow-2xs transition-all flex items-center gap-1.5 cursor-pointer border ${
                    savedStorySuccess
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : "bg-stone-900 hover:bg-stone-800 text-white border-stone-900"
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{savedStorySuccess ? "Saved to Memories!" : "Save to Memories Library"}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(generatedStory);
                  }}
                  className="px-3.5 py-2 bg-white hover:bg-stone-50 text-stone-800 border border-stone-200 rounded-xl text-xs font-semibold transition-all cursor-pointer"
                >
                  Copy Story Text
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-white border border-stone-200/90 rounded-2xl p-12 flex flex-col justify-center items-center text-center space-y-3 min-h-[300px]">
              <BookOpen className="w-9 h-9 text-stone-300" />
              <div>
                <h4 className="font-serif font-bold text-stone-900 text-base">Your Narrative Canvas is Blank</h4>
                <p className="text-xs text-stone-600 max-w-sm mt-1 leading-relaxed">
                  Configure your settings on the left sidebar and click "Co-Write Story" to reveal custom-tailored creative matching stories.
                </p>
              </div>
            </div>
          )}

          <div className="bg-white border border-stone-200/90 rounded-2xl p-6 shadow-2xs space-y-4">
            <h3 className="font-serif font-bold text-base text-stone-900 flex items-center gap-1.5 tabular-nums">
              <BookOpen className="w-4 h-4 text-stone-600" />
              <span>Our Co-authored Memories Bookshelf ({storyCollection.length})</span>
            </h3>

            {storyCollection.length === 0 ? (
              <div className="p-8 border border-dashed border-stone-200 bg-stone-50/50 rounded-xl text-center">
                <p className="text-xs text-stone-500 font-medium">Your bookshelf is empty. Write and save stories above to build a beautiful collection.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {storyCollection.map((st) => (
                  <div
                    key={st.id}
                    className="bg-stone-50/70 border border-stone-200/80 p-5 rounded-xl space-y-3 relative text-left"
                  >
                    <button
                      type="button"
                      onClick={() => handleDeleteSavedStory(st.id)}
                      className="absolute top-4 right-4 text-xs text-rose-600 hover:text-rose-800 font-semibold hover:underline cursor-pointer transition-all bg-transparent border-none"
                    >
                      Remove
                    </button>

                    <div className="space-y-1">
                      <span className="text-[10px] bg-white border border-stone-200 text-stone-700 font-semibold px-2 py-0.5 rounded-md">
                        Co-authored with {st.authorName}
                      </span>
                      <p className="text-[11px] text-stone-600 font-medium italic mt-1.5">Setting: "{st.scenario}"</p>
                    </div>

                    <p className="font-serif text-xs text-stone-800 leading-relaxed text-justify whitespace-pre-wrap">
                      {st.text}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};


// Component 5: Melody & Vinyl Lounge
interface MelodyVinylLoungeProps {
  selectedMatch: Profile;
  idToken: string | null;
  currentUser: string | null;
}

export const MelodyVinylLounge: React.FC<MelodyVinylLoungeProps> = ({
  selectedMatch,
  idToken,
  currentUser
}) => {
  const [userPrompt, setUserPrompt] = useState<string>("");
  const [mood, setMood] = useState<string>("Serene");
  const [instrument, setInstrument] = useState<string>("Warm Piano");
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string>("");
  const [generationError, setGenerationError] = useState<string | null>(null);
  const [activeBeat, setActiveBeat] = useState<number>(0);

  // Loaded Vinyl Record State
  const [currentVinyl, setCurrentVinyl] = useState<any>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [bpm, setBpm] = useState<number>(75);
  const [volume, setVolume] = useState<number>(0.6);
  const [savedVinyls, setSavedVinyls] = useState<any[]>([]);

  // Web Audio Refs
  const audioCtxRef = useRef<AudioContext | null>(null);
  const vinylCrackleRef = useRef<AudioBufferSourceNode | null>(null);
  const crackleGainRef = useRef<GainNode | null>(null);
  const mainGainRef = useRef<GainNode | null>(null);
  const sequencerTimerRef = useRef<any>(null);
  const sequencerStepRef = useRef<number>(0);

  // Synchronize Live Web Audio Variable parameters
  const bpmRef = useRef<number>(75);
  const volumeRef = useRef<number>(0.6);
  const instrumentRef = useRef<string>("Warm Piano");
  const currentVinylRef = useRef<any>(null);

  useEffect(() => {
    bpmRef.current = bpm;
  }, [bpm]);

  useEffect(() => {
    volumeRef.current = volume;
    if (mainGainRef.current && audioCtxRef.current) {
      mainGainRef.current.gain.setValueAtTime(volume, audioCtxRef.current.currentTime);
    }
  }, [volume]);

  useEffect(() => {
    instrumentRef.current = instrument;
  }, [instrument]);

  useEffect(() => {
    currentVinylRef.current = currentVinyl;
  }, [currentVinyl]);

  // Load Saved Singles from LocalStorage
  useEffect(() => {
    if (currentUser) {
      try {
        const saved = localStorage.getItem(`ncd_vinyls_${currentUser}`);
        if (saved) {
          setSavedVinyls(JSON.parse(saved));
        } else {
          setSavedVinyls([]);
        }
      } catch (err) {
        console.error("Failed to load saved vinyls:", err);
      }
    }
  }, [currentUser]);

  // Handle saving to collection
  const handleSaveVinyl = () => {
    if (!currentVinyl || !currentUser) return;
    try {
      const isAlreadySaved = savedVinyls.some(v => v.id === currentVinyl.id);
      if (isAlreadySaved) return;

      const updated = [currentVinyl, ...savedVinyls];
      setSavedVinyls(updated);
      localStorage.setItem(`ncd_vinyls_${currentUser}`, JSON.stringify(updated));
    } catch (err) {
      console.error("Failed to save vinyl:", err);
    }
  };

  // Handle deleting from collection
  const handleDeleteVinyl = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!currentUser) return;
    try {
      const updated = savedVinyls.filter(v => v.id !== id);
      setSavedVinyls(updated);
      localStorage.setItem(`ncd_vinyls_${currentUser}`, JSON.stringify(updated));
      
      if (currentVinyl?.id === id) {
        handleStopAudio();
        setCurrentVinyl(null);
      }
    } catch (err) {
      console.error("Failed to delete vinyl:", err);
    }
  };

  // Web Audio synthesis - play single note with rich synthesizer
  const playNote = (audioCtx: AudioContext, frequency: number, duration: number, instType: string) => {
    if (!audioCtx || audioCtx.state === "suspended") return;
    
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    const filterNode = audioCtx.createBiquadFilter();

    osc.connect(filterNode);
    filterNode.connect(gainNode);
    
    // Connect to main master gain node rather than direct destination to enforce volume controls
    if (mainGainRef.current) {
      gainNode.connect(mainGainRef.current);
    } else {
      gainNode.connect(audioCtx.destination);
    }

    // Cozy feedback delay loop (simulated Reverb)
    const delayNode = audioCtx.createDelay();
    delayNode.delayTime.value = 0.35; // 350ms echo
    const delayGain = audioCtx.createGain();
    delayGain.gain.value = 0.28; // 28% feedback decay

    filterNode.connect(delayNode);
    delayNode.connect(delayGain);
    if (mainGainRef.current) {
      delayGain.connect(mainGainRef.current);
    } else {
      delayGain.connect(audioCtx.destination);
    }
    delayGain.connect(delayNode); // feedback!

    if (instType === "Warm Piano") {
      osc.type = "triangle";
      filterNode.type = "lowpass";
      filterNode.frequency.setValueAtTime(800, now);
      filterNode.frequency.exponentialRampToValueAtTime(300, now + duration);

      gainNode.gain.setValueAtTime(0, now);
      gainNode.gain.linearRampToValueAtTime(0.3, now + 0.04); // soft strike
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + duration);
    } else if (instType === "Cosy Acoustic") {
      osc.type = "triangle";
      filterNode.type = "highpass";
      filterNode.frequency.setValueAtTime(150, now);

      gainNode.gain.setValueAtTime(0, now);
      gainNode.gain.linearRampToValueAtTime(0.25, now + 0.015); // sharp pluck
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + duration * 0.7);
    } else if (instType === "Velvet Rhodes") {
      osc.type = "sine";
      
      // Rhodes mallet overtone
      const mallet = audioCtx.createOscillator();
      const malletGain = audioCtx.createGain();
      mallet.type = "triangle";
      mallet.frequency.setValueAtTime(frequency * 3, now);
      mallet.connect(malletGain);
      
      if (mainGainRef.current) {
        malletGain.connect(mainGainRef.current);
      } else {
        malletGain.connect(audioCtx.destination);
      }

      malletGain.gain.setValueAtTime(0.06, now);
      malletGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      mallet.start(now);
      mallet.stop(now + 0.2);

      gainNode.gain.setValueAtTime(0, now);
      gainNode.gain.linearRampToValueAtTime(0.35, now + 0.05);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + duration * 1.3);
    } else { // Ambient Pad
      osc.type = "sine";
      filterNode.type = "lowpass";
      filterNode.frequency.setValueAtTime(450, now);

      gainNode.gain.setValueAtTime(0, now);
      gainNode.gain.linearRampToValueAtTime(0.18, now + 0.6); // very slow fade-in
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + duration * 1.6);
    }

    osc.frequency.setValueAtTime(frequency, now);
    osc.start(now);
    osc.stop(now + duration * 1.8);
  };

  // Preset Scales matching backend Key output
  const SCALE_KEYS: Record<string, { roots: number[]; notes: number[] }> = {
    "A Minor Pentatonic": {
      roots: [110.00, 130.81, 146.83, 164.81], // A2, C3, D3, E3
      notes: [220.00, 261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 587.33, 659.25]
    },
    "C Major Pentatonic": {
      roots: [130.81, 146.83, 164.81, 196.00], // C3, D3, E3, G3
      notes: [261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 587.33, 659.25, 783.99]
    },
    "G Major Pentatonic": {
      roots: [98.00, 110.00, 123.47, 146.83], // G2, A2, B2, D3
      notes: [196.00, 220.00, 246.94, 293.66, 329.63, 392.00, 440.00, 493.88, 587.33]
    },
    "E Minor Pentatonic": {
      roots: [82.41, 98.00, 110.00, 123.47], // E2, G2, A2, B2
      notes: [164.81, 196.00, 220.00, 246.94, 293.66, 329.63, 392.00, 440.00, 493.88]
    },
    "D Minor Pentatonic": {
      roots: [146.83, 174.61, 196.00, 220.00], // D3, F3, G3, A3
      notes: [293.66, 349.23, 392.00, 440.00, 523.25, 587.33, 698.46, 783.99, 880.00]
    }
  };

  // Start the procedurally generated ambient music sequencer loop
  const handleStartAudio = async (vinylToPlay: any) => {
    if (!vinylToPlay) return;

    try {
      // 1. Create or Resume AudioContext
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }

      const audioCtx = audioCtxRef.current;
      if (audioCtx.state === "suspended") {
        await audioCtx.resume();
      }

      // 2. Stop existing sequencer/loops if running
      handleStopAudio();

      // 3. Set up master controls
      mainGainRef.current = audioCtx.createGain();
      mainGainRef.current.gain.setValueAtTime(volumeRef.current, audioCtx.currentTime);
      mainGainRef.current.connect(audioCtx.destination);

      // 4. Synthesize Physical Vinyl Hiss & Crackle procedurally
      const sampleRate = audioCtx.sampleRate;
      const bufferSize = sampleRate * 2; // 2 seconds of loop
      const buffer = audioCtx.createBuffer(1, bufferSize, sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        // base quiet cozy white-noise hiss
        const hiss = (Math.random() * 2 - 1) * 0.004;
        // retro dynamic pop dust crackles
        let pop = 0;
        if (Math.random() < 0.00015) {
          pop = (Math.random() * 2 - 1) * 0.15;
        }
        data[i] = hiss + pop;
      }

      const crackleNode = audioCtx.createBufferSource();
      crackleNode.buffer = buffer;
      crackleNode.loop = true;

      crackleGainRef.current = audioCtx.createGain();
      crackleGainRef.current.gain.setValueAtTime(0.18, audioCtx.currentTime); // pleasant volume

      crackleNode.connect(crackleGainRef.current);
      crackleGainRef.current.connect(mainGainRef.current);
      crackleNode.start();
      vinylCrackleRef.current = crackleNode;

      // 5. Start scheduling the sequencer notes
      setIsPlaying(true);
      sequencerStepRef.current = 0;

      const scheduleNextStep = () => {
        const activeVinyl = currentVinylRef.current || vinylToPlay;
        const scaleKey = activeVinyl?.melodyKey || "A Minor Pentatonic";
        const map = SCALE_KEYS[scaleKey] || SCALE_KEYS["A Minor Pentatonic"];
        const currentBpm = bpmRef.current;
        const currentInstrument = instrumentRef.current;
        const secondsPerBeat = 60 / currentBpm;

        const currentStep = sequencerStepRef.current;

        // Visual equalizer jumps
        setActiveBeat((prev) => (prev + 1) % 6);

        // Root bass note on beat 0 and beat 8 of 16-step cycle
        if (currentStep % 8 === 0) {
          const rootIdx = Math.floor(currentStep / 8) % map.roots.length;
          playNote(audioCtx, map.roots[rootIdx], secondsPerBeat * 3, currentInstrument);
        }

        // Ambient melody note (75% probability on beat steps, 25% on other odd steps)
        const isOdd = currentStep % 2 !== 0;
        const playProb = isOdd ? 0.25 : 0.75;
        if (Math.random() < playProb) {
          const noteIdx = Math.floor(Math.random() * map.notes.length);
          playNote(audioCtx, map.notes[noteIdx], secondsPerBeat * 1.1, currentInstrument);
        }

        // Increment step
        sequencerStepRef.current = (currentStep + 1) % 16;

        // Schedule next step recursively based on dynamic BPM
        sequencerTimerRef.current = setTimeout(scheduleNextStep, secondsPerBeat * 500); // 8th note speed (secondsPerBeat * 500ms)
      };

      scheduleNextStep();
    } catch (err) {
      console.error("Failed to start Web Audio synthesis:", err);
    }
  };

  const handleStopAudio = () => {
    setIsPlaying(false);
    if (sequencerTimerRef.current) {
      clearTimeout(sequencerTimerRef.current);
      sequencerTimerRef.current = null;
    }
    if (vinylCrackleRef.current) {
      try {
        vinylCrackleRef.current.stop();
      } catch (e) {}
      vinylCrackleRef.current = null;
    }
    crackleGainRef.current = null;
    mainGainRef.current = null;
  };

  // Toggle Play / Pause
  const handleTogglePlay = async () => {
    if (isPlaying) {
      handleStopAudio();
    } else {
      if (currentVinyl) {
        await handleStartAudio(currentVinyl);
      }
    }
  };

  // Stop audio on unmount
  useEffect(() => {
    return () => {
      handleStopAudio();
    };
  }, []);

  // Co-create Action
  const handleCoCreateVinyl = async () => {
    if (!idToken) return;
    try {
      setIsGenerating(true);
      setGenerationError(null);
      handleStopAudio();

      const messages = [
        "Sweeping the mahogany record shelves...",
        "Dusting the antique copper needle...",
        `${selectedMatch.name} is humming a soft chord progression...`,
        "Co-writing the nostalgic acoustic verses...",
        "Formulating the perfect pentatonic scale..."
      ];

      let msgIndex = 0;
      setStatusMessage(messages[0]);
      const statusInterval = setInterval(() => {
        msgIndex = (msgIndex + 1) % messages.length;
        setStatusMessage(messages[msgIndex]);
      }, 2000);

      const { ok, data } = await safeJsonFetch("/api/generate-melody", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${idToken}`
        },
        body: JSON.stringify({
          companionId: selectedMatch.id,
          userPrompt: userPrompt,
          mood: mood,
          instrument: instrument,
          userName: currentUser || "Companion",
          userAge: 60
        })
      });

      clearInterval(statusInterval);

      if (ok && data && data.title) {
        const newVinyl = {
          id: `vinyl_${Date.now()}`,
          companionId: selectedMatch.id,
          companionName: selectedMatch.name,
          companionEmoji: selectedMatch.avatarEmoji,
          title: data.title,
          lyrics: data.lyrics,
          linerNotes: data.linerNotes,
          recommendedBpm: data.recommendedBpm || 75,
          melodyKey: data.melodyKey || "A Minor Pentatonic",
          coverGradient: data.coverGradient || ["#0f172a", "#334155"],
          instrument: instrument,
          timestamp: new Date().toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" })
        };

        setCurrentVinyl(newVinyl);
        setBpm(newVinyl.recommendedBpm);
        setUserPrompt(""); // Clear input

        // Automatically start playing the newly generated single!
        setTimeout(() => {
          handleStartAudio(newVinyl);
        }, 300);
      } else {
        throw new Error("Invalid response schema from generator");
      }
    } catch (err: any) {
      console.error("Vinyl co-creation failed:", err);
      setGenerationError(err.message || "Something went wrong while generating the vinyl single.");
    } finally {
      setIsGenerating(false);
    }
  };

  // Load a Saved Single on the Turntable
  const handleLoadSavedVinyl = async (vinyl: any) => {
    handleStopAudio();
    setCurrentVinyl(vinyl);
    setBpm(vinyl.recommendedBpm);
    setInstrument(vinyl.instrument || "Warm Piano");
    
    // Automatically spin & play!
    setTimeout(() => {
      handleStartAudio(vinyl);
    }, 300);
  };

  // Preset Inspirations list
  const INSPIRATION_PRESETS = [
    "First slow coffee in the harbor café",
    "Sailing into the amber sunset together",
    "A quiet rainy afternoon reading poetry",
    "Walking through the whispering coastal forest",
    "Sharing stories under a canopy of stars"
  ];

  return (
    <div className="space-y-8 animate-fade-in text-left">
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
        
        {/* Left Column: Physical Turntable Player */}
        <div className="xl:col-span-5 flex flex-col items-center">
          <div className="w-full bg-[#1C1917] border border-stone-800 rounded-2xl p-6 shadow-lg relative overflow-hidden flex flex-col items-center">
            
            {/* Turntable Rim Highlight */}
            <div className="absolute top-2 left-2 right-2 h-0.5 bg-amber-500/15 rounded-full" />
            
            {/* 1. Vintage Turntable Deck */}
            <div className="w-64 h-64 sm:w-72 sm:h-72 rounded-full bg-[#141210] border-8 border-[#2E2A27] shadow-inner relative flex items-center justify-center">
              
              {/* Brushed metal circles inside turntable */}
              <div className="absolute inset-4 rounded-full border border-stone-800/40" />
              <div className="absolute inset-10 rounded-full border border-stone-800/40" />
              <div className="absolute inset-16 rounded-full border border-stone-800/40" />

              {/* SPINNING VINYL RECORD */}
              <div 
                className={`w-52 h-52 sm:w-60 sm:h-60 rounded-full bg-stone-900 shadow-2xl relative flex items-center justify-center border-4 border-stone-950 select-none ${
                  isPlaying ? "animate-[spin_4s_linear_infinite]" : "transition-transform duration-700"
                }`}
              >
                {/* Vinyl Grooves (radial lines simulated with gradients) */}
                <div className="absolute inset-2 rounded-full border border-stone-800/30" />
                <div className="absolute inset-6 rounded-full border border-stone-800/30" />
                <div className="absolute inset-10 rounded-full border border-stone-800/30" />
                <div className="absolute inset-14 rounded-full border border-stone-800/30" />
                <div className="absolute inset-20 rounded-full border border-stone-800/30" />

                {/* Central Record Label colored with Gradient */}
                <div 
                  className="w-16 h-16 sm:w-20 sm:h-20 rounded-full flex items-center justify-center text-3xl shadow-md border border-stone-950 relative overflow-hidden transition-all duration-500"
                  style={{
                    background: currentVinyl 
                      ? `linear-gradient(135deg, ${currentVinyl.coverGradient[0]}, ${currentVinyl.coverGradient[1]})`
                      : "linear-gradient(135deg, #444, #222)"
                  }}
                >
                  {/* Dynamic center sticker content */}
                  <span className="drop-shadow-sm select-none z-10 flex items-center justify-center">
                    {currentVinyl ? currentVinyl.companionEmoji : <Disc className="w-7 h-7 text-stone-300" />}
                  </span>
                  
                  {/* Outer circle of the label sticker */}
                  <div className="absolute inset-1 rounded-full border border-white/20" />
                </div>

                {/* Record Center Pin spindle hole */}
                <div className="absolute w-2 h-2 rounded-full bg-[#1C1917] border border-stone-700 z-20" />
              </div>

              {/* TONEARM / NEEDLE (Swivels onto record when playing) */}
              <div 
                className="absolute top-4 right-4 w-28 h-32 origin-top-right transition-transform duration-700 ease-out z-30 select-none pointer-events-none"
                style={{
                  transform: isPlaying ? "rotate(24deg)" : "rotate(0deg)"
                }}
              >
                {/* Arm metallic body line */}
                <svg className="w-full h-full" viewBox="0 0 100 120" fill="none">
                  <path d="M90,10 L70,30 L55,70 L40,110" stroke="#78716c" strokeWidth="4" strokeLinecap="round" />
                  {/* Pivot joint */}
                  <circle cx="90" cy="10" r="12" fill="#444" stroke="#666" strokeWidth="2" />
                  <circle cx="90" cy="10" r="4" fill="#a8a29e" />
                  {/* Cartridge headshell weight */}
                  <rect x="30" y="102" width="20" height="12" rx="2" transform="rotate(-15 30 102)" fill="#1c1917" stroke="#444" />
                  <circle cx="40" cy="108" r="2" fill="#ef4444" />
                </svg>
              </div>
            </div>

            {/* Equalizer Visualizer Bars */}
            <div className="flex items-end gap-1.5 h-8 mt-5 select-none">
              {Array.from({ length: 8 }).map((_, i) => {
                const heightClass = isPlaying 
                  ? [
                      "h-3 animate-[pulse_1.2s_infinite]", 
                      "h-7 animate-[pulse_0.8s_infinite_0.1s]", 
                      "h-5 animate-[pulse_1.5s_infinite_0.2s]", 
                      "h-8 animate-[pulse_0.6s_infinite_0.3s]", 
                      "h-4 animate-[pulse_1s_infinite_0.15s]", 
                      "h-6 animate-[pulse_0.9s_infinite_0.25s]",
                      "h-3 animate-[pulse_1.3s_infinite_0.05s]",
                      "h-5 animate-[pulse_0.7s_infinite_0.4s]"
                    ][i % 8]
                  : "h-1";
                return (
                  <div 
                    key={i} 
                    className={`w-1.5 bg-gradient-to-t from-rose-500 to-amber-400 rounded-full transition-all duration-300 ${heightClass}`} 
                  />
                );
              })}
            </div>

            {/* Status Information Display */}
            <div className="w-full text-center mt-4">
              <p className="text-[10px] font-mono font-semibold text-amber-400 tracking-widest uppercase inline-flex items-center gap-1.5">
                <span className={`w-1.5 h-1.5 rounded-full ${isPlaying ? "bg-emerald-400" : "bg-stone-500"}`} />
                <span>{isPlaying ? "Playing Single" : "System Standby"}</span>
              </p>
              <h4 className="font-serif font-semibold text-stone-100 text-base truncate mt-1 max-w-[240px] mx-auto">
                {currentVinyl ? currentVinyl.title : "No Record Loaded"}
              </h4>
              <p className="text-[11px] text-stone-400 font-medium mt-0.5">
                {currentVinyl ? `Artist: ${currentVinyl.companionName} & You` : "Generate a custom single to spin"}
              </p>
            </div>

            {/* Playback Controls and Volume sliders */}
            <div className="w-full grid grid-cols-1 gap-4 mt-5 border-t border-stone-800 pt-4">
              <div className="flex items-center justify-center gap-3">
                <button
                  onClick={handleTogglePlay}
                  disabled={!currentVinyl}
                  className="p-3 bg-amber-500 hover:bg-amber-400 disabled:opacity-30 disabled:hover:bg-amber-500 text-stone-950 rounded-full transition-all shadow-md flex items-center justify-center cursor-pointer outline-none shrink-0"
                >
                  {isPlaying ? <Pause className="w-5 h-5 fill-stone-950" /> : <Play className="w-5 h-5 fill-stone-950 ml-0.5" />}
                </button>

                <div className="bg-stone-900 border border-stone-800 rounded-xl px-2.5 py-1.5 flex items-center gap-2">
                  <Volume2 className="w-3.5 h-3.5 text-stone-400" />
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={volume}
                    onChange={(e) => setVolume(Number(e.target.value))}
                    className="w-16 accent-amber-500 h-1 bg-stone-700 rounded-lg cursor-pointer"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="bg-[#141210] border border-stone-800 rounded-xl p-2.5 space-y-1.5">
                  <span className="text-[9px] font-bold text-stone-400 uppercase tracking-wider block">Tempo (BPM)</span>
                  <div className="flex items-center gap-2">
                    <input
                      type="range"
                      min="60"
                      max="120"
                      value={bpm}
                      onChange={(e) => setBpm(Number(e.target.value))}
                      className="flex-1 accent-amber-500 h-1 bg-stone-700 rounded-lg cursor-pointer"
                    />
                    <span className="font-mono tabular-nums text-[10px] font-semibold text-amber-400 min-w-[24px] text-right">{bpm}</span>
                  </div>
                </div>

                <div className="bg-[#141210] border border-stone-800 rounded-xl p-2.5 space-y-1">
                  <span className="text-[9px] font-bold text-stone-400 uppercase tracking-wider block">Instrument</span>
                  <select
                    value={instrument}
                    onChange={(e) => setInstrument(e.target.value)}
                    className="w-full bg-stone-900 text-stone-200 border border-stone-800 rounded-lg py-1 px-1.5 text-[10px] focus:outline-none font-medium"
                  >
                    <option value="Warm Piano">Warm Piano</option>
                    <option value="Cosy Acoustic">Cozy Acoustic</option>
                    <option value="Velvet Rhodes">Velvet Rhodes</option>
                    <option value="Ambient Pad">Ambient Pad</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Quick instructions */}
          <div className="mt-4 text-center">
            <span className="inline-flex items-center gap-1.5 text-[11px] text-stone-600 font-medium bg-white border border-stone-200/90 px-3 py-1 rounded-full">
              <Volume2 className="w-3.5 h-3.5 text-stone-500" />
              <span>Synthesized live using Web Audio API &amp; Vinyl Hiss</span>
            </span>
          </div>
        </div>

        {/* Right Column: Workstation & Co-Creation Panel */}
        <div className="xl:col-span-7 space-y-6">
          <div className="bg-white border border-stone-200/90 rounded-2xl p-6 shadow-xs space-y-5">
            <h3 className="font-serif font-semibold text-lg text-stone-900 pb-2.5 border-b border-stone-100">Co-Composer Workstation</h3>
            
            <div className="space-y-4">
              {/* Vibe Selection */}
              <div className="space-y-2">
                <label className="block text-[11px] font-semibold text-stone-500 uppercase tracking-wider">Select Musical Mood</label>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
                  {["Serene", "Warm", "Mellow", "Nostalgic", "Playful"].map((m) => {
                    const isSel = mood === m;
                    return (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setMood(m)}
                        className={`py-2 px-2.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer outline-none ${
                          isSel
                            ? "bg-stone-900 text-white border-stone-900 shadow-xs"
                            : "bg-stone-50/70 border-stone-200 text-stone-700 hover:bg-stone-100 hover:text-stone-900"
                        }`}
                      >
                        {m}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Theme Input */}
              <div className="space-y-2">
                <label className="block text-[11px] font-semibold text-stone-500 uppercase tracking-wider">Single Theme / Inspiration</label>
                <div className="relative">
                  <input
                    type="text"
                    value={userPrompt}
                    onChange={(e) => setUserPrompt(e.target.value)}
                    placeholder={`Compose a memory theme... e.g. "Sunset walk in Sausalito"`}
                    className="w-full bg-stone-50/70 border border-stone-200 rounded-xl pl-3.5 pr-10 py-2.5 text-sm text-stone-900 outline-none focus:ring-2 focus:ring-stone-900/10 focus:border-stone-400 focus:bg-white transition-all font-normal placeholder:text-stone-400"
                  />
                  <Sparkles className="w-4 h-4 text-amber-600 absolute right-3.5 top-3 pointer-events-none" />
                </div>
              </div>

              {/* Inspiration Presets */}
              <div className="space-y-1.5">
                <span className="block text-[11px] font-semibold text-stone-500 uppercase tracking-wider">Inspiration Seeds (Tap to insert)</span>
                <div className="flex flex-wrap gap-1.5">
                  {INSPIRATION_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setUserPrompt(preset)}
                      className="text-left text-[11px] bg-stone-50/80 hover:bg-stone-100 border border-stone-200/80 px-2.5 py-1.5 rounded-lg text-stone-700 outline-none transition-all cursor-pointer font-medium"
                    >
                      &ldquo;{preset}&rdquo;
                    </button>
                  ))}
                </div>
              </div>

              {/* Error block */}
              {generationError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium">
                  {generationError}
                </div>
              )}

              {/* Generation Button */}
              <button
                type="button"
                onClick={handleCoCreateVinyl}
                disabled={isGenerating}
                className="w-full py-3 bg-stone-900 hover:bg-stone-800 disabled:opacity-60 text-white rounded-xl shadow-xs font-semibold text-xs tracking-wider uppercase transition-all cursor-pointer flex items-center justify-center gap-2 outline-none"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{statusMessage}</span>
                  </>
                ) : (
                  <>
                    <Music className="w-4 h-4 text-amber-300" />
                    <span>Co-Create Ambient Single with {selectedMatch.name}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Co-created Single Details Card */}
          {currentVinyl && (
            <div className="bg-white border border-stone-200/90 rounded-2xl p-6 shadow-xs space-y-4 animate-scale-up">
              <div className="flex items-start justify-between gap-3 border-b border-stone-100 pb-3">
                <div className="space-y-1">
                  <span className="text-[10px] bg-stone-100 text-stone-700 border border-stone-200 font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md inline-block">
                    Co-Authored Record Single
                  </span>
                  <h4 className="font-serif font-semibold text-lg text-stone-900">{currentVinyl.title}</h4>
                  <p className="text-xs text-stone-600 font-medium">
                    Composers: {currentVinyl.companionName} &amp; You · Key: {currentVinyl.melodyKey}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleSaveVinyl}
                  disabled={savedVinyls.some(v => v.id === currentVinyl.id)}
                  className="px-3.5 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-600 disabled:bg-emerald-50 disabled:text-emerald-800 disabled:border-emerald-200 border border-transparent disabled:opacity-100 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 outline-none shrink-0"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{savedVinyls.some(v => v.id === currentVinyl.id) ? "Saved to Library" : "Save Single"}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-1">
                {/* Poetry Lyrics */}
                <div className="bg-[#F8F7F4] border border-stone-200/80 rounded-xl p-4 space-y-2">
                  <h5 className="text-[10px] font-semibold text-stone-500 uppercase tracking-wider block border-b border-stone-200/70 pb-1.5">Verse / Lyrics</h5>
                  <p className="font-serif text-xs text-stone-800 leading-relaxed italic whitespace-pre-line text-center py-2">
                    &ldquo;{currentVinyl.lyrics}&rdquo;
                  </p>
                </div>

                {/* Liner Notes */}
                <div className="space-y-2">
                  <h5 className="text-[10px] font-semibold text-stone-500 uppercase tracking-wider block pb-1 border-b border-stone-100">Liner Notes (Co-Artist Insight)</h5>
                  <p className="text-xs text-stone-700 leading-relaxed font-normal">
                    {currentVinyl.linerNotes}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* HORIZONTAL GALLERY: Saved Singles Library */}
      <div className="bg-white border border-stone-200/90 rounded-2xl p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2 pb-2.5 border-b border-stone-100">
          <Disc className="w-5 h-5 text-stone-700" />
          <h3 className="font-serif font-semibold text-base text-stone-900">Your Saved Singles Library (<span className="tabular-nums">{savedVinyls.length}</span>)</h3>
        </div>

        {savedVinyls.length === 0 ? (
          <div className="p-8 text-center text-stone-500 bg-stone-50/60 border border-dashed border-stone-200 rounded-xl flex flex-col items-center justify-center gap-1.5">
            <Music className="w-7 h-7 text-stone-300" />
            <p className="text-xs font-medium">Your shelf is quiet. Co-create a single above to save your first memory disc.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3.5">
            {savedVinyls.map((v) => {
              const isCurrent = currentVinyl?.id === v.id;
              return (
                <div
                  key={v.id}
                  onClick={() => handleLoadSavedVinyl(v)}
                  className={`p-3.5 rounded-xl border transition-all cursor-pointer text-left relative overflow-hidden group flex items-center gap-3.5 ${
                    isCurrent
                      ? "bg-white border-stone-900 ring-1 ring-stone-900/10 shadow-xs"
                      : "bg-stone-50/60 hover:bg-stone-100/70 border-stone-200/80"
                  }`}
                >
                  {/* Miniature album jacket */}
                  <div 
                    className="w-12 h-12 rounded-xl shrink-0 flex items-center justify-center text-xl shadow-xs border border-stone-900/10 relative transition-transform duration-300 group-hover:scale-105"
                    style={{
                      background: `linear-gradient(135deg, ${v.coverGradient[0]}, ${v.coverGradient[1]})`
                    }}
                  >
                    <span className="drop-shadow-sm select-none z-10">{v.companionEmoji}</span>
                    <div className="absolute inset-0.5 rounded-lg border border-white/15" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h4 className="font-serif font-semibold text-stone-900 text-xs truncate leading-tight">
                      {v.title}
                    </h4>
                    <p className="text-[11px] text-stone-600 font-normal truncate mt-0.5">
                      with {v.companionName}
                    </p>
                    <div className="flex items-center gap-1.5 mt-1">
                      <span className="text-[9px] font-mono text-stone-700 bg-stone-100 border border-stone-200/70 px-1.5 py-0.5 rounded font-medium">{v.melodyKey.split(" ")[0]} key</span>
                      <span className="text-[9px] text-stone-500 font-medium tabular-nums">{v.timestamp}</span>
                    </div>
                  </div>

                  {/* Remove disc button */}
                  <button
                    onClick={(e) => handleDeleteVinyl(v.id, e)}
                    className="opacity-0 group-hover:opacity-100 absolute top-2 right-2 text-stone-400 hover:text-rose-600 transition-all p-1 bg-white border border-stone-200 rounded-lg shadow-2xs cursor-pointer outline-none shrink-0"
                    title="Remove single from library"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

