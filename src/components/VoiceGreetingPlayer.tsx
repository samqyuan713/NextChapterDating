/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Play, Pause, Volume2, Sparkles, FileText, ChevronDown, ChevronUp } from "lucide-react";
import { VoiceGreeting } from "../types";
import { audioVoiceService, PlaybackState } from "../lib/audioService";

interface VoiceGreetingPlayerProps {
  greeting: VoiceGreeting;
  companionName: string;
  gender?: string;
  accent?: string;
  isUnlocked?: boolean;
  onLockedClick?: () => void;
}

export const VoiceGreetingPlayer: React.FC<VoiceGreetingPlayerProps> = ({
  greeting,
  companionName,
  gender = "Neutral",
  accent,
  isUnlocked = true,
  onLockedClick,
}) => {
  const [playbackState, setPlaybackState] = useState<PlaybackState>(audioVoiceService.state);
  const [showTranscript, setShowTranscript] = useState<boolean>(false);

  useEffect(() => {
    const unsubscribe = audioVoiceService.subscribe((state) => {
      setPlaybackState(state);
    });
    return () => unsubscribe();
  }, []);

  const isCurrentActive = playbackState.activeProfileId === greeting.profileId;
  const isPlaying = isCurrentActive && playbackState.isPlaying;

  const handleToggle = () => {
    if (!isUnlocked && onLockedClick) {
      onLockedClick();
      return;
    }

    if (isPlaying) {
      audioVoiceService.stop();
    } else {
      audioVoiceService.playGreeting(
        greeting.profileId,
        greeting.transcript,
        greeting.durationSeconds || 18,
        gender
      );
    }
  };

  const formattedTime = isPlaying
    ? `0:${playbackState.currentTime.toString().padStart(2, "0")}`
    : `0:${(greeting.durationSeconds || 18).toString().padStart(2, "0")}`;

  return (
    <div className="bg-stone-50/80 border border-stone-200/90 rounded-xl p-3.5 sm:p-4 space-y-2.5 text-left transition-all">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2.5">
          <span className="p-1.5 rounded-lg bg-white text-stone-700 border border-stone-200">
            <Volume2 className={`w-4 h-4 ${isPlaying ? "text-emerald-600" : "text-stone-600"}`} />
          </span>
          <div>
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="font-serif font-semibold text-sm text-stone-900">
                Voice of the Chapter · {companionName}'s Greeting
              </span>
              <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.2 rounded-md bg-emerald-50 text-emerald-800 font-semibold border border-emerald-200">
                <Sparkles className="w-2.5 h-2.5 text-emerald-600" />
                <span>Verified Audio</span>
              </span>
            </div>
            <p className="text-[11px] text-stone-500">
              {accent ? `${accent} · ` : ""}Hear authentic warmth and cadence
            </p>
          </div>
        </div>

        <span className="font-mono text-xs font-semibold text-stone-700 bg-white px-2.5 py-1 rounded-lg border border-stone-200 tabular-nums">
          {formattedTime}
        </span>
      </div>

      {/* Interactive Play Bar & Equalizer */}
      <div className="flex items-center gap-3 bg-white border border-stone-200/80 rounded-xl p-2.5">
        <button
          type="button"
          onClick={handleToggle}
          className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
            isPlaying
              ? "bg-stone-900 text-amber-200 hover:bg-stone-800"
              : "bg-stone-900 hover:bg-stone-800 text-white"
          }`}
          title={isPlaying ? "Pause Greeting" : `Listen to ${companionName}`}
        >
          {isPlaying ? <Pause className="w-4 h-4 fill-amber-200" /> : <Play className="w-4 h-4 fill-white ml-0.5" />}
        </button>

        {/* Equalizer Waveform */}
        <div className="flex-1 flex items-center gap-1 sm:gap-1.5 h-8 px-2 overflow-hidden">
          {[40, 65, 85, 50, 95, 75, 45, 90, 60, 80, 55, 70, 90, 60, 45, 75].map((heightPct, idx) => {
            const activeHeight = isPlaying
              ? Math.max(20, Math.min(100, heightPct * ((idx % 3 === 0 ? 1.2 : 0.8) + Math.sin(Date.now() / 300 + idx) * 0.4)))
              : 28;
            const isPassed = isCurrentActive && (idx / 16) * 100 <= playbackState.progress;

            return (
              <span
                key={idx}
                className={`w-1 sm:w-1.5 rounded-full transition-all duration-150 ${
                  isPassed
                    ? "bg-stone-900"
                    : isPlaying
                    ? "bg-emerald-600"
                    : "bg-stone-200"
                }`}
                style={{
                  height: `${activeHeight}%`,
                }}
              />
            );
          })}
        </div>

        {/* Transcript Toggle Button */}
        <button
          type="button"
          onClick={() => setShowTranscript(!showTranscript)}
          className="px-2.5 py-1.5 rounded-lg border border-stone-200 bg-stone-50 hover:bg-stone-100 text-stone-700 text-[11px] font-semibold transition-colors cursor-pointer flex items-center gap-1 shrink-0"
          title="Toggle Written Transcript"
        >
          <FileText className="w-3.5 h-3.5 text-stone-500" />
          <span className="hidden sm:inline">Transcript</span>
          {showTranscript ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
        </button>
      </div>

      {/* Transcript Collapsible Drawer */}
      {showTranscript && (
        <div className="p-3 rounded-xl bg-white border border-stone-200/80 text-xs text-stone-800 italic leading-relaxed animate-fade-in font-serif">
          "{greeting.transcript}"
        </div>
      )}
    </div>
  );
};
