/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from "react";
import {
  Settings,
  Smartphone,
  Heart,
  Download,
  Image as ImageIcon,
  CheckCircle2,
  X
} from "lucide-react";

interface AppSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AppSettingsModal: React.FC<AppSettingsModalProps> = ({
  isOpen,
  onClose,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-amber-950/50 backdrop-blur-xs animate-fade-in"
      onClick={onClose}
    >
      <div
        className="bg-[#FAF8F5] border-2 border-amber-200/90 rounded-3xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-scale-up text-left"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-amber-900 via-amber-950 to-stone-900 text-white p-5 sm:p-6 flex items-start justify-between relative shrink-0">
          <div className="space-y-1.5 pr-8">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-300">
                <Settings className="w-5 h-5 text-amber-300" />
              </span>
              <h2 className="font-serif font-bold text-xl sm:text-2xl text-amber-100">
                App Settings
              </h2>
            </div>
            <p className="text-xs text-amber-200/80 leading-relaxed max-w-xl">
              Manage application branding, mobile launcher assets, and device packaging details separately from your personal profile.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-all cursor-pointer shrink-0 border border-white/10"
            title="Close App Settings"
            aria-label="Close App Settings"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5">
          {/* Mobile APK App Icon & Branding Panel */}
          <div id="mobile-app-icon-panel" className="space-y-3">
            <h3 className="text-xs font-bold text-amber-900 uppercase tracking-widest flex items-center gap-1.5 flex-wrap">
              <Smartphone className="w-4 h-4 text-rose-500" />
              <span>Mobile APK App Launcher Icon</span>
              <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 text-[10px] font-semibold lowercase">
                installed on mobile
              </span>
            </h3>

            <div className="p-4 sm:p-5 rounded-2xl border border-rose-200/80 bg-gradient-to-br from-rose-50/40 via-white to-amber-50/40 space-y-4">
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
                {/* Left: Icon previews */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4 w-full md:w-auto">
                  <div className="flex items-center gap-3 shrink-0">
                    {/* Squircle Preview */}
                    <div className="flex flex-col items-center gap-1.5">
                      <div className="w-14 h-14 sm:w-18 sm:h-18 rounded-2xl p-1 bg-white border border-rose-200 shadow-md relative group overflow-hidden">
                        <img
                          src="/app-icon.png"
                          alt="Next Chapter Mobile App Launcher Icon"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover rounded-xl transition-transform duration-300 group-hover:scale-105"
                        />
                        <span
                          className="absolute bottom-1 right-1 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white ring-1 ring-emerald-300"
                          title="Active in Android Manifest"
                        />
                      </div>
                      <span className="text-[10px] font-bold text-amber-900">Squircle Tile</span>
                    </div>

                    {/* Circular Adaptive Preview */}
                    <div className="flex flex-col items-center gap-1.5">
                      <div className="w-14 h-14 sm:w-18 sm:h-18 rounded-full p-1 bg-white border border-rose-200 shadow-md relative group overflow-hidden">
                        <img
                          src="/app-icon.png"
                          alt="Next Chapter Mobile Round Launcher Icon"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover rounded-full transition-transform duration-300 group-hover:scale-105"
                        />
                      </div>
                      <span className="text-[10px] font-bold text-amber-900">Round Mask</span>
                    </div>
                  </div>

                  {/* Details */}
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-amber-950">
                      <Heart className="w-4 h-4 text-rose-500 fill-rose-100 shrink-0" />
                      <span>Luminous Pink Heart Icon</span>
                    </div>
                    <p className="text-[11px] text-amber-800 leading-relaxed max-w-sm">
                      Crafted with the glowing 3D sculpted pink heart inspired by the Next Chapter homepage emblem. Harmonized with a warm rose-cream ceramic palette.
                    </p>
                    <div className="flex items-center gap-2 pt-1 flex-wrap">
                      <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 text-[10px] font-semibold">
                        ✓ 5 Density Mipmaps
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-rose-100 text-rose-900 text-[10px] font-semibold">
                        ✓ Adaptive Icon API 26+
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right: Actions */}
                <div className="flex flex-row md:flex-col gap-2 shrink-0 w-full md:w-auto">
                  <a
                    href="/app-icon.png"
                    download="next-chapter-app-icon.png"
                    className="px-3 py-2 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-bold text-xs shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer flex-1 md:flex-initial"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download Icon (PNG)</span>
                  </a>
                  <a
                    href="/favicon.png"
                    download="favicon.png"
                    className="px-3 py-2 rounded-xl bg-white border border-amber-200 hover:bg-amber-50 text-amber-900 font-bold text-xs shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer flex-1 md:flex-initial"
                  >
                    <ImageIcon className="w-3.5 h-3.5 text-amber-700" />
                    <span>Web Favicon</span>
                  </a>
                </div>
              </div>

              <div className="pt-2 border-t border-rose-100 text-[11px] text-amber-700 flex items-center justify-between flex-wrap gap-2">
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>
                    Configured in <code className="break-all font-mono text-[10px]">android/app/src/main/res/mipmap-*/</code> for instant APK generation.
                  </span>
                </span>
                <span className="text-[10px] text-amber-600 font-medium">
                  Package: <code>com.nextchapter.dating</code>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
