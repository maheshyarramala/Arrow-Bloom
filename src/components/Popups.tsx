/**
 * Arrow Bloom - Game Popups & Modals (Level Complete, Game Over, Collection Milestone)
 * Shows level numbers only during gameplay/completion and integrates standard rewarded video ads.
 */
import React, { useEffect } from 'react';
import {
  Star,
  RotateCcw,
  Play,
  Home,
  Trophy,
  Sparkles,
  HeartCrack,
  Heart,
  Crown,
  Video,
  Loader2,
} from 'lucide-react';
import { CollectionConfig } from '../types.ts';
import { fireLevelWinConfetti, fireGrandFinaleConfetti } from './Confetti.tsx';

interface LevelCompleteModalProps {
  levelNumber: number;
  shapeName?: string;
  stars: number;
  score: number;
  mistakes: number;
  isNewHigh: boolean;
  hasNextLevel: boolean;
  isAdFree?: boolean;
  isDailyChallenge?: boolean;
  isLoadingRewardAd?: boolean;
  arrowsCleared?: number;
  solutionDepth?: number;
  gridSize?: number;
  onNextLevel: () => void;
  onReplay: () => void;
  onHome: () => void;
  onDoubleScoreAd?: () => void;
}

export const LevelCompleteModal: React.FC<LevelCompleteModalProps> = ({
  levelNumber,
  stars,
  score,
  mistakes,
  isNewHigh,
  hasNextLevel,
  isAdFree = false,
  isDailyChallenge = false,
  isLoadingRewardAd = false,
  arrowsCleared = 0,
  solutionDepth = 0,
  gridSize = 0,
  onNextLevel,
  onReplay,
  onHome,
  onDoubleScoreAd,
}) => {
  useEffect(() => {
    fireLevelWinConfetti();
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 select-none">
      <div className="relative w-full max-w-sm rounded-3xl bg-slate-900 border-4 border-amber-400/40 p-5 shadow-2xl text-center flex flex-col items-center gap-3 text-white">
        {/* Header Tag */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-950 text-xs font-black uppercase tracking-wider shadow-md">
          <Sparkles className="w-3.5 h-3.5 fill-current" />
          <span>{isDailyChallenge ? 'Daily Puzzle Cleared!' : `Level ${levelNumber} Cleared!`}</span>
        </div>

        {/* Clean Level Trophy Emblem (no shape names or silhouettes) */}
        <div className="relative w-20 h-20 my-1 rounded-3xl bg-gradient-to-br from-amber-400 via-pink-500 to-cyan-400 p-0.5 flex items-center justify-center shadow-xl">
          <div className="w-full h-full rounded-[22px] bg-slate-950 flex items-center justify-center">
            <Trophy className="w-10 h-10 text-amber-300" />
          </div>
        </div>

        <h3 className="text-xl font-black text-white">
          Level {levelNumber} Completed!
        </h3>

        {/* 3 Animated Stars */}
        <div className="flex items-center justify-center gap-2">
          {[1, 2, 3].map((starIdx) => {
            const isEarned = starIdx <= stars;
            return (
              <div
                key={starIdx}
                className={`transition-all duration-500 transform ${
                  isEarned
                    ? 'scale-110 drop-shadow-[0_0_12px_rgba(250,204,21,0.8)]'
                    : 'scale-90 opacity-30 grayscale'
                }`}
                style={{ transitionDelay: `${starIdx * 120}ms` }}
              >
                <Star
                  className={`w-9 h-9 ${
                    isEarned
                      ? 'fill-amber-400 text-yellow-200 animate-bounce'
                      : 'fill-slate-600 text-slate-500'
                  }`}
                  style={{ animationIterationCount: 2 }}
                />
              </div>
            );
          })}
        </div>

        {/* Score & Mistake Stats */}
        <div className="w-full bg-white/10 rounded-2xl p-2.5 border border-white/15 flex flex-col gap-1 text-left">
          <div className="flex justify-between items-center text-xs">
            <span className="text-white/80 font-semibold">Level Score:</span>
            <span className="font-black text-amber-300 text-base tabular-nums">
              {score.toLocaleString()} pts
            </span>
          </div>
          <div className="flex justify-between items-center text-xs">
            <span className="text-white/70">Accuracy:</span>
            <span className="font-bold text-emerald-400">
              {mistakes === 0 ? '✨ Perfect (0 mistakes)' : `${mistakes} ${mistakes === 1 ? 'mistake' : 'mistakes'}`}
            </span>
          </div>
          {isNewHigh && !isDailyChallenge && (
            <div className="text-[10px] text-center font-extrabold text-yellow-300 uppercase tracking-wider bg-yellow-500/20 py-0.5 rounded border border-yellow-400/30">
              🎉 New High Score!
            </div>
          )}
          <div className="grid grid-cols-3 gap-1.5 pt-1 text-center">
            <div className="rounded-lg bg-white/5 p-1.5">
              <span className="block text-sm font-black text-cyan-300">{arrowsCleared}</span>
              <span className="text-[9px] uppercase tracking-wide text-white/50">Arrows</span>
            </div>
            <div className="rounded-lg bg-white/5 p-1.5">
              <span className="block text-sm font-black text-purple-300">{solutionDepth}</span>
              <span className="text-[9px] uppercase tracking-wide text-white/50">Depth</span>
            </div>
            <div className="rounded-lg bg-white/5 p-1.5">
              <span className="block text-sm font-black text-emerald-300">{gridSize}×{gridSize}</span>
              <span className="text-[9px] uppercase tracking-wide text-white/50">Board</span>
            </div>
          </div>
          {isDailyChallenge && (
            <div className="text-[11px] font-black text-cyan-200 text-center bg-cyan-500/15 border border-cyan-400/25 rounded-xl py-2">
              🎁 Daily challenge completed!
            </div>
          )}
        </div>

        {/* Optional 2x Score Ad Bonus */}
        {onDoubleScoreAd && (
          <button
            onClick={onDoubleScoreAd}
            disabled={isLoadingRewardAd}
            className="w-full py-2 px-3 rounded-xl bg-amber-400/20 hover:bg-amber-400/30 border border-amber-400/40 text-amber-300 font-extrabold text-xs flex items-center justify-center gap-1.5 active:scale-95 transition-all disabled:opacity-60"
          >
            {isAdFree ? (
              <Crown className="w-3.5 h-3.5 text-amber-400 fill-current" />
            ) : isLoadingRewardAd ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Video className="w-3.5 h-3.5" />
            )}
            <span>
              {isAdFree
                ? 'VIP 2x Score Bonus'
                : isLoadingRewardAd
                ? 'Loading Video Ad...'
                : 'Watch Video Ad for 2x Score'}
            </span>
          </button>
        )}

        {/* Navigation Buttons */}
        <div className="w-full flex flex-col gap-2 mt-1">
          {hasNextLevel ? (
            <button
              onClick={onNextLevel}
              className="w-full py-3 px-5 rounded-2xl bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-500 hover:from-emerald-300 hover:to-cyan-400 active:scale-95 text-slate-950 font-black text-base shadow-lg border border-emerald-200 flex items-center justify-center gap-2 transition-transform"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>{isDailyChallenge ? 'Daily Reward Collected' : `Next: Level ${levelNumber + 1}`}</span>
            </button>
          ) : (
            <button
              onClick={onHome}
              className="w-full py-3 px-5 rounded-2xl bg-gradient-to-r from-purple-500 to-indigo-500 text-white font-black text-base shadow-lg border border-purple-300 flex items-center justify-center gap-2 active:scale-95 transition-transform"
            >
              <Trophy className="w-5 h-5" />
              <span>All Levels Completed!</span>
            </button>
          )}

          <div className="flex gap-2">
            <button
              onClick={onReplay}
              className="flex-1 py-2 rounded-xl bg-white/15 hover:bg-white/25 active:scale-95 text-white font-bold text-xs border border-white/15 flex items-center justify-center gap-1 transition-all"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Replay</span>
            </button>
            <button
              onClick={onHome}
              className="flex-1 py-2 rounded-xl bg-white/15 hover:bg-white/25 active:scale-95 text-white font-bold text-xs border border-white/15 flex items-center justify-center gap-1 transition-all"
            >
              <Home className="w-3.5 h-3.5" />
              <span>Home</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface GameOverModalProps {
  levelNumber: number;
  remainingArrowsCount: number;
  isAdFree?: boolean;
  isLoadingRewardAd?: boolean;
  onContinueWithFreeHits: () => void;
  onRestartFromScratch: () => void;
  onHome: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  levelNumber,
  remainingArrowsCount,
  isAdFree = false,
  isLoadingRewardAd = false,
  onContinueWithFreeHits,
  onRestartFromScratch,
  onHome,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/88 select-none">
      <div className="relative w-full max-w-sm rounded-3xl bg-slate-900 border-4 border-rose-500/40 p-5 shadow-2xl text-center flex flex-col items-center gap-3 text-white">
        <div className="w-14 h-14 rounded-full bg-rose-500/20 border-2 border-rose-500/40 flex items-center justify-center">
          <HeartCrack className="w-8 h-8 text-rose-400 animate-pulse" />
        </div>

        <div>
          <span className="inline-block px-2.5 py-0.5 rounded-full bg-white/10 text-amber-300 text-[11px] font-black uppercase tracking-wider mb-1">
            Level {levelNumber}
          </span>
          <h2 className="text-xl font-black text-white">Out of Hearts!</h2>
          <p className="text-xs text-white/75 mt-1 leading-relaxed">
            Only <strong className="text-amber-300">{remainingArrowsCount} arrows</strong> left on Level {levelNumber}.
            {isAdFree
              ? ' Continue right where you left off with 3 restored hearts!'
              : ' Watch a short video ad to restore 3 hearts and continue right where you failed.'}
          </p>
        </div>

        <div className="w-full flex flex-col gap-2.5 mt-1">
          {/* Main Action: Continue from exact failed spot after rewarded video ad (or instant for VIP) */}
          <button
            onClick={onContinueWithFreeHits}
            disabled={isLoadingRewardAd}
            className="w-full py-3.5 px-5 rounded-2xl bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 hover:from-emerald-300 hover:to-cyan-300 active:scale-95 text-slate-950 font-black text-sm shadow-xl border border-emerald-200 flex items-center justify-center gap-2.5 transition-transform disabled:opacity-70 disabled:cursor-wait"
          >
            {isLoadingRewardAd ? (
              <Loader2 className="w-5 h-5 animate-spin shrink-0" />
            ) : isAdFree ? (
              <Heart className="w-4 h-4 fill-rose-600 text-rose-600 shrink-0" />
            ) : (
              <Video className="w-5 h-5 shrink-0" />
            )}
            <div className="flex flex-col text-left leading-tight">
              <span className="text-sm font-black">
                {isLoadingRewardAd ? 'Loading Video Ad...' : 'Continue Where You Failed'}
              </span>
              <span className="text-[10px] font-extrabold opacity-85">
                {isAdFree
                  ? '👑 VIP Instant Restore (3 Hearts)'
                  : '▶ Watch Video Ad to restore 3 Hearts'}
              </span>
            </div>
          </button>

          {/* Secondary Action: Restart from Scratch without watching an ad */}
          <button
            onClick={onRestartFromScratch}
            disabled={isLoadingRewardAd}
            className="w-full py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/20 active:scale-95 text-white/90 hover:text-white font-bold text-xs border border-white/10 flex items-center justify-center gap-1.5 transition-all disabled:opacity-50"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restart from Beginning</span>
          </button>

          {/* Home Button */}
          <button
            onClick={onHome}
            disabled={isLoadingRewardAd}
            className="w-full py-2 rounded-xl text-white/60 hover:text-white font-bold text-xs transition-all disabled:opacity-50"
          >
            Save &amp; Return to Menu
          </button>
        </div>
      </div>
    </div>
  );
};

interface CollectionCompleteModalProps {
  completedCollection: CollectionConfig;
  nextCollection?: CollectionConfig | null;
  levelNumber?: number;
  isGameFinale?: boolean;
  onContinue: () => void;
  onHome: () => void;
}

export const CollectionCompleteModal: React.FC<CollectionCompleteModalProps> = ({
  levelNumber,
  isGameFinale = false,
  onContinue,
  onHome,
}) => {
  useEffect(() => {
    fireGrandFinaleConfetti();
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/88 select-none">
      <div className="relative w-full max-w-sm rounded-3xl bg-slate-900 border-4 border-yellow-400/60 p-6 shadow-2xl text-center flex flex-col items-center gap-4 text-white">
        <div className="w-18 h-18 rounded-3xl bg-gradient-to-tr from-amber-400 to-yellow-300 flex items-center justify-center shadow-lg border-2 border-yellow-200 transform -rotate-3 animate-bounce">
          <Trophy className="w-9 h-9 text-slate-950" />
        </div>

        <div>
          <span className="text-xs font-black uppercase tracking-widest text-amber-300">
            {isGameFinale ? '🌟 CHAMPION 🌟' : 'MILESTONE REACHED!'}
          </span>
          <h2 className="text-2xl font-black text-white mt-1">
            {levelNumber ? `Level ${levelNumber} Completed!` : 'Milestone Completed!'}
          </h2>
          <p className="text-xs text-white/80 mt-2 px-2 leading-relaxed">
            {isGameFinale
              ? 'You have solved every puzzle in Arrow Bloom!'
              : levelNumber
              ? `Great job! Ready for Level ${levelNumber + 1}?`
              : 'Great job! Keep going!'}
          </p>
        </div>

        <div className="w-full flex flex-col gap-2 mt-2">
          <button
            onClick={onContinue}
            className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-400 to-orange-400 hover:from-amber-300 hover:to-orange-300 active:scale-95 text-slate-950 font-black text-base shadow-xl border border-yellow-100 flex items-center justify-center gap-2 transition-transform"
          >
            <Play className="w-5 h-5 fill-current" />
            <span>
              {isGameFinale
                ? 'Play Again'
                : levelNumber
                ? `Next: Level ${levelNumber + 1}`
                : 'Next Level'}
            </span>
          </button>
          <button
            onClick={onHome}
            className="w-full py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold text-xs"
          >
            Home Menu
          </button>
        </div>
      </div>
    </div>
  );
};
