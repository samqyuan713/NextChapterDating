/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import {
  PenSquare,
  MapPin,
  ShieldCheck,
  Crown,
  Heart,
  Sparkles,
  FileText,
  Volume2,
  Calendar,
  Lock,
  Unlock,
  CheckCircle2,
  Coffee,
  User,
  SlidersHorizontal,
  Eye,
  BadgeAlert,
  Mail,
  Ruler,
  Scale,
  GraduationCap,
  Briefcase
} from "lucide-react";
import { MembershipTier, VoiceGreeting } from "../types";
import { VoiceGreetingPlayer } from "./VoiceGreetingPlayer";

interface UserProfilePreviewProps {
  userProfile: {
    name: string;
    age: number;
    location: string;
    interests: string[];
    bio: string;
    relationshipGoal: string;
    isSubscribed?: boolean;
    latitude?: number;
    longitude?: number;
    gpsEnabled?: boolean;
    searchRadiusMiles?: number;
    voiceGreeting?: VoiceGreeting;
    photoUrl?: string;
    gender?: string;
    height?: number;
    weight?: number;
    educationLevel?: string;
    occupation?: string;
    drinking?: string;
    smoking?: string;
    exercise?: string;
  };
  membershipTier: MembershipTier;
  emailVerified?: boolean;
  onEdit: () => void;
  onOpenSubscriptionModal: () => void;
  onOpenVault: () => void;
  userLocation?: {
    latitude: number;
    longitude: number;
    city?: string;
  } | null;
  admirerCount?: number;
}

