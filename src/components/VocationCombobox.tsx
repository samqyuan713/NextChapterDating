import React, { useState, useRef, useEffect } from "react";
import { ChevronDown, Check, X } from "lucide-react";

interface VocationComboboxProps {
  value: string;
  onChange: (value: string) => void;
  presets: string[];
  placeholder?: string;
}

export const VocationCombobox: React.FC<VocationComboboxProps> = ({
  value,
  onChange,
  presets,
  placeholder = "Type your vocation or choose from presets..."
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isFiltering, setIsFiltering] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState<number>(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setIsFiltering(false);
        setHighlightedIndex(-1);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const query = value.trim().toLowerCase();
  const filteredPresets = isFiltering && query
    ? presets.filter((preset) => preset.toLowerCase().includes(query))
    : presets;

  const isExactPreset = presets.some((p) => p.toLowerCase() === query);

  const handleSelectPreset = (preset: string) => {
    onChange(preset);
    setIsOpen(false);
    setIsFiltering(false);
    setHighlightedIndex(-1);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange("");
    setIsOpen(true);
    setIsFiltering(false);
    setHighlightedIndex(-1);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      setIsOpen(true);
      setIsFiltering(false);
      return;
    }

    if (!isOpen) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightedIndex((prev) =>
        filteredPresets.length === 0 ? -1 : (prev + 1) % filteredPresets.length
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightedIndex((prev) =>
        filteredPresets.length === 0
          ? -1
          : prev <= 0
            ? filteredPresets.length - 1
            : prev - 1
      );
    } else if (e.key === "Enter") {
      if (highlightedIndex >= 0 && highlightedIndex < filteredPresets.length) {
        e.preventDefault();
        handleSelectPreset(filteredPresets[highlightedIndex]);
      } else {
        setIsOpen(false);
        setIsFiltering(false);
      }
    } else if (e.key === "Escape") {
      setIsOpen(false);
      setIsFiltering(false);
      setHighlightedIndex(-1);
    }
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <div className="relative flex items-center">
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-expanded={isOpen}
          aria-autocomplete="list"
          value={value}
          onFocus={() => {
            setIsOpen(true);
            setIsFiltering(false);
          }}
          onChange={(e) => {
            onChange(e.target.value);
            setIsOpen(true);
            setIsFiltering(true);
            setHighlightedIndex(-1);
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="w-full bg-amber-50/40 border border-amber-100 rounded-xl pl-3 pr-16 py-2.5 text-amber-900 placeholder:text-amber-600/60 focus:outline-none focus:ring-1 focus:ring-amber-300 focus:bg-white text-xs font-medium transition-all"
        />
        <div className="absolute right-1.5 flex items-center gap-0.5">
          {value && (
            <button
              type="button"
              onClick={handleClear}
              aria-label="Clear vocation"
              title="Clear text"
              className="p-1.5 rounded-lg text-amber-600 hover:text-amber-900 hover:bg-amber-100/70 transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              const nextOpen = !isOpen;
              setIsOpen(nextOpen);
              setIsFiltering(false);
              setHighlightedIndex(-1);
              if (nextOpen) {
                inputRef.current?.focus();
              }
            }}
            aria-label="Toggle vocation presets"
            title="Browse preset vocations"
            className="p-1.5 rounded-lg text-amber-700 hover:text-amber-950 hover:bg-amber-100/70 transition-colors cursor-pointer"
          >
            <ChevronDown
              className={`w-4 h-4 transition-transform duration-150 ${isOpen ? "rotate-180" : ""}`}
            />
          </button>
        </div>
      </div>

      {isOpen && (
        <div
          role="listbox"
          className="absolute z-30 left-0 right-0 mt-1.5 bg-white border border-amber-200 rounded-xl shadow-lg max-h-60 overflow-y-auto py-1"
        >
          {query && !isExactPreset && (
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                setIsFiltering(false);
              }}
              className="w-full text-left px-3 py-2 text-xs font-semibold text-amber-950 bg-amber-50/80 hover:bg-amber-100/70 border-b border-amber-100 flex items-center justify-between gap-2 cursor-pointer"
            >
              <span className="truncate">Use custom: &ldquo;{value.trim()}&rdquo;</span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 shrink-0">
                Keep
              </span>
            </button>
          )}

          {filteredPresets.length > 0 ? (
            filteredPresets.map((preset, idx) => {
              const isSelected = preset === value;
              const isHighlighted = idx === highlightedIndex;
              return (
                <button
                  key={preset}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    handleSelectPreset(preset);
                  }}
                  className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                    isHighlighted
                      ? "bg-amber-100 text-amber-950 font-semibold"
                      : isSelected
                        ? "bg-amber-50 text-amber-950 font-semibold"
                        : "text-amber-900 hover:bg-amber-50/80 font-medium"
                  }`}
                >
                  <span className="truncate">{preset}</span>
                  {isSelected && <Check className="w-3.5 h-3.5 text-amber-700 shrink-0" />}
                </button>
              );
            })
          ) : (
            <div className="px-3 py-2.5 text-xs text-amber-700 italic">
              No matching presets — press Enter or click outside to keep your custom entry.
            </div>
          )}
        </div>
      )}
    </div>
  );
};
