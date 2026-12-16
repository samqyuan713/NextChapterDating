/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import {
  Compass,
  Navigation,
  SlidersHorizontal,
  MapPin,
  Heart,
  Sparkles,
  MessageSquare,
  BookOpen,
  Radio,
  Loader2,
  Undo2,
  LocateFixed,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  User,
  Ruler,
  Scale,
  Search,
  Check,
  RotateCcw,
  CheckCircle,
  Briefcase,
  GraduationCap,
  ShieldCheck,
  Crown,
  Unlock,
  Volume2
} from "lucide-react";
import { Profile, CompatibilityAnalysis, MembershipTier } from "../types";
import { WeekendConciergeCard } from "./WeekendConciergeCard";
import { VoiceGreetingPlayer } from "./VoiceGreetingPlayer";
import { getCuratedIntroduction } from "../data/mockProfiles";
import { getCompanionPromptReflection } from "../lib/safetyGuard";

export const AGE_OPTIONS = Array.from({ length: 51 }, (_, i) => 35 + i); // 35 to 85 yrs
export const HEIGHT_OPTIONS = Array.from({ length: 27 }, (_, i) => 54 + i); // 54 to 80 inches (4'6" to 6'8")

export const formatHeight = (inches: number) => {
  const feet = Math.floor(inches / 12);
  const remainderInches = inches % 12;
  const cm = Math.round(inches * 2.54);
  return `${feet}'${remainderInches}" (${cm} cm)`;
};

export const formatDistance = (miles?: number, km?: number) => {
  const distanceKm = km !== undefined ? km : (miles !== undefined && miles !== null ? miles * 1.60934 : undefined);
  if (distanceKm === undefined || distanceKm === null) return "";
  if (distanceKm < 1) return "< 1 km";
  return `${distanceKm.toFixed(1)} km`;
};

export const INTERESTS_PRESETS = [
  "Classical Music", "Museum Strolls", "Cozy Bookstores", "Organic Gardening",
  "Baking Sourdough", "Acoustic Folk", "Landscape Painting", "Historic Walking Tours",
  "Opera & Theatre", "Botanical Sanctuaries", "Tea Tasting", "Art History",
  "Foreign Film", "Nature Photography", "Bird Watching", "Chamber Orchestra",
  "French Pastries", "Symphony Hall", "Antiques & Markets", "Wine & Jazz",
  "Quiet Morning Walks", "Poetry Reading", "Scenic Cycling", "Philosophy Cafes",
  "Pottery Crafting", "Sailing & Harbors", "Ballroom Dancing", "Pickleball & Tennis", "Astronomy & Night Sky"
];

export const COMPASS_DIRECTIONS = [
  { id: "all", label: "Center (All)", desc: "All Compass Directions", color: "border-stone-300 bg-stone-50 text-stone-900" },
  { id: "intellectual", label: "North", desc: "Intellectual Depth (Art, Classical, Philosophy)", color: "border-sky-200 bg-sky-50/70 text-sky-950" },
  { id: "sports", label: "East", desc: "Sports & Outings (Trails, Cycling, Dancing)", color: "border-emerald-200 bg-emerald-50/70 text-emerald-950" },
  { id: "cozy", label: "South", desc: "Cozy Quietude (Tea, Books, Gardening, Baking)", color: "border-amber-200 bg-amber-50/70 text-amber-950" },
  { id: "romance", label: "West", desc: "Romance & Travel (Sunsets, Dinners, Travel)", color: "border-rose-200 bg-rose-50/70 text-rose-950" },
] as const;

export interface UnifiedCompassExplorerProps {
  matches: Profile[];
  deckCompanions: Profile[];
  loadingMatches: boolean;
  swipeIndex: number;
  setSwipeIndex: (idx: number | ((prev: number) => number)) => void;
  swipeDirection: "left" | "right" | "super" | null;
  handleSwipeAction: (dir: "left" | "right" | "super") => void;
  handleSwipeRewind: () => void;
  userLocation: { latitude: number; longitude: number; city?: string; source?: string } | null;
  onDetectLocation: () => void;
  isLocating: boolean;
  locationStatus: string | null;
  nearbyRadiusMiles: number;
  setNearbyRadiusMiles: (miles: number) => void;
  onlyShowNearby: boolean;
  setOnlyShowNearby: (show: boolean) => void;
  sortByDistance: boolean;
  setSortByDistance: (sort: boolean) => void;
  onSelectPresetCity: (city: string) => void;
  locationPresetData: {
    regionLabel: string;
    regionShortBadge: string;
    regionalPresets: Array<{ name: string; label: string; flag?: string; latitude: number; longitude: number }>;
    otherPresets: Array<{ name: string; label: string; flag?: string; latitude: number; longitude: number }>;
  };
  compassFocus: "all" | "intellectual" | "sports" | "cozy" | "romance";
  setCompassFocus: (focus: "all" | "intellectual" | "sports" | "cozy" | "romance") => void;
  searchGender: string;
  setSearchGender: (g: string) => void;
  searchEducationLevel?: string;
  setSearchEducationLevel?: (level: string) => void;
  searchAgeMin: number;
  setSearchAgeMin: (min: number) => void;
  searchAgeMax: number;
  setSearchAgeMax: (max: number) => void;
  searchHeightMin: number;
  setSearchHeightMin: (min: number) => void;
  searchHeightMax: number;
  setSearchHeightMax: (max: number) => void;
  searchWeightMin: number;
  setSearchWeightMin: (min: number) => void;
  searchWeightMax: number;
  setSearchWeightMax: (max: number) => void;
  searchSelectedHobbies: string[];
  setSearchSelectedHobbies: React.Dispatch<React.SetStateAction<string[]>>;
  searchKeyword: string;
  setSearchKeyword: (kw: string) => void;
  userProfile: any;
  compatibilityReports: Record<string, CompatibilityAnalysis>;
  quizAnswers: Record<string, Record<string, string>>;
  handleSelectQuizOption: (matchId: string, qId: string, val: string) => void;
  handleSubmitQuiz: (matchId: string) => void;
  isAnalyzingCompatibility: boolean;
  compatibilityError: string;
  isBioExpanded: boolean;
  setIsBioExpanded: React.Dispatch<React.SetStateAction<boolean>>;
  isQuizExpanded: boolean;
  setIsQuizExpanded: React.Dispatch<React.SetStateAction<boolean>>;
  setSelectedMatch: (match: Profile | null) => void;
  setActiveTab: (tab: any) => void;
  onAlignWithMyProfile: () => void;
  onResetAllFilters: () => void;
  viewMode?: "grid" | "deck";
  setViewMode?: (mode: "grid" | "deck") => void;
  hasActiveCompassFilters: boolean;
  COMPATIBILITY_QUIZ_QUESTIONS: any[];
  membershipTier?: MembershipTier;
  onOpenVault?: () => void;
  onOpenSubscriptionModal?: () => void;
  admirerCount?: number;
  setChatInputValue?: (val: string) => void;
}