export const UserProfilePreview: React.FC<UserProfilePreviewProps> = ({
  userProfile,
  membershipTier,
  emailVerified = true,
  onEdit,
  onOpenSubscriptionModal,
  onOpenVault,
  userLocation,
  admirerCount = 4,
}) => {
  const defaultVoiceGreeting: VoiceGreeting = userProfile.voiceGreeting || {
    profileId: "my-profile-greeting",
    transcript:
      userProfile.bio ||
      `Hello, I'm ${userProfile.name}. I believe the best chapters of life are ahead of us, filled with quiet walks, deep conversation, and genuine warmth.`,
    durationSeconds: 15,
    accent: "Authentic & Warm",
  };

  return (
    <div className="space-y-6 animate-fade-in w-full max-w-5xl mx-auto min-w-0 text-left">
      {/* Top Mode Bar & Edit Trigger */}
      <div className="bg-white border border-stone-200/90 rounded-2xl p-4 sm:p-5 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="p-1.5 rounded-xl bg-stone-100 text-stone-700 border border-stone-200">
              <Eye className="w-4 h-4" />
            </span>
            <h2 className="font-serif font-semibold text-lg sm:text-xl text-stone-900">
              My Profile · Member Preview
            </h2>
            {emailVerified ? (
              <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 text-[11px] font-semibold border border-emerald-200 inline-flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-emerald-600" />
                <span>Verified</span>
              </span>
            ) : (
              <span className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-900 text-[11px] font-semibold border border-amber-200 inline-flex items-center gap-1">
                <BadgeAlert className="w-3 h-3 text-amber-600" />
                <span>Verification Pending</span>
              </span>
            )}
          </div>
          <p className="text-xs text-stone-600">
            This is how your profile and life story card appear to local companions in Next Chapter.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center shrink-0">
          <div className="inline-flex rounded-xl bg-stone-100 p-1 border border-stone-200/80 text-xs font-semibold">
            <span className="px-3.5 py-1.5 rounded-lg bg-white text-stone-900 shadow-2xs flex items-center gap-1.5">
              <Eye className="w-3.5 h-3.5 text-stone-700" />
              <span>Preview</span>
            </span>
            <button
              type="button"
              onClick={onEdit}
              className="px-3.5 py-1.5 rounded-lg text-stone-600 hover:text-stone-900 hover:bg-white/60 transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <PenSquare className="w-3.5 h-3.5" />
              <span>Edit Profile</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Profile Presentation Card */}
      <div className="bg-white border border-stone-200/90 rounded-2xl p-6 sm:p-8 shadow-2xs space-y-6">
        {/* Hero Section: Avatar, Name, Location, Badges */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-5 border-b border-stone-100 pb-6">
          <div className="flex items-center gap-4 sm:gap-5">
            {/* Avatar / Photo */}
            <div className="relative shrink-0">
              {userProfile.photoUrl ? (
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden border border-stone-200 shadow-xs bg-stone-100">
                  <img
                    src={userProfile.photoUrl}
                    alt={userProfile.name}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
              ) : (
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-stone-100 border border-stone-200 flex items-center justify-center text-stone-600">
                  <User className="w-9 h-9" />
                </div>
              )}
              <div
                className="absolute -bottom-1 -right-1 p-1.5 bg-white rounded-full shadow-2xs border border-emerald-200"
                title="Identity Verified by Silver Shield"
              >
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
              </div>
            </div>

            {/* Name, Age, Location */}
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="font-serif font-semibold text-2xl sm:text-3xl text-stone-900">
                  {userProfile.name || "Companion"}
                </h1>
                <span className="font-sans font-medium text-lg text-stone-500 tabular-nums">
                  {userProfile.age || 50}
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold">
                  <ShieldCheck className="w-3 h-3 text-emerald-600" />
                  <span>Verified Member</span>
                </span>
              </div>

              <div className="flex items-center gap-2 text-xs text-stone-600 flex-wrap">
                <span className="flex items-center gap-1 font-medium">
                  <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>{userProfile.location || "Singapore"}</span>
                </span>
              </div>

              {/* Relationship Focus Tag */}
              <div className="pt-0.5 flex items-center gap-2 flex-wrap">
                <span className="text-xs px-2.5 py-1 rounded-lg bg-rose-50/70 text-rose-900 font-semibold border border-rose-200/70 inline-flex items-center gap-1.5">
                  <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
                  <span>{userProfile.relationshipGoal || "Companionship & Shared Outings"}</span>
                </span>
              </div>
            </div>
          </div>

          {/* Membership Tier Crest & Switcher */}
          <div className="flex flex-col items-start md:items-end gap-2 w-full md:w-auto bg-stone-50 md:bg-transparent p-3.5 md:p-0 rounded-xl border md:border-none border-stone-200/80">
            <div className="flex items-center gap-1.5">
              <span className={`px-3 py-1 rounded-lg text-xs font-semibold border inline-flex items-center gap-1.5 ${
                membershipTier === "patron"
                  ? "bg-stone-900 text-amber-200 border-stone-800"
                  : membershipTier === "club"
                  ? "bg-emerald-800 text-white border-emerald-700"
                  : "bg-stone-100 text-stone-700 border-stone-200"
              }`}>
                {membershipTier === "patron" ? (
                  <>
                    <Crown className="w-3.5 h-3.5 text-amber-300" />
                    <span>Concierge Patron ($49.99/mo)</span>
                  </>
                ) : membershipTier === "club" ? (
                  <>
                    <Sparkles className="w-3.5 h-3.5 text-emerald-200" />
                    <span>Club Member ($19.99/mo)</span>
                  </>
                ) : (
                  <span>Guest of the Salon (Free)</span>
                )}
              </span>
            </div>

            <button
              type="button"
              onClick={onOpenSubscriptionModal}
              className="text-xs font-semibold text-stone-700 hover:text-stone-950 hover:underline transition-colors cursor-pointer flex items-center gap-1"
            >
              <span>{membershipTier === "free" ? "Upgrade Tier Privileges" : "Manage Membership"}</span>
              <span>→</span>
            </button>
          </div>
        </div>

        {/* Voice of the Chapter Player */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-stone-600 uppercase tracking-wider flex items-center gap-1.5">
              <Volume2 className="w-4 h-4 text-stone-500" />
              <span>Voice of the Chapter · Audio Greeting</span>
            </h3>
          </div>
          <VoiceGreetingPlayer
            greeting={defaultVoiceGreeting}
            companionName={userProfile.name}
            gender={userProfile.gender || "Neutral"}
            accent={defaultVoiceGreeting.accent}
            isUnlocked={true}
          />
        </div>

        {/* Biography Section */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-stone-600 uppercase tracking-wider flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-stone-500" />
              <span>About My Life Chapter & Reflections</span>
            </h3>
          </div>

          <div className="bg-stone-50/70 border border-stone-200/80 rounded-xl p-5 sm:p-6">
            <p className="text-sm sm:text-base text-stone-800 font-serif italic leading-relaxed">
              "{userProfile.bio ||
                "A thoughtful companion who appreciates quiet morning walks, art galleries, and heartwarming conversation over Earl Grey."}"
            </p>
          </div>
        </div>

        {/* Hobbies & Simple Pleasures */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-stone-600 uppercase tracking-wider flex items-center gap-1.5 tabular-nums">
              <Sparkles className="w-4 h-4 text-amber-600" />
              <span>Simple Pleasures & Hobbies ({userProfile.interests.length})</span>
            </h3>
          </div>

          <div className="flex flex-wrap gap-2">
            {userProfile.interests && userProfile.interests.length > 0 ? (
              userProfile.interests.map((hobby) => (
                <span
                  key={hobby}
                  className="px-3 py-1 rounded-lg bg-stone-50 border border-stone-200 text-stone-800 text-xs font-medium"
                >
                  {hobby}
                </span>
              ))
            ) : (
              <p className="text-xs text-stone-500 italic">No hobbies added yet. Switch to Edit Profile above to add some.</p>
            )}
          </div>
        </div>

        {/* Essential Bio-Data & Personal Background */}
        <div className="space-y-3 pt-1">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-stone-600 uppercase tracking-wider flex items-center gap-1.5">
              <User className="w-4 h-4 text-stone-500" />
              <span>Essential Bio-Data & Lifestyle</span>
            </h3>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {/* Height */}
            <div className="bg-stone-50/70 border border-stone-200/80 rounded-xl p-3.5">
              <span className="text-[11px] font-medium text-stone-500 flex items-center gap-1">
                <Ruler className="w-3.5 h-3.5 text-stone-500" />
                <span>Height</span>
              </span>
              <p className="font-semibold text-xs sm:text-sm text-stone-900 mt-1 tabular-nums">
                {userProfile.height
                  ? `${Math.floor(userProfile.height / 12)}'${userProfile.height % 12}" (${Math.round(userProfile.height * 2.54)} cm)`
                  : "5'10\" (178 cm)"}
              </p>
            </div>

            {/* Weight */}
            <div className="bg-stone-50/70 border border-stone-200/80 rounded-xl p-3.5">
              <span className="text-[11px] font-medium text-stone-500 flex items-center gap-1">
                <Scale className="w-3.5 h-3.5 text-stone-500" />
                <span>Weight</span>
              </span>
              <p className="font-semibold text-xs sm:text-sm text-stone-900 mt-1 tabular-nums">
                {userProfile.weight
                  ? `${userProfile.weight} lbs (${Math.round(userProfile.weight * 0.453592)} kg)`
                  : "165 lbs (75 kg)"}
              </p>
            </div>

            {/* Education Level */}
            <div className="bg-stone-50/70 border border-stone-200/80 rounded-xl p-3.5">
              <span className="text-[11px] font-medium text-stone-500 flex items-center gap-1">
                <GraduationCap className="w-3.5 h-3.5 text-stone-500" />
                <span>Education</span>
              </span>
              <p className="font-semibold text-xs sm:text-sm text-stone-900 mt-1 truncate" title={userProfile.educationLevel || "Master's Degree"}>
                {userProfile.educationLevel || "Master's Degree"}
              </p>
            </div>

            {/* Gender */}
            <div className="bg-stone-50/70 border border-stone-200/80 rounded-xl p-3.5">
              <span className="text-[11px] font-medium text-stone-500 flex items-center gap-1">
                <User className="w-3.5 h-3.5 text-stone-500" />
                <span>Gender</span>
              </span>
              <p className="font-semibold text-xs sm:text-sm text-stone-900 mt-1">
                {userProfile.gender || "Male"}
              </p>
            </div>

            {/* Vocation & Life Experience */}
            <div className="bg-stone-50/70 border border-stone-200/80 rounded-xl p-3.5 sm:col-span-2">
              <span className="text-[11px] font-medium text-stone-500 flex items-center gap-1">
                <Briefcase className="w-3.5 h-3.5 text-stone-500" />
                <span>Vocation & Experience</span>
              </span>
              <p className="font-semibold text-xs sm:text-sm text-stone-900 mt-1 truncate" title={userProfile.occupation || "Urban Planner & Heritage Consultant"}>
                {userProfile.occupation || "Urban Planner & Heritage Consultant"}
              </p>
            </div>

            {/* Lifestyle Habits */}
            <div className="bg-stone-50/70 border border-stone-200/80 rounded-xl p-3.5 sm:col-span-2">
              <span className="text-[11px] font-medium text-stone-500 block mb-1">
                Lifestyle Habits
              </span>
              <p className="text-xs font-semibold text-stone-900">
                {userProfile.drinking || "Socially"} · {userProfile.smoking || "Non-smoker"} · {userProfile.exercise || "Daily morning walks"}
              </p>
            </div>
          </div>
        </div>

        {/* Key Life Metrics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          <div className="bg-stone-50/70 border border-stone-200/80 rounded-xl p-3.5">
            <span className="text-[11px] font-medium text-stone-500 block">
              Life Chapter
            </span>
            <p className="font-semibold text-xs sm:text-sm text-stone-900 mt-0.5 truncate">
              {userProfile.relationshipGoal || "Companionship"}
            </p>
          </div>

          <div className="bg-stone-50/70 border border-stone-200/80 rounded-xl p-3.5">
            <span className="text-[11px] font-medium text-stone-500 block">
              Salon Tier
            </span>
            <p className="font-semibold text-xs sm:text-sm text-stone-900 mt-0.5 capitalize">
              {membershipTier} Member
            </p>
          </div>

          <div className="bg-stone-50/70 border border-stone-200/80 rounded-xl p-3.5">
            <span className="text-[11px] font-medium text-stone-500 block">
              Safety Verification
            </span>
            <p className="font-semibold text-xs sm:text-sm text-emerald-800 mt-0.5 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>Silver Shield</span>
            </p>
          </div>
        </div>

        {/* Salon Admirers Vault Notification Card */}
        {admirerCount > 0 && (
          <div className="bg-stone-900 text-white rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="p-2 rounded-xl bg-white/10 text-rose-400">
                <Heart className="w-5 h-5 fill-rose-400 text-rose-400" />
              </span>
              <div>
                <h4 className="font-serif font-semibold text-sm sm:text-base text-white tabular-nums">
                  {admirerCount} Local Companions Expressed Interest in You
                </h4>
                <p className="text-xs text-stone-300 mt-0.5">
                  View who liked your story in the private Salon Admirers Vault.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenVault}
              className="px-4 py-2 bg-white hover:bg-stone-100 text-stone-900 font-semibold text-xs rounded-xl transition-colors cursor-pointer shrink-0 inline-flex items-center gap-1.5"
            >
              <Unlock className="w-3.5 h-3.5 text-stone-700" />
              <span>Open Admirers Vault</span>
            </button>
          </div>
        )}

        {/* Bottom Footer Note */}
        <div className="pt-4 border-t border-stone-100 flex items-center justify-between gap-3">
          <p className="text-xs text-stone-500">
            Changes saved will update in real time across the Salon deck and Cloud sync.
          </p>
        </div>
      </div>
    </div>
  );
};
