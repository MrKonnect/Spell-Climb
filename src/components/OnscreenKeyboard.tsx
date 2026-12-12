import React from 'react';
import { motion } from 'motion/react';
import { Delete, Volume2, Lightbulb, CheckCircle2, RotateCcw, Package, Sparkles } from 'lucide-react';

interface OnscreenKeyboardProps {
  onKeyPress: (char: string) => void;
  onBackspace: () => void;
  onClear: () => void;
  onSubmit: () => void;
  onHint: () => void;
  onPronounce: () => void;
  onSetAside?: () => void;
  onOpenStorage?: () => void;
  canSetAside?: boolean;
  setAsideWordPreview?: string;
  storedWordsCount?: number;
  disabled?: boolean;
  canSubmit?: boolean;
  hintsRemaining?: number;
  availableLetters?: string[]; // highlighting keys that are part of scrambled letters
  isSpeechEnabled?: boolean;
}

export const OnscreenKeyboard: React.FC<OnscreenKeyboardProps> = ({
  onKeyPress,
  onBackspace,
  onClear,
  onSubmit,
  onHint,
  onPronounce,
  onSetAside,
  onOpenStorage,
  canSetAside = false,
  setAsideWordPreview,
  storedWordsCount = 0,
  disabled = false,
  canSubmit = false,
  hintsRemaining = 3,
  availableLetters = [],
  isSpeechEnabled = false,
}) => {
  const row1 = ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'];
  const row2 = ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'];
  const row3 = ['Z', 'X', 'C', 'V', 'B', 'N', 'M'];

  const letterSet = new Set(availableLetters.map((l) => l.toUpperCase()));

  return (
    <div id="onscreen-keyboard" className="w-full max-w-xl mx-auto mt-2 px-1 sm:px-2 select-none">
      {/* Quick Action Bar above keyboard */}
      <div className="flex flex-wrap items-center justify-between gap-1.5 sm:gap-2 mb-2.5">
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            id="btn-keyboard-pronounce"
            onClick={onPronounce}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-2 bg-white hover:bg-sky-50 text-sky-900 border-2 border-sky-200 rounded-xl text-xs font-black transition-all shadow-[0_3px_0_#bae6fd] active:translate-y-0.5 active:shadow-none cursor-pointer"
            title={
              isSpeechEnabled
                ? 'Hear Tagalog pronunciation 🇵🇭'
                : 'Tagalog Speech is OFF (toggle ON in top bar to hear)'
            }
          >
            <Volume2 className="w-4 h-4 text-sky-600 animate-pulse" />
            <span className="hidden xs:inline">Pronounce 🇵🇭</span>
          </button>

          <button
            type="button"
            id="btn-keyboard-hint"
            onClick={onHint}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-2 bg-amber-100/90 hover:bg-amber-100 text-amber-950 border-2 border-amber-300 rounded-xl text-xs font-black transition-all shadow-[0_3px_0_#fcd34d] active:translate-y-0.5 active:shadow-none cursor-pointer"
            title="Get letter hint"
          >
            <Lightbulb className="w-4 h-4 text-amber-600" />
            <span>Hint ({hintsRemaining})</span>
          </button>

          {/* Storage Viewer Quick Button */}
          {onOpenStorage && (
            <button
              type="button"
              id="btn-keyboard-storage-open"
              onClick={onOpenStorage}
              className="flex items-center gap-1 px-2.5 py-2 bg-amber-50 hover:bg-amber-100 text-amber-950 border-2 border-amber-300 rounded-xl text-xs font-black transition-all shadow-[0_3px_0_#fcd34d] active:translate-y-0.5 active:shadow-none cursor-pointer"
              title="Open Set Aside Storage"
            >
              <Package className="w-3.5 h-3.5 text-amber-600" />
              <span>Storage</span>
              {storedWordsCount > 0 && (
                <span className="bg-amber-500 text-white text-[10px] px-1.5 py-0.2 rounded-full font-black">
                  {storedWordsCount}
                </span>
              )}
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {/* Tactical Set Aside Storage Button */}
          {onSetAside && (
            <button
              type="button"
              id="btn-keyboard-set-aside"
              onClick={onSetAside}
              disabled={disabled || !canSetAside}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                canSetAside
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white border-2 border-emerald-400 shadow-[0_3px_0_#059669] active:translate-y-0.5 active:shadow-none animate-bounce'
                  : 'bg-slate-100 text-slate-400 border-2 border-slate-200 cursor-not-allowed opacity-50'
              }`}
              title={
                canSetAside
                  ? `Tactical Play: "${setAsideWordPreview || 'word'}" recognized! Bank immediately or wait for auto-bank!`
                  : 'Valid 2 to 5-letter words (like ACT for CAT, UP for GO) are automatically banked!'
              }
            >
              <Package className="w-3.5 h-3.5" />
              <span>
                {setAsideWordPreview
                  ? `Bank (${setAsideWordPreview})`
                  : 'Auto-Bank 📦'}
              </span>
            </button>
          )}

          <button
            type="button"
            id="btn-keyboard-clear"
            onClick={onClear}
            className="flex items-center gap-1 px-2.5 py-2 bg-white hover:bg-slate-50 text-slate-700 border-2 border-slate-200 rounded-xl text-xs font-bold transition-all shadow-[0_3px_0_#cbd5e1] active:translate-y-0.5 active:shadow-none cursor-pointer"
            title="Clear all letters"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
            <span className="hidden xs:inline">Clear</span>
          </button>

          <button
            type="button"
            id="btn-keyboard-submit"
            onClick={onSubmit}
            disabled={disabled || (!canSubmit && !canSetAside)}
            className={`flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
              canSubmit
                ? 'bg-emerald-500 hover:bg-emerald-400 text-white border-2 border-emerald-400 shadow-[0_4px_0_#059669] active:translate-y-1 active:shadow-none animate-pulse'
                : canSetAside
                ? 'bg-amber-500 hover:bg-amber-400 text-white border-2 border-amber-400 shadow-[0_4px_0_#b45309] active:translate-y-1 active:shadow-none'
                : 'bg-slate-200 text-slate-400 border-2 border-slate-300 cursor-not-allowed opacity-60'
            }`}
            title={canSubmit ? 'Check target word to pass level' : canSetAside ? 'Bank word to Set Aside Storage' : 'Fill all slots or enter a tactical word'}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{canSubmit ? 'Check!' : canSetAside ? 'Bank Word' : 'Check!'}</span>
          </button>
        </div>
      </div>

      {/* Keyboard Grid */}
      <div className="bg-white/60 backdrop-blur-md p-2 sm:p-3.5 rounded-3xl border-4 border-white shadow-xl flex flex-col gap-1.5">
        {/* Row 1 */}
        <div className="flex justify-center gap-1 sm:gap-1.5">
          {row1.map((char) => {
            const isRelevant = letterSet.has(char);
            return (
              <motion.button
                key={char}
                id={`key-${char}`}
                type="button"
                disabled={disabled}
                onClick={() => onKeyPress(char)}
                whileTap={{ scale: 0.9 }}
                className={`flex-1 max-w-[42px] h-10 sm:h-12 rounded-xl font-black text-sm sm:text-base flex items-center justify-center transition-all ${
                  isRelevant
                    ? 'bg-amber-300 hover:bg-amber-200 text-amber-950 border-2 border-amber-400 shadow-[0_3px_0_#d97706] active:translate-y-0.5 active:shadow-none'
                    : 'bg-white hover:bg-sky-50 text-sky-950 border-2 border-sky-100 shadow-[0_3px_0_#e2e8f0] active:translate-y-0.5 active:shadow-none'
                }`}
              >
                {char}
              </motion.button>
            );
          })}
        </div>

        {/* Row 2 */}
        <div className="flex justify-center gap-1 sm:gap-1.5 px-2">
          {row2.map((char) => {
            const isRelevant = letterSet.has(char);
            return (
              <motion.button
                key={char}
                id={`key-${char}`}
                type="button"
                disabled={disabled}
                onClick={() => onKeyPress(char)}
                whileTap={{ scale: 0.9 }}
                className={`flex-1 max-w-[42px] h-10 sm:h-12 rounded-xl font-black text-sm sm:text-base flex items-center justify-center transition-all ${
                  isRelevant
                    ? 'bg-amber-300 hover:bg-amber-200 text-amber-950 border-2 border-amber-400 shadow-[0_3px_0_#d97706] active:translate-y-0.5 active:shadow-none'
                    : 'bg-white hover:bg-sky-50 text-sky-950 border-2 border-sky-100 shadow-[0_3px_0_#e2e8f0] active:translate-y-0.5 active:shadow-none'
                }`}
              >
                {char}
              </motion.button>
            );
          })}
        </div>

        {/* Row 3 with Backspace */}
        <div className="flex justify-center gap-1 sm:gap-1.5">
          <motion.button
            type="button"
            id="key-clear-short"
            disabled={disabled}
            onClick={onClear}
            whileTap={{ scale: 0.92 }}
            className="flex-[1.2] max-w-[50px] h-10 sm:h-12 rounded-xl font-black text-xs bg-slate-200 hover:bg-slate-300 text-slate-700 flex items-center justify-center border-2 border-slate-300 shadow-[0_3px_0_#94a3b8] active:translate-y-0.5 active:shadow-none cursor-pointer"
            title="Clear all"
          >
            CLR
          </motion.button>

          {row3.map((char) => {
            const isRelevant = letterSet.has(char);
            return (
              <motion.button
                key={char}
                id={`key-${char}`}
                type="button"
                disabled={disabled}
                onClick={() => onKeyPress(char)}
                whileTap={{ scale: 0.9 }}
                className={`flex-1 max-w-[42px] h-10 sm:h-12 rounded-xl font-black text-sm sm:text-base flex items-center justify-center transition-all ${
                  isRelevant
                    ? 'bg-amber-300 hover:bg-amber-200 text-amber-950 border-2 border-amber-400 shadow-[0_3px_0_#d97706] active:translate-y-0.5 active:shadow-none'
                    : 'bg-white hover:bg-sky-50 text-sky-950 border-2 border-sky-100 shadow-[0_3px_0_#e2e8f0] active:translate-y-0.5 active:shadow-none'
                }`}
              >
                {char}
              </motion.button>
            );
          })}

          <motion.button
            type="button"
            id="key-backspace"
            disabled={disabled}
            onClick={onBackspace}
            whileTap={{ scale: 0.92 }}
            className="flex-[1.5] max-w-[62px] h-10 sm:h-12 rounded-xl font-black text-sm bg-rose-500 hover:bg-rose-400 text-white flex items-center justify-center border-2 border-rose-400 shadow-[0_3px_0_#be123c] active:translate-y-0.5 active:shadow-none cursor-pointer"
            title="Delete letter"
          >
            <Delete className="w-5 h-5" />
          </motion.button>
        </div>
      </div>
    </div>
  );
};