export const UnifiedCompassExplorer: React.FC<UnifiedCompassExplorerProps> = ({
  matches,
  deckCompanions,
  loadingMatches,
  swipeIndex,
  setSwipeIndex,
  swipeDirection,
  handleSwipeAction,
  handleSwipeRewind,
  userLocation,
  onDetectLocation,
  isLocating,
  locationStatus,
  nearbyRadiusMiles,
  setNearbyRadiusMiles,
  onlyShowNearby,
  setOnlyShowNearby,
  sortByDistance,
  setSortByDistance,
  onSelectPresetCity,
  locationPresetData,
  compassFocus,
  setCompassFocus,
  searchGender,
  setSearchGender,
  searchEducationLevel = "All",
  setSearchEducationLevel,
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
  searchKeyword,
  setSearchKeyword,
  userProfile,
  compatibilityReports,
  quizAnswers,
  handleSelectQuizOption,
  handleSubmitQuiz,
  isAnalyzingCompatibility,
  compatibilityError,
  isBioExpanded,
  setIsBioExpanded,
  isQuizExpanded,
  setIsQuizExpanded,
  setSelectedMatch,
  setActiveTab,
  onAlignWithMyProfile,
  onResetAllFilters,
  viewMode,
  setViewMode,
  hasActiveCompassFilters,
  COMPATIBILITY_QUIZ_QUESTIONS,
  membershipTier = "free",
  onOpenVault,
  onOpenSubscriptionModal,
  admirerCount = 3,
  setChatInputValue
}) => {
  const [isFiltersExpanded, setIsFiltersExpanded] = useState(true);
  const [showConciergeCard, setShowConciergeCard] = useState<boolean>(true);
  const [imageLoadErrors, setImageLoadErrors] = useState<Record<string, number>>({});

  // Active filter count for badge
  const activeFiltersCount =
    (searchGender !== "All" ? 1 : 0) +
    (searchEducationLevel !== "All" ? 1 : 0) +
    (searchKeyword.trim() ? 1 : 0) +
    (searchAgeMin > 35 || searchAgeMax < 85 ? 1 : 0) +
    (searchHeightMin > 54 || searchHeightMax < 78 ? 1 : 0) +
    (searchWeightMin > 100 || searchWeightMax < 240 ? 1 : 0) +
    (searchSelectedHobbies.length > 0 ? 1 : 0) +
    (compassFocus !== "all" ? 1 : 0) +
    (onlyShowNearby ? 1 : 0);

  const toggleHobby = (hobby: string) => {
    setSearchSelectedHobbies((prev) =>
      prev.includes(hobby) ? prev.filter((h) => h !== hobby) : [...prev, hobby]
    );
  };

  // Keyboard arrow navigation for Card Deck (Left / Right arrows to flip through profiles)
  useEffect(() => {
    if (deckCompanions.length === 0) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (["INPUT", "TEXTAREA", "SELECT"].includes((e.target as HTMLElement)?.tagName)) {
        return;
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        setSwipeIndex((prev) => Math.max(0, prev - 1));
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        setSwipeIndex((prev) => Math.min(deckCompanions.length - 1, prev + 1));
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [deckCompanions.length, setSwipeIndex]);

  return (
    <div id="unified-compass-pane" className="animate-fade-in space-y-5 w-full max-w-full min-w-0">
      {/* 1. UNIFIED HERO HEADER */}
      <div className="bg-white border border-stone-200/90 rounded-2xl p-4 sm:p-5 md:p-6 shadow-2xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-50 border border-emerald-200/70 flex items-center justify-center text-emerald-700 shrink-0">
              <Compass className="w-4 h-4" />
            </div>
            <h2 className="text-xl md:text-2xl font-serif font-semibold text-stone-900">
              Companion Discovery & Compass
            </h2>
          </div>
          <p className="text-xs text-stone-600">
            Align with mature companions by location proximity, lifestyle direction, and shared values.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 flex-wrap justify-start sm:justify-end">
          <button
            type="button"
            onClick={onAlignWithMyProfile}
            className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200 rounded-xl text-xs font-semibold transition-colors cursor-pointer inline-flex items-center gap-1.5"
            title="Auto-filter by your personal hobbies, age, and nearby location"
          >
            <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
            <span>Align with My Profile</span>
          </button>

          {hasActiveCompassFilters && (
            <button
              type="button"
              onClick={onResetAllFilters}
              className="px-2.5 py-1.5 bg-white hover:bg-stone-50 text-stone-700 border border-stone-200 rounded-xl text-xs font-semibold transition-colors cursor-pointer inline-flex items-center gap-1"
              title="Reset all filters to default"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setIsFiltersExpanded(!isFiltersExpanded)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer inline-flex items-center gap-1.5 border ${
              isFiltersExpanded
                ? "bg-stone-900 border-stone-900 text-white"
                : "bg-white border-stone-200 text-stone-800 hover:bg-stone-50"
            }`}
          >
            <SlidersHorizontal className={`w-3.5 h-3.5 ${isFiltersExpanded ? "text-stone-200" : "text-stone-600"}`} />
            <span>Filters & Dial</span>
            {activeFiltersCount > 0 && (
              <span className={`px-1.5 py-0.2 rounded-md text-[10px] font-semibold tabular-nums ${
                isFiltersExpanded ? "bg-white/20 text-white" : "bg-stone-900 text-white"
              }`}>
                {activeFiltersCount}
              </span>
            )}
            {isFiltersExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-stone-100 border border-stone-200/80 text-xs font-semibold text-stone-700 shrink-0 tabular-nums">
            <span>{deckCompanions.length} Profiles</span>
          </div>
        </div>
      </div>

      {/* 2. COLLAPSIBLE COMPASS DIAL & RADAR CONTROLS */}
      {isFiltersExpanded && (
        <div className="bg-white border border-stone-200/90 rounded-2xl p-4 sm:p-5 shadow-2xs space-y-4 animate-fade-in">
          {/* Compass Alignment Dial Buttons */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-semibold text-stone-700 uppercase tracking-wider flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5 text-emerald-700" />
                <span>Life Alignment Compass Dial</span>
              </span>
              <span className="text-[11px] text-stone-500">Click a direction to filter matching companions</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {COMPASS_DIRECTIONS.map((dir) => {
                const isSelected = compassFocus === dir.id;
                return (
                  <button
                    key={dir.id}
                    type="button"
                    onClick={() => {
                      setCompassFocus(dir.id as any);
                      setSwipeIndex(0);
                    }}
                    className={`p-3 rounded-xl border text-left transition-colors cursor-pointer flex flex-col justify-between gap-1 ${
                      isSelected
                        ? "bg-stone-900 border-stone-900 text-white shadow-2xs"
                        : "bg-stone-50/70 border-stone-200/80 hover:bg-stone-100/80 text-stone-800"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-semibold">{dir.label}</span>
                      {isSelected && (
                        <span className="text-[10px] bg-emerald-600 text-white px-1.5 py-0.2 rounded font-semibold">
                          Active
                        </span>
                      )}
                    </div>
                    <span className={`text-[11px] line-clamp-1 ${isSelected ? "text-stone-300" : "text-stone-500"}`}>
                      {dir.desc}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* GPS Proximity Radar & Location Presets */}
          <div className="pt-3 border-t border-stone-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="p-2 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200/80 shrink-0">
                <Navigation className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-xs font-semibold text-stone-900">Proximity Radar</span>
                  <span className="text-[11px] px-2 py-0.2 rounded-md bg-emerald-50 text-emerald-800 font-semibold border border-emerald-200/80">
                    {userLocation?.city || "Singapore"}
                  </span>
                </div>
                <p className="text-[11px] text-stone-500 truncate tabular-nums">
                  {userLocation?.latitude && userLocation?.longitude
                    ? `GPS: ${userLocation.latitude.toFixed(2)}°, ${userLocation.longitude.toFixed(2)}° · ${deckCompanions.length} companions found`
                    : "Acquire GPS or choose a city preset"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={onDetectLocation}
                disabled={isLocating}
                className="px-3.5 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 shrink-0"
              >
                {isLocating ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Locating...</span>
                  </>
                ) : (
                  <>
                    <Radio className="w-3.5 h-3.5 text-emerald-200" />
                    <span>Acquire GPS</span>
                  </>
                )}
              </button>

              <select
                value={userLocation?.city || "Singapore"}
                onChange={(e) => {
                  if (e.target.value) onSelectPresetCity(e.target.value);
                }}
                className="bg-white border border-stone-200 rounded-xl px-2.5 py-1.5 text-xs font-medium text-stone-800 focus:outline-none focus:border-stone-400 cursor-pointer max-w-[180px] truncate"
              >
                <option value="" disabled>Presets ({locationPresetData.regionShortBadge})</option>
                <optgroup label={locationPresetData.regionLabel}>
                  {locationPresetData.regionalPresets.map((preset) => (
                    <option key={preset.name} value={preset.name}>
                      {preset.flag ? `${preset.flag} ` : ""}{preset.label}
                    </option>
                  ))}
                </optgroup>
                {locationPresetData.otherPresets.length > 0 && (
                  <optgroup label="Other World Regions">
                    {locationPresetData.otherPresets.map((preset) => (
                      <option key={preset.name} value={preset.name}>
                        {preset.flag ? `${preset.flag} ` : ""}{preset.label}
                      </option>
                    ))}
                  </optgroup>
                )}
              </select>
            </div>
          </div>

          {/* Radius Buttons & Closest Sort */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-stone-100">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[11px] font-semibold text-stone-500 uppercase tracking-wider mr-1">Radius:</span>
              <button
                type="button"
                onClick={() => {
                  setOnlyShowNearby(false);
                  setSwipeIndex(0);
                }}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                  !onlyShowNearby
                    ? "bg-stone-900 text-white"
                    : "bg-stone-50 text-stone-700 hover:bg-stone-100 border border-stone-200"
                }`}
              >
                All Distances
              </button>
              {[25, 50, 100, 200].map((radius) => (
                <button
                  key={radius}
                  type="button"
                  onClick={() => {
                    setNearbyRadiusMiles(radius);
                    setOnlyShowNearby(true);
                    setSwipeIndex(0);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer tabular-nums ${
                    onlyShowNearby && nearbyRadiusMiles === radius
                      ? "bg-emerald-700 text-white"
                      : "bg-stone-50 text-stone-700 hover:bg-stone-100 border border-stone-200"
                  }`}
                >
                  &lt; {radius} km
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                setSortByDistance(!sortByDistance);
                setSwipeIndex(0);
              }}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer inline-flex items-center gap-1 self-start sm:self-auto ${
                sortByDistance
                  ? "bg-stone-900 text-white"
                  : "bg-stone-50 text-stone-700 hover:bg-stone-100 border border-stone-200"
              }`}
            >
              <LocateFixed className="w-3 h-3" />
              <span>{sortByDistance ? "Closest First (Active)" : "Sort: Closest"}</span>
            </button>
          </div>

          {/* Detailed Criteria: Each Criterion on Its Own Dedicated Row with Bounded Width */}
          <div className="pt-3 border-t border-stone-100 space-y-2.5">
            {/* Row 1: Keyword Search */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3">
              <label className="text-[11px] font-semibold text-stone-600 uppercase tracking-wider sm:w-40 shrink-0">
                Search Name or Bio
              </label>
              <div className="relative w-56 max-w-full">
                <Search className="w-3.5 h-3.5 text-stone-400 absolute left-2.5 top-2 pointer-events-none" />
                <input
                  type="text"
                  value={searchKeyword}
                  onChange={(e) => {
                    setSearchKeyword(e.target.value);
                    setSwipeIndex(0);
                  }}
                  placeholder="e.g. Architect, Yoga..."
                  className="w-full bg-stone-50/70 border border-stone-200 rounded-xl pl-8 pr-2.5 py-1.5 text-xs text-stone-900 focus:outline-none focus:border-stone-400 focus:bg-white"
                />
              </div>
            </div>

            {/* Row 2: Gender Select */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3">
              <label className="text-[11px] font-semibold text-stone-600 uppercase tracking-wider sm:w-40 shrink-0">
                Looking For
              </label>
              <select
                value={searchGender}
                onChange={(e) => {
                  setSearchGender(e.target.value);
                  setSwipeIndex(0);
                }}
                className="w-auto min-w-[140px] max-w-[180px] bg-stone-50/70 border border-stone-200 rounded-xl px-2.5 py-1.5 text-xs text-stone-900 focus:outline-none focus:border-stone-400 focus:bg-white cursor-pointer self-start sm:self-auto"
              >
                <option value="All">All Gentlefolk</option>
                <option value="Female">Gentlewoman</option>
                <option value="Male">Gentleman</option>
              </select>
            </div>

            {/* Row 3: Education Level Select */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3">
              <label className="text-[11px] font-semibold text-stone-600 uppercase tracking-wider sm:w-40 shrink-0 flex items-center gap-1">
                <GraduationCap className="w-3.5 h-3.5 text-stone-500" />
                <span>Education Level</span>
              </label>
              <select
                value={searchEducationLevel}
                onChange={(e) => {
                  if (setSearchEducationLevel) {
                    setSearchEducationLevel(e.target.value);
                  }
                  setSwipeIndex(0);
                }}
                className="w-auto min-w-[165px] max-w-[215px] bg-stone-50/70 border border-stone-200 rounded-xl px-2.5 py-1.5 text-xs text-stone-900 focus:outline-none focus:border-stone-400 focus:bg-white cursor-pointer self-start sm:self-auto"
              >
                <option value="All">All Education Levels</option>
                <option value="Doctorate / PhD">Doctorate / PhD</option>
                <option value="Master's Degree">Master's Degree</option>
                <option value="Bachelor's Degree">Bachelor's Degree</option>
                <option value="Associate / College Diploma">Associate / College Diploma</option>
                <option value="Vocational / Technical Certification">Vocational / Technical</option>
                <option value="High School / Preparatory">High School / Prep</option>
                <option value="Lifelong Independent Scholar">Independent Scholar</option>
              </select>
            </div>

            {/* Row 4: Age Range (Separate Row) */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 pt-1.5 border-t border-stone-100">
              <label className="text-[11px] font-semibold text-stone-600 uppercase tracking-wider sm:w-40 shrink-0 tabular-nums">
                Age Range ({searchAgeMin}–{searchAgeMax})
              </label>
              <div className="flex items-center gap-1.5 flex-wrap">
                <select
                  aria-label="Minimum Age"
                  value={searchAgeMin}
                  onChange={(e) => {
                    const nextMin = Number(e.target.value);
                    setSearchAgeMin(nextMin);
                    if (nextMin > searchAgeMax) {
                      setSearchAgeMax(nextMin);
                    }
                    setSwipeIndex(0);
                  }}
                  className="w-auto min-w-[90px] max-w-[110px] bg-stone-50/70 border border-stone-200 rounded-xl px-2 py-1.5 text-xs text-stone-900 focus:outline-none focus:border-stone-400 focus:bg-white cursor-pointer tabular-nums"
                >
                  {AGE_OPTIONS.map((age) => (
                    <option key={age} value={age}>
                      ≥ {age} yrs
                    </option>
                  ))}
                </select>
                <span className="text-stone-400 text-xs">to</span>
                <select
                  aria-label="Maximum Age"
                  value={searchAgeMax}
                  onChange={(e) => {
                    const nextMax = Number(e.target.value);
                    setSearchAgeMax(nextMax);
                    if (nextMax < searchAgeMin) {
                      setSearchAgeMin(nextMax);
                    }
                    setSwipeIndex(0);
                  }}
                  className="w-auto min-w-[90px] max-w-[110px] bg-stone-50/70 border border-stone-200 rounded-xl px-2 py-1.5 text-xs text-stone-900 focus:outline-none focus:border-stone-400 focus:bg-white cursor-pointer tabular-nums"
                >
                  {AGE_OPTIONS.map((age) => (
                    <option key={age} value={age}>
                      ≤ {age} yrs
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Row 5: Height Range (Separate Row) */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3">
              <label className="text-[11px] font-semibold text-stone-600 uppercase tracking-wider sm:w-40 shrink-0 flex items-center gap-1">
                <Ruler className="w-3.5 h-3.5 text-stone-500" />
                <span>Height Range</span>
              </label>
              <div className="flex items-center gap-1.5 flex-wrap">
                <select
                  aria-label="Minimum Height"
                  value={searchHeightMin}
                  onChange={(e) => {
                    const nextMin = Number(e.target.value);
                    setSearchHeightMin(nextMin);
                    if (nextMin > searchHeightMax) {
                      setSearchHeightMax(nextMin);
                    }
                    setSwipeIndex(0);
                  }}
                  className="w-auto min-w-[115px] max-w-[140px] bg-stone-50/70 border border-stone-200 rounded-xl px-2 py-1.5 text-xs text-stone-900 focus:outline-none focus:border-stone-400 focus:bg-white cursor-pointer tabular-nums"
                >
                  {HEIGHT_OPTIONS.map((h) => (
                    <option key={h} value={h}>
                      ≥ {formatHeight(h)}
                    </option>
                  ))}
                </select>
                <span className="text-stone-400 text-xs">to</span>
                <select
                  aria-label="Maximum Height"
                  value={searchHeightMax}
                  onChange={(e) => {
                    const nextMax = Number(e.target.value);
                    setSearchHeightMax(nextMax);
                    if (nextMax < searchHeightMin) {
                      setSearchHeightMin(nextMax);
                    }
                    setSwipeIndex(0);
                  }}
                  className="w-auto min-w-[115px] max-w-[140px] bg-stone-50/70 border border-stone-200 rounded-xl px-2 py-1.5 text-xs text-stone-900 focus:outline-none focus:border-stone-400 focus:bg-white cursor-pointer tabular-nums"
                >
                  {HEIGHT_OPTIONS.map((h) => (
                    <option key={h} value={h}>
                      ≤ {formatHeight(h)}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Hobbies Quick Tags */}
          <div className="pt-2">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-semibold text-stone-600 uppercase tracking-wider tabular-nums">
                Filter by Passions & Hobbies ({searchSelectedHobbies.length} selected)
              </span>
              {searchSelectedHobbies.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSearchSelectedHobbies([])}
                  className="text-[11px] text-rose-700 font-semibold hover:underline cursor-pointer"
                >
                  Clear Hobbies ✕
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5 max-h-[88px] overflow-y-auto p-2 bg-stone-50/70 rounded-xl border border-stone-200/80">
              {INTERESTS_PRESETS.map((hobby) => {
                const isSelected = searchSelectedHobbies.includes(hobby);
                return (
                  <button
                    key={hobby}
                    type="button"
                    onClick={() => toggleHobby(hobby)}
                    className={`text-[11px] px-2.5 py-1 rounded-lg border transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-stone-900 border-stone-900 text-white font-medium"
                        : "bg-white border-stone-200 text-stone-700 hover:bg-stone-100"
                    }`}
                  >
                    {isSelected ? `✓ ${hobby}` : `+ ${hobby}`}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 3. ACTIVE FILTERS SUMMARY BAR */}
      {hasActiveCompassFilters && (
        <div className="bg-white border border-stone-200/90 rounded-xl p-2.5 sm:p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs shadow-2xs">
          <div className="flex items-center gap-1.5 flex-wrap min-w-0">
            <span className="inline-flex items-center gap-1 font-semibold text-stone-800 shrink-0">
              <SlidersHorizontal className="w-3.5 h-3.5 text-stone-500" />
              <span>Active:</span>
            </span>
            {searchGender !== "All" && (
              <span className="px-2 py-0.5 rounded-md bg-stone-100 text-stone-800 text-[11px] font-semibold border border-stone-200">
                {searchGender}
              </span>
            )}
            {searchEducationLevel !== "All" && (
              <span className="px-2 py-0.5 rounded-md bg-stone-100 text-stone-800 text-[11px] font-semibold border border-stone-200 inline-flex items-center gap-1">
                <GraduationCap className="w-3 h-3 text-stone-600" />
                <span>{searchEducationLevel}</span>
              </span>
            )}
            {(searchAgeMin > 35 || searchAgeMax < 85) && (
              <span className="px-2 py-0.5 rounded-md bg-stone-100 text-stone-800 text-[11px] font-semibold border border-stone-200 tabular-nums">
                Age {searchAgeMin}–{searchAgeMax}
              </span>
            )}
            {compassFocus !== "all" && (
              <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-900 text-[11px] font-semibold border border-emerald-200 capitalize">
                {compassFocus}
              </span>
            )}
            {searchSelectedHobbies.length > 0 && (
              <span className="px-2 py-0.5 rounded-md bg-stone-100 text-stone-800 text-[11px] font-semibold border border-stone-200 tabular-nums">
                {searchSelectedHobbies.length} {searchSelectedHobbies.length === 1 ? "hobby" : "hobbies"}
              </span>
            )}
            {searchKeyword.trim() && (
              <span className="px-2 py-0.5 rounded-md bg-stone-100 text-stone-800 text-[11px] font-semibold border border-stone-200 max-w-[120px] truncate">
                "{searchKeyword}"
              </span>
            )}
            <span className="text-[11px] text-stone-500 font-medium ml-1 tabular-nums">
              ({deckCompanions.length} of {matches.length} companions)
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-auto">
            <button
              type="button"
              onClick={onResetAllFilters}
              className="px-2.5 py-1 text-[11px] font-semibold bg-stone-50 text-stone-700 hover:bg-stone-100 border border-stone-200 rounded-lg transition-colors cursor-pointer"
            >
              Reset Filters ✕
            </button>
          </div>
        </div>
      )}

      {/* 4. RESULTS SECTION */}
      {loadingMatches ? (
        <div className="py-20 flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-7 h-7 animate-spin text-stone-600" />
          <p className="text-xs text-stone-500 font-medium">Loading companion profiles...</p>
        </div>
      ) : deckCompanions.length === 0 ? (
        <div className="py-16 text-center text-stone-900 bg-white border border-stone-200/90 rounded-2xl p-8 space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-stone-100 flex items-center justify-center mx-auto border border-stone-200">
            <LocateFixed className="w-6 h-6 text-stone-600" />
          </div>
          <h3 className="font-serif font-semibold text-lg text-stone-900">
            {onlyShowNearby
              ? `No Companions Found Within ${nearbyRadiusMiles} km`
              : "No Companions Match Your Active Criteria"}
          </h3>
          <p className="text-xs text-stone-500 max-w-sm mx-auto">
            Try expanding your search radius, selecting another city preset, or resetting filters.
          </p>
          <div className="flex flex-wrap justify-center gap-2 pt-2">
            <button
              type="button"
              onClick={onResetAllFilters}
              className="px-4 py-2 bg-stone-900 text-white rounded-xl text-xs font-semibold hover:bg-stone-800 transition-colors cursor-pointer"
            >
              Reset All Filters
            </button>
            {onlyShowNearby && (
              <button
                type="button"
                onClick={() => {
                  setNearbyRadiusMiles(200);
                  setOnlyShowNearby(true);
                  setSwipeIndex(0);
                }}
                className="px-4 py-2 bg-emerald-700 text-white rounded-xl text-xs font-semibold hover:bg-emerald-800 transition-colors cursor-pointer"
              >
                Expand to &lt; 200 km
              </button>
            )}
          </div>
        </div>
      ) : (
        /* ======================== CARD DECK VIEW ======================== */
        <div className="space-y-4 w-full max-w-full min-w-0">
          {swipeIndex >= deckCompanions.length ? (
          <div className="bg-white border border-stone-200/90 rounded-2xl p-8 text-center shadow-2xs animate-fade-in my-6">
            <div className="w-14 h-14 rounded-2xl bg-stone-100 flex items-center justify-center mx-auto mb-4 border border-stone-200">
              <Compass className="w-7 h-7 text-stone-700" />
            </div>
            <h3 className="font-serif font-semibold text-xl text-stone-900 mb-2">
              You Have Reviewed All Companions in This Range
            </h3>
            <p className="text-sm text-stone-600 leading-relaxed mb-6">
              You have explored all {deckCompanions.length} matching cards. Restart your deck or open the Dialogue Salon to message.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => setSwipeIndex(0)}
                className="px-5 py-2.5 bg-stone-900 text-white rounded-xl font-semibold hover:bg-stone-800 transition-colors cursor-pointer text-xs inline-flex items-center justify-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restart Discovery Deck</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("conversations")}
                className="px-5 py-2.5 bg-white border border-stone-200 text-stone-800 rounded-xl font-semibold hover:bg-stone-50 transition-colors cursor-pointer text-xs inline-flex items-center justify-center gap-2"
              >
                <MessageSquare className="w-4 h-4 text-rose-500" />
                <span>Open Dialogue Salon</span>
              </button>
            </div>
          </div>
        ) : (
          (() => {
            const currentCompanion = deckCompanions[swipeIndex];
            const companionReport = compatibilityReports[currentCompanion.id];
            const currentMatchQuizAnswers = quizAnswers[currentCompanion.id] || {};
            const sharedHobbies = (currentCompanion.interests || []).filter((h) =>
              (userProfile?.interests || []).includes(h)
            );

            return (
              <div className="relative w-full max-w-full min-w-0 space-y-4">
                {/* Salon Admirers Vault Notification Bar */}
                {admirerCount > 0 && onOpenVault && (
                  <div className="flex items-center justify-between gap-3 bg-stone-900 text-white px-4 sm:px-5 py-3 rounded-2xl shadow-2xs flex-wrap">
                    <div className="flex items-center gap-2.5">
                      <span className="p-1.5 rounded-xl bg-white/10 text-rose-400">
                        <Heart className="w-4 h-4 fill-rose-400 text-rose-400" />
                      </span>
                      <div>
                        <span className="font-serif font-semibold text-sm text-white tabular-nums">
                          {admirerCount} Mature Companions Expressed Interest in You
                        </span>
                        <span className="hidden sm:inline text-xs text-stone-300 ml-2">
                          · Private Salon Vault
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={onOpenVault}
                      className="px-3.5 py-1.5 rounded-xl bg-white hover:bg-stone-100 text-stone-900 font-semibold text-xs transition-colors cursor-pointer inline-flex items-center gap-1.5"
                    >
                      <Unlock className="w-3.5 h-3.5 text-stone-700" />
                      <span>Open Admirers Vault</span>
                    </button>
                  </div>
                )}

                {/* Weekend Concierge Introduction Digest Card */}
                {showConciergeCard && deckCompanions.length > 0 && (
                  <WeekendConciergeCard
                    curatedIntro={getCuratedIntroduction(
                      (deckCompanions.find((c) => c.id === "arthur") || deckCompanions[0]).id,
                      (deckCompanions.find((c) => c.id === "arthur") || deckCompanions[0]).name
                    )}
                    companion={deckCompanions.find((c) => c.id === "arthur") || deckCompanions[0]}
                    membershipTier={membershipTier}
                    onUpgradeToPatron={() => onOpenSubscriptionModal && onOpenSubscriptionModal()}
                    onConnect={(comp) => {
                      setSelectedMatch(comp);
                      setActiveTab("conversations");
                    }}
                  />
                )}

                {/* Side Arrow Navigation Buttons for Fast Browsing */}
                <button
                  type="button"
                  onClick={() => setSwipeIndex((prev) => Math.max(0, prev - 1))}
                  disabled={swipeIndex <= 0}
                  className="hidden md:flex absolute left-[-20px] lg:left-[-24px] top-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-full bg-white border border-stone-200 text-stone-700 hover:bg-stone-50 disabled:opacity-30 disabled:pointer-events-none shadow-sm items-center justify-center transition-all cursor-pointer"
                  title="Previous Companion (Left Arrow)"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>

                <button
                  type="button"
                  onClick={() => setSwipeIndex((prev) => Math.min(deckCompanions.length - 1, prev + 1))}
                  disabled={swipeIndex >= deckCompanions.length - 1}
                  className="hidden md:flex absolute right-[-20px] lg:right-[-24px] top-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-full bg-white border border-stone-200 text-stone-700 hover:bg-stone-50 disabled:opacity-30 disabled:pointer-events-none shadow-sm items-center justify-center transition-all cursor-pointer"
                  title="Next Companion (Right Arrow)"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>

                {/* Dignified Companion Showcase Card Container */}
                <div className="bg-white border border-stone-200/90 rounded-2xl p-4 sm:p-6 md:p-7 shadow-xs relative overflow-hidden z-10 animate-fade-in space-y-5">
                  {/* Respectful Status Stamp Overlay */}
                  {swipeDirection && (
                    <div className="absolute inset-0 flex items-center justify-center bg-stone-900/30 backdrop-blur-xs z-30 transition-all duration-200 animate-fade-in">
                      {swipeDirection === "right" && (
                        <div className="border-2 border-emerald-600 text-emerald-700 font-bold uppercase text-xl px-5 py-2.5 rounded-2xl rotate-[-6deg] tracking-wider bg-white/95 shadow-lg flex items-center gap-2">
                          <Heart className="w-5 h-5 fill-emerald-600 text-emerald-600" />
                          <span>INTEREST EXPRESSED</span>
                        </div>
                      )}
                      {swipeDirection === "left" && (
                        <div className="border-2 border-stone-700 text-stone-800 font-bold uppercase text-xl px-5 py-2.5 rounded-2xl rotate-[6deg] tracking-wider bg-white/95 shadow-lg">
                          NEXT COMPANION
                        </div>
                      )}
                      {swipeDirection === "super" && (
                        <div className="border-2 border-amber-600 text-amber-800 font-bold uppercase text-xl px-5 py-2.5 rounded-2xl rotate-[-4deg] tracking-wider bg-white/95 shadow-lg flex items-center gap-2">
                          <Sparkles className="w-5 h-5 fill-amber-500 text-amber-500" />
                          <span>DEEP ALIGNMENT</span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Top Deck Navigation Stepper & Badge */}
                  <div className="flex justify-between items-center text-xs font-semibold text-stone-700 flex-wrap gap-2">
                    <div className="flex items-center gap-2 tabular-nums">
                      <span className="text-stone-600">
                        Profile {swipeIndex + 1} of {deckCompanions.length}
                      </span>
                      <span className="text-stone-300">·</span>
                      <button
                        type="button"
                        onClick={() => setSwipeIndex((prev) => Math.max(0, prev - 1))}
                        disabled={swipeIndex <= 0}
                        className="px-2.5 py-1 rounded-lg bg-stone-100 hover:bg-stone-200/70 disabled:opacity-35 text-stone-800 cursor-pointer font-semibold text-xs transition-colors"
                        title="Previous Profile"
                      >
                        ‹ Prev
                      </button>
                      <button
                        type="button"
                        onClick={() => setSwipeIndex((prev) => Math.min(deckCompanions.length - 1, prev + 1))}
                        disabled={swipeIndex >= deckCompanions.length - 1}
                        className="px-2.5 py-1 rounded-lg bg-stone-100 hover:bg-stone-200/70 disabled:opacity-35 text-stone-800 cursor-pointer font-semibold text-xs transition-colors"
                        title="Next Profile"
                      >
                        Next ›
                      </button>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200/80 text-[11px] font-semibold">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Verified Member</span>
                    </span>
                  </div>

                  {/* BIG PROFILE PHOTO SHOWCASE WITH KEY BIO-DATA OVERLAY */}
                  <div className="relative w-full h-80 sm:h-96 md:h-[430px] rounded-2xl overflow-hidden border border-stone-200 bg-stone-100 group select-none">
                    {currentCompanion.photoUrl && !imageLoadErrors[currentCompanion.id] ? (
                      <img
                        src={currentCompanion.photoUrl}
                        alt={currentCompanion.name}
                        className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.01]"
                        referrerPolicy="no-referrer"
                        onError={() => setImageLoadErrors((prev) => ({ ...prev, [currentCompanion.id]: 1 }))}
                      />
                    ) : imageLoadErrors[currentCompanion.id] === 1 ? (
                      <img
                        src={`https://api.dicebear.com/7.x/micah/svg?seed=${encodeURIComponent(currentCompanion.name)}&backgroundColor=b6e3f4,c0aede,d1d4f9,ffd5dc,ffdfbf`}
                        alt={currentCompanion.name}
                        className="w-full h-full object-cover object-center bg-stone-200"
                        referrerPolicy="no-referrer"
                        onError={() => setImageLoadErrors((prev) => ({ ...prev, [currentCompanion.id]: 2 }))}
                      />
                    ) : (
                      <div className={`w-full h-full bg-gradient-to-tr ${currentCompanion.avatarColor} flex flex-col items-center justify-center p-6 text-center text-white relative`}>
                        <div className="w-28 h-28 rounded-full bg-white/20 backdrop-blur-md border-4 border-white/60 flex items-center justify-center text-6xl shadow-xl mb-4">
                          {currentCompanion.avatarEmoji}
                        </div>
                        <p className="font-serif text-2xl font-bold">{currentCompanion.name}</p>
                        <p className="text-sm font-medium opacity-90">{currentCompanion.chapterTheme}</p>
                      </div>
                    )}

                    {/* Top Floating Badges on Photo */}
                    <div className="absolute top-3 inset-x-3 sm:inset-x-4 flex items-center justify-between pointer-events-none gap-2 z-10">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/95 backdrop-blur-md text-stone-900 border border-stone-200/80 text-xs font-semibold shadow-2xs">
                        <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Verified Profile</span>
                      </span>

                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-stone-900/80 backdrop-blur-md text-stone-100 border border-white/15 text-xs font-medium shadow-2xs">
                        <Compass className="w-3.5 h-3.5 text-amber-300" />
                        <span>{currentCompanion.chapterTheme}</span>
                      </span>
                    </div>

                    {/* Bottom Dark Vignette Overlay with Prominent Name, Age, Location, & Goal */}
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-stone-950/95 via-stone-950/65 to-transparent pt-24 pb-5 px-5 sm:px-7 text-white text-left z-10">
                      <div className="flex items-baseline justify-between gap-3 flex-wrap">
                        <h2 className="font-serif font-semibold text-2xl sm:text-3xl lg:text-4xl text-white tracking-tight flex items-baseline gap-2.5 tabular-nums">
                          <span>{currentCompanion.name}</span>
                          <span className="font-sans text-xl sm:text-2xl font-normal text-stone-300">
                            {currentCompanion.age}
                          </span>
                          {currentCompanion.gender && (
                            <span className="text-xs font-sans font-medium px-2 py-0.5 rounded-md bg-white/15 text-white/95 border border-white/20 backdrop-blur-xs">
                              {currentCompanion.gender}
                            </span>
                          )}
                        </h2>
                      </div>

                      <div className="flex items-center gap-2.5 mt-2 text-sm font-medium text-stone-100 flex-wrap tabular-nums">
                        <span className="flex items-center gap-1 text-emerald-300 font-semibold">
                          <MapPin className="w-4 h-4 text-emerald-400 shrink-0" />
                          <span>{currentCompanion.location}</span>
                        </span>
                        {currentCompanion.distanceMiles !== undefined && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/25 backdrop-blur-xs border border-emerald-400/35 text-emerald-200 text-xs font-semibold">
                            {formatDistance(currentCompanion.distanceMiles, currentCompanion.distanceKm)} away
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 mt-2.5 text-xs flex-wrap">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-stone-900/75 backdrop-blur-xs border border-white/15 text-stone-100 font-medium">
                          <Briefcase className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                          <span>{currentCompanion.occupation}</span>
                        </span>
                        {currentCompanion.educationLevel && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-stone-900/75 backdrop-blur-xs border border-white/15 text-stone-100 font-medium">
                            <GraduationCap className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                            <span>{currentCompanion.educationLevel}</span>
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-rose-950/75 backdrop-blur-xs border border-rose-400/25 text-rose-100 font-medium">
                          <Heart className="w-3.5 h-3.5 fill-rose-300 text-rose-300 shrink-0" />
                          <span>Seeking: {currentCompanion.relationshipGoal}</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* KEY BIO-DATA DOSSIER: LIFE STORY & INTRODUCTION */}
                  <div className="bg-stone-50/80 border border-stone-200/80 rounded-xl p-4 sm:p-5 text-left">
                    <div className="flex items-center justify-between text-xs font-semibold text-stone-700 mb-2">
                      <span className="flex items-center gap-1.5">
                        <BookOpen className="w-4 h-4 text-stone-500" />
                        <span>Life Story & Personal Introduction</span>
                      </span>
                      <span className="text-[11px] font-medium text-stone-500">
                        {currentCompanion.chapterTheme}
                      </span>
                    </div>
                    <p className="text-sm sm:text-base text-stone-800 leading-relaxed italic font-serif">
                      "{currentCompanion.bio}"
                    </p>
                  </div>

                  {/* AUTHENTIC VOICE GREETING SNIPPET */}
                  {currentCompanion.voiceGreeting && (
                    <VoiceGreetingPlayer
                      greeting={currentCompanion.voiceGreeting}
                      companionName={currentCompanion.name}
                      gender={currentCompanion.gender}
                      accent={currentCompanion.voiceGreeting.accent}
                      isUnlocked={membershipTier !== "free" || swipeIndex < 3}
                      onLockedClick={() => onOpenSubscriptionModal && onOpenSubscriptionModal()}
                    />
                  )}

                  {/* AUTHENTIC PROMPT REFLECTION ICEBREAKER */}
                  {(() => {
                    const promptRefl = getCompanionPromptReflection(currentCompanion.id);
                    if (!promptRefl) return null;
                    return (
                      <div className="bg-stone-50/80 border border-stone-200/80 rounded-xl p-4 text-left space-y-2.5">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <span className="text-xs font-semibold text-stone-800 flex items-center gap-1.5">
                            <span>{currentCompanion.name}'s Prompt Reflection</span>
                          </span>
                          <span className="text-[11px] text-stone-600 font-medium bg-white px-2 py-0.5 rounded-md border border-stone-200">
                            {promptRefl.promptCategory}
                          </span>
                        </div>
                        <p className="text-xs font-medium text-stone-600">
                          {promptRefl.promptTitle}
                        </p>
                        <p className="text-xs sm:text-sm text-stone-900 italic font-serif leading-relaxed bg-white p-3 rounded-lg border border-stone-200/70">
                          "{promptRefl.reflection}"
                        </p>
                        <div className="pt-1 flex justify-end">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedMatch(currentCompanion);
                              if (setChatInputValue) {
                                setChatInputValue(`I was really touched by your thought on "${promptRefl.promptTitle}". How did that experience shape your next chapter?`);
                              }
                              setActiveTab("conversations");
                            }}
                            className="px-3 py-1.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold transition-colors cursor-pointer inline-flex items-center gap-1.5"
                          >
                            <MessageSquare className="w-3.5 h-3.5 text-rose-300" />
                            <span>Reply in 1-on-1 Dialogue</span>
                          </button>
                        </div>
                      </div>
                    );
                  })()}

                  {/* KEY BIO-DATA METRICS TILES */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 text-left">
                    <div className="bg-stone-50/70 border border-stone-200/80 rounded-xl p-3">
                      <p className="text-[11px] text-stone-500 font-medium">Age & Height</p>
                      <p className="text-xs font-semibold text-stone-900 mt-1 flex items-center gap-1 tabular-nums">
                        <Ruler className="w-3.5 h-3.5 text-stone-500 shrink-0" />
                        <span>{currentCompanion.age} yrs</span>
                        {currentCompanion.height && <span>· {formatHeight(currentCompanion.height)}</span>}
                      </p>
                    </div>
                    <div className="bg-stone-50/70 border border-stone-200/80 rounded-xl p-3">
                      <p className="text-[11px] text-stone-500 font-medium">Vocation</p>
                      <p className="text-xs font-semibold text-stone-900 mt-1 truncate" title={currentCompanion.occupation}>
                        {currentCompanion.occupation}
                      </p>
                    </div>
                    <div className="bg-stone-50/70 border border-stone-200/80 rounded-xl p-3">
                      <p className="text-[11px] text-stone-500 font-medium flex items-center gap-1">
                        <GraduationCap className="w-3 h-3 text-stone-500 shrink-0" />
                        <span>Education</span>
                      </p>
                      <p className="text-xs font-semibold text-stone-900 mt-1 truncate" title={currentCompanion.educationLevel || "Independent Scholar"}>
                        {currentCompanion.educationLevel || "Independent Scholar"}
                      </p>
                    </div>
                    <div className="bg-stone-50/70 border border-stone-200/80 rounded-xl p-3">
                      <p className="text-[11px] text-stone-500 font-medium">Location</p>
                      <p className="text-xs font-semibold text-stone-900 mt-1 truncate" title={currentCompanion.location}>
                        {currentCompanion.location}
                      </p>
                    </div>
                    <div className="bg-stone-50/70 border border-stone-200/80 rounded-xl p-3">
                      <p className="text-[11px] text-stone-500 font-medium">Seeking Goal</p>
                      <p className="text-xs font-semibold text-rose-700 mt-1 truncate" title={currentCompanion.relationshipGoal}>
                        {currentCompanion.relationshipGoal}
                      </p>
                    </div>
                  </div>

                  {/* PASSIONS & SHARED LEISURE INTERESTS */}
                  <div className="text-left bg-stone-50/60 border border-stone-200/80 rounded-xl p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-semibold text-stone-700">
                        Passions & Leisure Interests
                      </h4>
                      {sharedHobbies.length > 0 && (
                        <span className="text-[11px] font-semibold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-md border border-emerald-200 tabular-nums">
                          {sharedHobbies.length} Shared with You
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {(currentCompanion.interests || []).map((interest) => {
                        const isShared = sharedHobbies.includes(interest);
                        return (
                          <span
                            key={interest}
                            className={`text-xs px-2.5 py-1 rounded-lg font-medium border ${
                              isShared
                                ? "bg-emerald-50 border-emerald-200 text-emerald-900 font-semibold"
                                : "bg-white border-stone-200 text-stone-700"
                            }`}
                          >
                            {isShared ? `✓ ${interest}` : interest}
                          </span>
                        );
                      })}
                    </div>
                  </div>

                  {/* CORE VALUES & PHILOSOPHY */}
                  {currentCompanion.values && currentCompanion.values.length > 0 && (
                    <div className="text-left pt-1">
                      <h4 className="text-[11px] font-semibold text-stone-500 uppercase tracking-wider mb-1.5">
                        Core Values
                      </h4>
                      <p className="text-xs text-stone-700 font-medium">
                        {currentCompanion.values.join(" · ")}
                      </p>
                    </div>
                  )}

                  {/* COMPATIBILITY ACCORDION */}
                  <div className="pt-3 border-t border-stone-100">
                    <div className="flex justify-start">
                      <button
                        type="button"
                        onClick={() => setIsQuizExpanded(!isQuizExpanded)}
                        className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100/80 border border-emerald-200 text-xs font-semibold text-emerald-900 transition-colors cursor-pointer tabular-nums"
                      >
                        <span className="flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5 text-emerald-700" />
                          {companionReport ? `AI Harmony Alignment (${companionReport.matchScore}%)` : "Assess AI Harmony & Compatibility"}
                        </span>
                        {isQuizExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                      </button>
                    </div>

                    {isQuizExpanded && (
                      <div className="mt-3 text-left space-y-4 animate-fade-in bg-stone-50/80 p-4 rounded-xl border border-stone-200/80">
                        {companionReport ? (
                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <h4 className="font-serif font-semibold text-sm text-emerald-950 tabular-nums">
                                Harmony Report ({companionReport.matchScore}% Match)
                              </h4>
                            </div>
                            <p className="text-xs text-stone-700 italic font-medium leading-relaxed break-words">
                              "{companionReport.summary}"
                            </p>
                            <div>
                              <h5 className="text-[11px] font-semibold text-emerald-900 uppercase tracking-wider mb-1">Shared Strengths</h5>
                              <ul className="space-y-1">
                                {companionReport.sharedStrengths.map((str, idx) => (
                                  <li key={idx} className="text-xs text-stone-700 flex items-center gap-1.5 font-medium">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 shrink-0" />
                                    <span>{str}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-3">
                            <p className="text-xs text-stone-700 font-medium">
                              Answer 3 lifestyle questions to evaluate compatibility with {currentCompanion.name}:
                            </p>
                            {COMPATIBILITY_QUIZ_QUESTIONS.map((q) => {
                              const chosenVal = currentMatchQuizAnswers[q.id];
                              return (
                                <div key={q.id} className="p-3 rounded-xl bg-white border border-stone-200/80">
                                  <h5 className="text-xs font-semibold text-stone-900 mb-2">{q.question}</h5>
                                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                    {q.options.map((opt: any) => {
                                      const isChecked = chosenVal === opt.value;
                                      return (
                                        <button
                                          key={opt.value}
                                          type="button"
                                          onClick={() => handleSelectQuizOption(currentCompanion.id, q.id, opt.value)}
                                          className={`p-2 rounded-lg border text-left text-[11px] transition-colors cursor-pointer ${
                                            isChecked
                                              ? "bg-stone-900 border-stone-900 text-white font-semibold"
                                              : "bg-stone-50/70 border-stone-200 text-stone-700 hover:bg-stone-100"
                                          }`}
                                        >
                                          <span className="font-semibold">{opt.label}: </span>
                                          <span>{opt.text}</span>
                                        </button>
                                      );
                                    })}
                                  </div>
                                </div>
                              );
                            })}

                            <div className="flex justify-end">
                              <button
                                type="button"
                                onClick={() => handleSubmitQuiz(currentCompanion.id)}
                                disabled={isAnalyzingCompatibility}
                                className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5"
                              >
                                {isAnalyzingCompatibility ? (
                                  <>
                                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                    <span>Evaluating Harmony...</span>
                                  </>
                                ) : (
                                  <>
                                    <Sparkles className="w-3.5 h-3.5" />
                                    <span>Evaluate Compatibility</span>
                                  </>
                                )}
                              </button>
                            </div>
                            {compatibilityError && (
                              <p className="text-[11px] text-red-600 font-medium">{compatibilityError}</p>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* RESPECTFUL DIGNIFIED CONTROLS BELOW CARD */}
                <div className="flex flex-wrap items-center justify-center gap-2.5 mt-5">
                  <button
                    type="button"
                    onClick={handleSwipeRewind}
                    disabled={swipeIndex === 0}
                    className={`px-4 py-2.5 rounded-xl border transition-colors inline-flex items-center justify-center gap-1.5 text-xs font-semibold ${
                      swipeIndex === 0
                        ? "bg-stone-50 border-stone-200 text-stone-300 cursor-not-allowed"
                        : "bg-white border-stone-200 text-stone-700 hover:bg-stone-50 cursor-pointer"
                    }`}
                    title="Return to Previous Companion"
                  >
                    <Undo2 className="w-3.5 h-3.5" />
                    <span>Previous</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedMatch(currentCompanion);
                      setActiveTab("conversations");
                    }}
                    className="px-5 py-2.5 bg-stone-900 hover:bg-stone-800 text-white rounded-xl font-semibold text-xs sm:text-sm transition-colors cursor-pointer shadow-2xs inline-flex items-center justify-center gap-2"
                  >
                    <MessageSquare className="w-4 h-4 text-rose-300 shrink-0" />
                    <span>Start Dialogue with {currentCompanion.name}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSwipeAction("right")}
                    className="px-4 py-2.5 bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 rounded-xl font-semibold text-xs sm:text-sm transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5"
                    title="Express Interest & Save Profile"
                  >
                    <Heart className="w-4 h-4 fill-rose-500 text-rose-500" />
                    <span>Express Interest</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSwipeAction("left")}
                    className="px-4 py-2.5 bg-white hover:bg-stone-50 border border-stone-200 text-stone-800 rounded-xl font-semibold text-xs sm:text-sm transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5"
                    title="Next Companion Profile"
                  >
                    <span>Next Profile ›</span>
                  </button>
                </div>
              </div>
            );
          })()
        )}
        </div>
      )}
    </div>
  );
};
