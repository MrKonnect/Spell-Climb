import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Package,
  Sparkles,
  Volume2,
  Trash2,
  CheckCircle2,
  Search,
  Compass,
  Lightbulb,
  Award,
  Zap,
} from 'lucide-react';
import { StoredWordItem } from '../types';
import { TWO_LETTER_TACTICAL_WORDS } from '../data/tacticalDictionary';
import { speakWord } from '../utils/audio';

interface SetAsideStorageModalProps {
  isOpen: boolean;
  onClose: () => void;
  storedWords: StoredWordItem[];
  onRemoveWord: (word: string) => void;
  onClearAll: () => void;
}

export const SetAsideStorageModal: React.FC<SetAsideStorageModalProps> = ({
  isOpen,
  onClose,
  storedWords,
  onRemoveWord,
  onClearAll,
}) => {
  const [activeTab, setActiveTab] = useState<
    'all' | 'two_letter' | 'three_letter' | 'four_letter' | 'five_letter' | 'guide'
  >('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);

  if (!isOpen) return null;

  // Counts by length
  const count2L = storedWords.filter((w) => w.length === 2).length;
  const count3L = storedWords.filter((w) => w.length === 3).length;
  const count4L = storedWords.filter((w) => w.length === 4).length;
  const count5L = storedWords.filter((w) => w.length === 5).length;

  // Filtered words
  const filteredWords = storedWords.filter((item) => {
    if (activeTab === 'two_letter' && item.length !== 2) return false;
    if (activeTab === 'three_letter' && item.length !== 3) return false;
    if (activeTab === 'four_letter' && item.length !== 4) return false;
    if (activeTab === 'five_letter' && item.length !== 5) return false;

    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      item.word.toLowerCase().includes(q) ||
      item.clue.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q)
    );
  });

  const twoLetterDiscoveredSet = new Set(
    storedWords.filter((w) => w.length === 2).map((w) => w.word.toUpperCase())
  );

  const allTwoLetterList = Object.values(TWO_LETTER_TACTICAL_WORDS);
  const totalSimplest = allTwoLetterList.length;
  const discoveredTwoLetterCount = twoLetterDiscoveredSet.size;
  const totalBonusPoints = storedWords.reduce((acc, curr) => acc + (curr.bonusPoints || 15), 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-sm overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 15 }}
        transition={{ duration: 0.22, ease: 'easeOut' }}
        className="w-full max-w-2xl bg-gradient-to-b from-amber-50 via-sky-50/80 to-white rounded-3xl border-4 border-amber-300 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Modal Top Header */}
        <div className="relative px-5 py-4 bg-gradient-to-r from-amber-500 via-amber-600 to-orange-500 text-white border-b-4 border-amber-600 shadow-md">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-2xl shadow-inner border border-white/30">
                📦
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg sm:text-xl font-black tracking-tight text-white drop-shadow-xs">
                    Set Aside Storage
                  </h2>
                  <span className="text-[10px] font-black uppercase tracking-wider bg-white/20 text-white px-2 py-0.5 rounded-full border border-white/30">
                    2 to 5-Letter Vault
                  </span>
                </div>
                <p className="text-xs text-amber-100 font-medium">
                  All valid English words from 2 to 5 letters automatically banked!
                </p>
              </div>
            </div>

            <button
              type="button"
              id="btn-close-set-aside-storage"
              onClick={onClose}
              className="w-9 h-9 rounded-xl bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition-all cursor-pointer border border-white/30"
              title="Close Storage"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Tactical Summary Stats Strip */}
          <div className="mt-3 grid grid-cols-4 gap-1.5 sm:gap-2 bg-amber-950/25 rounded-2xl p-2.5 border border-amber-400/30 text-center">
            <div>
              <div className="text-[9px] uppercase font-black text-amber-200 flex items-center justify-center gap-1">
                <Package className="w-3 h-3 text-amber-300" />
                <span>Total Words</span>
              </div>
              <div className="text-sm sm:text-base font-black text-white">
                {storedWords.length}
              </div>
            </div>

            <div>
              <div className="text-[9px] uppercase font-black text-amber-200 flex items-center justify-center gap-1">
                <Sparkles className="w-3 h-3 text-yellow-300" />
                <span>2L & 3L</span>
              </div>
              <div className="text-sm sm:text-base font-black text-white">
                {count2L} <span className="text-xs font-normal text-amber-300">/</span> {count3L}
              </div>
            </div>

            <div>
              <div className="text-[9px] uppercase font-black text-amber-200 flex items-center justify-center gap-1">
                <Award className="w-3 h-3 text-orange-300" />
                <span>4L & 5L</span>
              </div>
              <div className="text-sm sm:text-base font-black text-white">
                {count4L} <span className="text-xs font-normal text-amber-300">/</span> {count5L}
              </div>
            </div>

            <div>
              <div className="text-[9px] uppercase font-black text-amber-200 flex items-center justify-center gap-1">
                <Zap className="w-3 h-3 text-emerald-300" />
                <span>Bonus Pts</span>
              </div>
              <div className="text-sm sm:text-base font-black text-emerald-200">
                +{totalBonusPoints}
              </div>
            </div>
          </div>
        </div>

        {/* Tactical Sense Banner */}
        <div className="bg-amber-100/80 border-b border-amber-200/80 px-4 py-2 flex items-center justify-between text-xs text-amber-950 font-semibold gap-2">
          <div className="flex items-center gap-2">
            <Lightbulb className="w-4 h-4 text-amber-700 shrink-0" />
            <span>
              <strong className="font-extrabold text-amber-900">Auto-Bank Active:</strong> Spell words like ACT for CAT, UP for GO, or PLAN for PLANT — they are saved automatically!
            </span>
          </div>
          <span className="hidden sm:inline text-[11px] bg-amber-200/90 text-amber-900 px-2 py-0.5 rounded-full font-bold">
            Up to +35 pts
          </span>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center justify-between px-4 pt-3 pb-1 gap-2 border-b border-sky-100">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full">
            <button
              type="button"
              onClick={() => setActiveTab('all')}
              className={`px-2.5 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1 whitespace-nowrap ${
                activeTab === 'all'
                  ? 'bg-amber-500 text-white shadow-xs'
                  : 'bg-white hover:bg-amber-50 text-slate-700 border border-slate-200'
              }`}
            >
              <Package className="w-3.5 h-3.5" />
              <span>All ({storedWords.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('two_letter')}
              className={`px-2.5 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1 whitespace-nowrap ${
                activeTab === 'two_letter'
                  ? 'bg-amber-500 text-white shadow-xs'
                  : 'bg-white hover:bg-amber-50 text-slate-700 border border-slate-200'
              }`}
            >
              <span>2L ({count2L})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('three_letter')}
              className={`px-2.5 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1 whitespace-nowrap ${
                activeTab === 'three_letter'
                  ? 'bg-amber-500 text-white shadow-xs'
                  : 'bg-white hover:bg-amber-50 text-slate-700 border border-slate-200'
              }`}
            >
              <span>3L ({count3L})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('four_letter')}
              className={`px-2.5 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1 whitespace-nowrap ${
                activeTab === 'four_letter'
                  ? 'bg-amber-500 text-white shadow-xs'
                  : 'bg-white hover:bg-amber-50 text-slate-700 border border-slate-200'
              }`}
            >
              <span>4L ({count4L})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('five_letter')}
              className={`px-2.5 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1 whitespace-nowrap ${
                activeTab === 'five_letter'
                  ? 'bg-amber-500 text-white shadow-xs'
                  : 'bg-white hover:bg-amber-50 text-slate-700 border border-slate-200'
              }`}
            >
              <span>5L ({count5L})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('guide')}
              className={`px-2.5 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1 whitespace-nowrap ${
                activeTab === 'guide'
                  ? 'bg-amber-500 text-white shadow-xs'
                  : 'bg-white hover:bg-amber-50 text-slate-700 border border-slate-200'
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Guide ({discoveredTwoLetterCount}/{totalSimplest})</span>
            </button>
          </div>

          {/* Clear Storage option */}
          {storedWords.length > 0 && activeTab !== 'guide' && (
            <div className="shrink-0">
              {confirmClear ? (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      onClearAll();
                      setConfirmClear(false);
                    }}
                    className="px-2 py-1 bg-rose-600 text-white text-[10px] font-black rounded-lg hover:bg-rose-700 transition-all cursor-pointer"
                  >
                    Confirm Clear
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="px-2 py-1 bg-slate-200 text-slate-700 text-[10px] font-bold rounded-lg cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-all cursor-pointer"
                  title="Clear all stored words"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          )}
        </div>

        {/* Search filter for words list */}
        {activeTab !== 'guide' && storedWords.length > 3 && (
          <div className="px-4 pt-2.5">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search banked words or meanings..."
                className="w-full pl-9 pr-3 py-1.5 bg-white border-2 border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-amber-400"
              />
            </div>
          </div>
        )}

        {/* Modal Body Content */}
        <div className="p-4 overflow-y-auto flex-1 space-y-3">
          {activeTab === 'guide' ? (
            /* Tactical 2-Letter Field Guide Checklist */
            <div className="space-y-3">
              <div className="bg-amber-50 border-2 border-amber-200 rounded-2xl p-3 text-xs text-amber-950">
                <h3 className="font-extrabold text-amber-900 text-sm flex items-center gap-1.5 mb-1">
                  <Compass className="w-4 h-4 text-amber-600" />
                  Tactical 2-Letter Field Guide
                </h3>
                <p className="text-amber-800">
                  Two-letter words are the simplest to spot in scrambled letters! You can also spell any 3, 4, or 5-letter word (like ACT for CAT, PLAN for PLANT) and they will be automatically saved!
                </p>
                <div className="mt-2 flex items-center gap-2">
                  <div className="w-full bg-amber-200 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-amber-600 h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.round((discoveredTwoLetterCount / totalSimplest) * 100)}%`,
                      }}
                    />
                  </div>
                  <span className="text-[11px] font-black text-amber-900 whitespace-nowrap">
                    {Math.round((discoveredTwoLetterCount / totalSimplest) * 100)}% Found
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {allTwoLetterList.map((item) => {
                  const isFound = twoLetterDiscoveredSet.has(item.word);
                  return (
                    <div
                      key={item.word}
                      className={`p-2.5 rounded-2xl border-2 transition-all flex flex-col justify-between ${
                        isFound
                          ? 'bg-emerald-50/90 border-emerald-300 shadow-xs'
                          : 'bg-white border-slate-200 opacity-75 hover:opacity-100'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-1.5">
                          <span className="text-base">{item.emoji}</span>
                          <span
                            className={`text-base font-black tracking-wider ${
                              isFound ? 'text-emerald-950' : 'text-slate-800'
                            }`}
                          >
                            {item.word}
                          </span>
                        </div>
                        {isFound ? (
                          <span className="flex items-center gap-0.5 text-[10px] font-black text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded-md">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            Stored
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded-md">
                            +15 pts
                          </span>
                        )}
                      </div>

                      <p className="text-[11px] text-slate-600 line-clamp-2 leading-snug">
                        {item.clue}
                      </p>

                      <div className="mt-2 flex items-center justify-between pt-1 border-t border-slate-100 text-[10px]">
                        <span className="text-slate-500 font-semibold">{item.category}</span>
                        <button
                          type="button"
                          onClick={() => speakWord(item.word, false)}
                          className="text-sky-600 hover:text-sky-800 p-0.5"
                          title="Hear word"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : filteredWords.length === 0 ? (
            /* Empty state */
            <div className="text-center py-10 px-4 bg-white/70 border-2 border-dashed border-amber-200 rounded-3xl">
              <div className="w-16 h-16 mx-auto mb-3 rounded-2xl bg-amber-100 flex items-center justify-center text-3xl">
                📦
              </div>
              <h3 className="text-base font-black text-slate-800 mb-1">
                {searchQuery ? 'No matching stored words' : 'Your Set Aside Storage is Empty'}
              </h3>
              <p className="text-xs text-slate-600 max-w-sm mx-auto leading-relaxed mb-4">
                {searchQuery
                  ? 'Try searching for another letter or word.'
                  : 'While climbing, spell ANY correct 2, 3, 4, or 5-letter word (like ACT for CAT, UP for GO, PLAN for PLANT) — they are saved automatically without clicking anything!'}
              </p>
              {!searchQuery && (
                <button
                  type="button"
                  onClick={() => setActiveTab('guide')}
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-white rounded-xl text-xs font-black shadow-xs transition-all cursor-pointer inline-flex items-center gap-1.5"
                >
                  <Compass className="w-4 h-4" />
                  <span>View 2-Letter Field Guide</span>
                </button>
              )}
            </div>
          ) : (
            /* Words Grid */
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <AnimatePresence>
                {filteredWords.map((item) => (
                  <motion.div
                    key={item.word}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="p-3 bg-white rounded-2xl border-2 border-amber-200/80 shadow-xs flex flex-col justify-between hover:border-amber-400 transition-all"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center gap-2">
                          <span className="text-xl">{item.emoji || '📦'}</span>
                          <div>
                            <span className="text-base font-black tracking-wider text-slate-900">
                              {item.word}
                            </span>
                            <span className="ml-1.5 text-[10px] font-black uppercase text-amber-700 bg-amber-100 px-1.5 py-0.5 rounded-md">
                              {item.length}L Word
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1">
                          <span className="text-[11px] font-black text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                            +{item.bonusPoints || 15} pts
                          </span>
                          <button
                            type="button"
                            onClick={() => onRemoveWord(item.word)}
                            className="p-1 text-slate-300 hover:text-rose-500 rounded-lg hover:bg-rose-50 transition-all cursor-pointer"
                            title="Remove from storage"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <p className="text-xs text-slate-600 font-medium leading-snug line-clamp-2">
                        {item.clue}
                      </p>
                    </div>

                    <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-[10px]">
                      <span className="font-semibold text-slate-500">
                        {item.category || 'Tactical Word'} • Camp {item.levelDiscovered}
                      </span>
                      <button
                        type="button"
                        onClick={() => speakWord(item.word, false)}
                        className="text-sky-600 hover:text-sky-800 p-0.5 flex items-center gap-1 font-bold"
                        title="Pronounce"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>Listen</span>
                      </button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-5 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs">
          <span className="text-slate-500 font-semibold">
            Showing {filteredWords.length} of {storedWords.length} words
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-black transition-all cursor-pointer shadow-xs"
          >
            Back to Climbing
          </button>
        </div>
      </motion.div>
    </div>
  );
};
