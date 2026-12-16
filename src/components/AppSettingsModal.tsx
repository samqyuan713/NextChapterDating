/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import {
  Settings,
  Smartphone,
  Heart,
  Download,
  Image as ImageIcon,
  CheckCircle2,
  X,
  Database,
  Server,
  UploadCloud,
  DownloadCloud,
  AlertTriangle,
  RefreshCw,
  Wifi,
  Globe2
} from "lucide-react";
import {
  getActiveServerBaseUrl,
  setActiveServerBaseUrl,
  checkServerHealth,
  PRIMARY_DEV_SERVER_URL,
  SHARED_PREVIEW_SERVER_URL
} from "../lib/api";

interface AppSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  accountEmail: string;
  onUploadToCloud: () => Promise<{ success: boolean; error?: string }>;
  onFetchFromCloud: () => Promise<{ success: boolean; source?: string; error?: string }>;
}

export const AppSettingsModal: React.FC<AppSettingsModalProps> = ({
  isOpen,
  onClose,
  accountEmail,
  onUploadToCloud,
  onFetchFromCloud,
}) => {
  const [currentServerHost, setCurrentServerHost] = useState<string>(() => getActiveServerBaseUrl());
  const [manualSyncStatus, setManualSyncStatus] = useState<string>("");
  const [manualSyncError, setManualSyncError] = useState<string>("");
  const [isManualSyncing, setIsManualSyncing] = useState<boolean>(false);
  const [serverDiagnostic, setServerDiagnostic] = useState<{
    reachable: boolean;
    status: number;
    message: string;
    latencyMs: number;
    url: string;
  } | null>(null);
  const [isTestingServer, setIsTestingServer] = useState<boolean>(false);
  const [customServerUrlInput, setCustomServerUrlInput] = useState<string>("");

  useEffect(() => {
    if (!isOpen) return;
    setCurrentServerHost(getActiveServerBaseUrl());
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-stone-950/50 backdrop-blur-xs animate-fade-in"
      onClick={onClose}
    >
      <div
        className="bg-[#F8F7F4] border border-stone-200/90 rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-scale-up text-left"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="bg-stone-900 text-white p-5 sm:p-6 flex items-start justify-between relative shrink-0 border-b border-stone-800">
          <div className="space-y-1.5 pr-8">
            <div className="flex items-center gap-2.5">
              <span className="p-1.5 rounded-xl bg-white/10 border border-white/15 text-stone-200">
                <Settings className="w-4 h-4 text-stone-200" />
              </span>
              <h2 className="font-serif font-bold text-xl sm:text-2xl text-white tracking-tight">
                App Settings
              </h2>
            </div>
            <p className="text-xs text-stone-300 leading-relaxed max-w-xl">
              Manage Cloud DB synchronization, backend server targets, and mobile launcher assets separately from your personal profile.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-all cursor-pointer shrink-0 border border-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
            title="Close App Settings"
            aria-label="Close App Settings"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-6">
          {/* Cloud Database & Mobile Cross-Device Alignment Panel */}
          <div id="cloud-sync-settings-panel" className="space-y-3">
            <h3 className="text-xs font-bold text-stone-700 uppercase tracking-widest flex items-center gap-1.5">
              <Database className="w-4 h-4 text-stone-600" />
              <span>Cloud Database & Mobile Cross-Device Sync</span>
            </h3>
            <div className="p-4 sm:p-5 rounded-2xl border border-stone-200/90 bg-white space-y-4 shadow-2xs">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-stone-900 flex items-center gap-1.5 flex-wrap">
                    <Server className="w-3.5 h-3.5 text-stone-600" />
                    <span>Connected Account:</span>
                    <span className="font-bold text-stone-900">{accountEmail}</span>
                  </p>
                  <p className="text-[11px] text-stone-600 mt-1 leading-relaxed">
                    Direct Cloud Synchronization via <strong className="text-stone-800">Firebase Cloud Firestore</strong> and <strong className="text-stone-800">Cloud SQL (PostgreSQL)</strong>. Works on mobile Android without requiring server container hosting or session cookies.
                  </p>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  {/* Upload to Cloud Button */}
                  <button
                    type="button"
                    disabled={isManualSyncing}
                    onClick={async () => {
                      try {
                        setIsManualSyncing(true);
                        setManualSyncStatus("Uploading profile to Cloud Database...");
                        setManualSyncError("");
                        const res = await onUploadToCloud();
                        if (res.success) {
                          setManualSyncStatus(`Profile saved directly to Firebase Cloud Firestore & Database (${new Date().toLocaleTimeString()})`);
                          setManualSyncError("");
                        } else {
                          setManualSyncStatus("");
                          setManualSyncError(`Upload failed: ${res.error || "Server unreachable"}. Edits remain safely saved on device.`);
                        }
                      } catch (e: any) {
                        setManualSyncStatus("");
                        setManualSyncError(`Upload error: ${e.message || "Network failure"}`);
                      } finally {
                        setIsManualSyncing(false);
                      }
                    }}
                    className="px-3.5 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 disabled:opacity-60 text-white font-semibold text-xs shadow-2xs transition-all flex items-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <UploadCloud className={`w-3.5 h-3.5 ${isManualSyncing ? "opacity-70" : ""}`} />
                    <span>{isManualSyncing ? "Saving..." : "Upload to Cloud DB"}</span>
                  </button>

                  {/* Download from Cloud Button */}
                  <button
                    type="button"
                    disabled={isManualSyncing}
                    onClick={async () => {
                      try {
                        setIsManualSyncing(true);
                        setManualSyncStatus("Downloading latest profile from Cloud Database...");
                        setManualSyncError("");
                        const res = await onFetchFromCloud();
                        if (res.success) {
                          setManualSyncStatus(`Downloaded latest profile from ${res.source || "Cloud Database"} (${new Date().toLocaleTimeString()})`);
                          setManualSyncError("");
                        } else {
                          setManualSyncStatus("");
                          setManualSyncError(`Download failed: ${res.error || "Could not reach database"}`);
                        }
                      } catch (e: any) {
                        setManualSyncStatus("");
                        setManualSyncError(`Download error: ${e.message || "Network failure"}`);
                      } finally {
                        setIsManualSyncing(false);
                      }
                    }}
                    className="px-3.5 py-2 rounded-xl bg-white border border-stone-200 hover:bg-stone-50 disabled:opacity-60 text-stone-800 font-semibold text-xs shadow-2xs transition-all flex items-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <DownloadCloud className={`w-3.5 h-3.5 text-stone-600 ${isManualSyncing ? "opacity-70" : ""}`} />
                    <span>Fetch from Cloud DB</span>
                  </button>
                </div>
              </div>

              {/* Sync Success Feedback */}
              {manualSyncStatus && (
                <div className="text-xs text-emerald-900 font-medium bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-xl flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{manualSyncStatus}</span>
                </div>
              )}

              {/* Sync Error Feedback */}
              {manualSyncError && (
                <div className="text-xs text-rose-900 font-medium bg-rose-50 border border-rose-200 px-3 py-2 rounded-xl flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold">Sync Notice:</p>
                    <p className="text-[11px] text-rose-800 mt-0.5">{manualSyncError}</p>
                    <p className="text-[10px] text-rose-700 mt-1">Tip: Run the "Test Connection" tool below to check if your mobile device can reach the backend server.</p>
                  </div>
                </div>
              )}

              {/* Live Server Diagnostic & Ping Test */}
              <div className="pt-3 border-t border-stone-100">
                <div className="flex items-center justify-between gap-2 flex-wrap mb-2.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-stone-700 flex items-center gap-1.5">
                    <Server className="w-3.5 h-3.5 text-stone-500" />
                    <span>Active Host:</span>
                    <span className="font-mono text-[10px] lowercase text-stone-700 bg-stone-100 px-2 py-0.5 rounded-md truncate max-w-[200px] sm:max-w-none tabular-nums">
                      {currentServerHost}
                    </span>
                  </span>

                  <button
                    type="button"
                    disabled={isTestingServer}
                    onClick={async () => {
                      setIsTestingServer(true);
                      const res = await checkServerHealth(currentServerHost);
                      setServerDiagnostic(res);
                      setIsTestingServer(false);
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-stone-900 hover:bg-stone-800 text-white text-[11px] font-semibold flex items-center gap-1.5 cursor-pointer transition-all shadow-2xs"
                  >
                    <RefreshCw className={`w-3 h-3 ${isTestingServer ? "animate-spin" : ""}`} />
                    <span>{isTestingServer ? "Testing..." : "Test Connection"}</span>
                  </button>
                </div>

                {serverDiagnostic && (
                  <div className={`p-3 rounded-xl border text-xs mb-3 ${
                    serverDiagnostic.reachable
                      ? "bg-emerald-50 border-emerald-200 text-emerald-950"
                      : "bg-amber-50 border-amber-200 text-amber-950"
                  }`}>
                    <div className="flex items-start gap-2">
                      {serverDiagnostic.reachable ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      ) : (
                        <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      )}
                      <div>
                        <p className="font-bold tabular-nums">
                          {serverDiagnostic.reachable ? "Server Reachable (HTTP 200 OK)" : `Connection Result: HTTP ${serverDiagnostic.status || "0"} (${serverDiagnostic.latencyMs}ms)`}
                        </p>
                        <p className="text-[11px] mt-0.5 leading-relaxed">{serverDiagnostic.message}</p>
                        {serverDiagnostic.status === 404 && (
                          <p className="text-[10px] text-rose-700 font-semibold mt-1">
                            Cause: The Cloud Run shared preview URL is not currently deployed. In AI Studio, open the top menu and select "Share" or "Deploy" to publish the container.
                          </p>
                        )}
                        {serverDiagnostic.status === 302 && (
                          <p className="text-[10px] text-amber-800 font-semibold mt-1">
                            Cause: The ais-dev server requires Google login cookies. Standalone mobile APKs cannot authenticate to ais-dev. Deploy to Shared Preview (ais-pre) or enter a custom backend URL below.
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-600 mb-1.5">
                  Select or Configure Backend Server Target
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveServerBaseUrl(PRIMARY_DEV_SERVER_URL);
                      setCurrentServerHost(PRIMARY_DEV_SERVER_URL);
                      setServerDiagnostic(null);
                      setManualSyncStatus("Server target set to Development Server.");
                      setManualSyncError("");
                    }}
                    className={`p-2.5 rounded-xl border text-left text-xs transition-all cursor-pointer ${
                      currentServerHost === PRIMARY_DEV_SERVER_URL
                        ? "bg-stone-900 border-stone-900 text-white font-medium shadow-2xs"
                        : "bg-stone-50/70 border-stone-200 text-stone-800 hover:bg-stone-100/70"
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-semibold">
                      <Wifi className={`w-3.5 h-3.5 ${currentServerHost === PRIMARY_DEV_SERVER_URL ? "text-emerald-400" : "text-stone-500"}`} />
                      <span>Development Container (ais-dev)</span>
                    </div>
                    <p className={`text-[10px] mt-0.5 truncate font-mono ${currentServerHost === PRIMARY_DEV_SERVER_URL ? "text-stone-300" : "text-stone-500"}`}>
                      {PRIMARY_DEV_SERVER_URL}
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveServerBaseUrl(SHARED_PREVIEW_SERVER_URL);
                      setCurrentServerHost(SHARED_PREVIEW_SERVER_URL);
                      setServerDiagnostic(null);
                      setManualSyncStatus("Server target set to Production/Shared Preview Server.");
                      setManualSyncError("");
                    }}
                    className={`p-2.5 rounded-xl border text-left text-xs transition-all cursor-pointer ${
                      currentServerHost === SHARED_PREVIEW_SERVER_URL
                        ? "bg-stone-900 border-stone-900 text-white font-medium shadow-2xs"
                        : "bg-stone-50/70 border-stone-200 text-stone-800 hover:bg-stone-100/70"
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-semibold">
                      <Globe2 className={`w-3.5 h-3.5 ${currentServerHost === SHARED_PREVIEW_SERVER_URL ? "text-emerald-400" : "text-stone-500"}`} />
                      <span>Shared Preview Server (ais-pre)</span>
                    </div>
                    <p className={`text-[10px] mt-0.5 truncate font-mono ${currentServerHost === SHARED_PREVIEW_SERVER_URL ? "text-stone-300" : "text-stone-500"}`}>
                      {SHARED_PREVIEW_SERVER_URL}
                    </p>
                  </button>
                </div>

                {/* Custom Server URL Input */}
                <div className="mt-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                  <input
                    type="text"
                    value={customServerUrlInput}
                    onChange={(e) => setCustomServerUrlInput(e.target.value)}
                    placeholder="Or enter custom URL (e.g. https://... or http://192.168.1.x:3000)"
                    className="flex-1 min-w-0 text-xs px-3 py-2 rounded-xl border border-stone-200 bg-stone-50/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-stone-900/10 focus:border-stone-400 font-mono text-stone-900 placeholder:text-stone-400 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (customServerUrlInput && customServerUrlInput.trim() !== "") {
                        const clean = customServerUrlInput.trim();
                        setActiveServerBaseUrl(clean);
                        setCurrentServerHost(clean);
                        setServerDiagnostic(null);
                        setManualSyncStatus(`Configured custom server target: ${clean}`);
                        setManualSyncError("");
                      }
                    }}
                    className="px-3.5 py-2 bg-stone-900 hover:bg-stone-800 text-white font-semibold text-xs rounded-xl transition-all cursor-pointer shrink-0 text-center"
                  >
                    Apply Target
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Mobile APK App Icon & Branding Panel */}
          <div id="mobile-app-icon-panel" className="pt-4 border-t border-stone-200/80 space-y-3">
            <h3 className="text-xs font-bold text-stone-700 uppercase tracking-widest flex items-center gap-2 flex-wrap">
              <Smartphone className="w-4 h-4 text-rose-600" />
              <span>Mobile APK App Launcher Icon</span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[10px] font-semibold">
                Installed on mobile
              </span>
            </h3>

            <div className="p-4 sm:p-5 rounded-2xl border border-stone-200/90 bg-white space-y-4 shadow-2xs">
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
                {/* Left: Icon previews */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4 w-full md:w-auto">
                  <div className="flex items-center gap-3 shrink-0">
                    {/* Squircle Preview */}
                    <div className="flex flex-col items-center gap-1.5">
                      <div className="w-14 h-14 sm:w-18 sm:h-18 rounded-2xl p-1 bg-white border border-stone-200 shadow-sm relative group overflow-hidden">
                        <img
                          src="/app-icon.png"
                          alt="Next Chapter Mobile App Launcher Icon"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover rounded-xl transition-transform duration-300 group-hover:scale-105"
                        />
                        <span
                          className="absolute bottom-1 right-1 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white"
                          title="Active in Android Manifest"
                        />
                      </div>
                      <span className="text-[10px] font-semibold text-stone-600">Squircle Tile</span>
                    </div>

                    {/* Circular Adaptive Preview */}
                    <div className="flex flex-col items-center gap-1.5">
                      <div className="w-14 h-14 sm:w-18 sm:h-18 rounded-full p-1 bg-white border border-stone-200 shadow-sm relative group overflow-hidden">
                        <img
                          src="/app-icon.png"
                          alt="Next Chapter Mobile Round Launcher Icon"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover rounded-full transition-transform duration-300 group-hover:scale-105"
                        />
                      </div>
                      <span className="text-[10px] font-semibold text-stone-600">Round Mask</span>
                    </div>
                  </div>

                  {/* Details */}
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-stone-900">
                      <Heart className="w-4 h-4 text-rose-500 fill-rose-100 shrink-0" />
                      <span>Luminous Pink Heart Icon</span>
                    </div>
                    <p className="text-[11px] text-stone-600 leading-relaxed max-w-sm">
                      Crafted with the glowing 3D sculpted pink heart inspired by the Next Chapter homepage emblem. Harmonized with a clean ceramic studio palette.
                    </p>
                    <div className="flex items-center gap-2 pt-1 flex-wrap">
                      <span className="px-2 py-0.5 rounded-md bg-stone-100 border border-stone-200 text-stone-700 text-[10px] font-semibold tabular-nums">
                        5 Density Mipmaps
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-rose-50 border border-rose-200 text-rose-800 text-[10px] font-semibold tabular-nums">
                        Adaptive Icon API 26+
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right: Actions */}
                <div className="flex flex-row md:flex-col gap-2 shrink-0 w-full md:w-auto">
                  <a
                    href="/app-icon.png"
                    download="next-chapter-app-icon.png"
                    className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs shadow-2xs transition-all flex items-center justify-center gap-1.5 cursor-pointer flex-1 md:flex-initial"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download Icon (PNG)</span>
                  </a>
                  <a
                    href="/favicon.png"
                    download="favicon.png"
                    className="px-3.5 py-2 rounded-xl bg-white border border-stone-200 hover:bg-stone-50 text-stone-800 font-semibold text-xs shadow-2xs transition-all flex items-center justify-center gap-1.5 cursor-pointer flex-1 md:flex-initial"
                  >
                    <ImageIcon className="w-3.5 h-3.5 text-stone-600" />
                    <span>Web Favicon</span>
                  </a>
                </div>
              </div>

              <div className="pt-2.5 border-t border-stone-100 text-[11px] text-stone-600 flex items-center justify-between flex-wrap gap-2">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>
                    Configured in <code className="break-all font-mono text-[10px] bg-stone-100 px-1.5 py-0.5 rounded">android/app/src/main/res/mipmap-*/</code> for instant APK generation.
                  </span>
                </span>
                <span className="text-[10px] text-stone-500 font-medium">
                  Package: <code className="font-mono">com.nextchapter.dating</code>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
