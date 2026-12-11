/**
 * Arrow Bloom - Capacitor Google AdMob Rewarded Video Ad Service
 * Uses @capacitor-community/admob on Android/iOS for standard rewarded video ads
 * (Hint unlock, Game Over continue where failed, and optional 2x score bonus).
 * Gracefully detects web browser environments without fake countdown timers.
 */
import { Capacitor, type PluginListenerHandle } from '@capacitor/core';
import {
  AdMob,
  RewardAdPluginEvents,
  type RewardAdOptions,
} from '@capacitor-community/admob';

// Production Android Rewarded Video Ad Unit ID (can be overridden via Vite env vars)
const DEFAULT_ANDROID_REWARDED_ID = 'ca-app-pub-4460502069603024/3925567327';
const TEST_IOS_REWARDED_ID = 'ca-app-pub-3940256099942544/1712485313';

let isInitialized = false;
let isAdLoaded = false;
let isPreloading = false;
let isShowingAd = false;

export interface RewardedAdCallbacks {
  onAdOpened?: () => void;
  onAdClosed?: () => void;
}

export interface RewardedAdResult {
  rewarded: boolean;
  unavailableOnWeb?: boolean;
  dismissedEarly?: boolean;
  errorMessage?: string;
}

function getRewardedAdOptions(): RewardAdOptions {
  const platform = Capacitor.getPlatform();
  const isIos = platform === 'ios';
  const configuredId = isIos
    ? (import.meta.env.VITE_ADMOB_REWARDED_IOS_ID as string | undefined)
    : (import.meta.env.VITE_ADMOB_REWARDED_ANDROID_ID as string | undefined);
  const adId =
    configuredId && configuredId.trim().length > 0
      ? configuredId.trim()
      : isIos
      ? TEST_IOS_REWARDED_ID
      : DEFAULT_ANDROID_REWARDED_ID;
  const testingFlag = import.meta.env.VITE_ADMOB_TESTING;
  const isTesting =
    testingFlag !== undefined
      ? testingFlag === 'true'
      : adId === TEST_IOS_REWARDED_ID;

  return {
    adId,
    isTesting,
  };
}

export function isNativeAdMobSupported(): boolean {
  return Capacitor.isNativePlatform();
}

export async function initializeAdMob(): Promise<void> {
  if (!isNativeAdMobSupported() || isInitialized) return;
  try {
    await AdMob.initialize({
      initializeForTesting: getRewardedAdOptions().isTesting,
    });
    isInitialized = true;
    void preloadRewardedAd();
  } catch {
    // AdMob initialization can retry on demand when user taps Hint/Continue
  }
}

export async function preloadRewardedAd(): Promise<boolean> {
  if (!isNativeAdMobSupported()) return false;
  if (isAdLoaded) return true;
  if (isPreloading) return false;

  isPreloading = true;
  try {
    if (!isInitialized) {
      await AdMob.initialize({
        initializeForTesting: getRewardedAdOptions().isTesting,
      });
      isInitialized = true;
    }
    await AdMob.prepareRewardVideoAd(getRewardedAdOptions());
    isAdLoaded = true;
    return true;
  } catch {
    isAdLoaded = false;
    return false;
  } finally {
    isPreloading = false;
  }
}

/**
 * Loads (if needed) and displays a standard Google AdMob Rewarded Video Ad.
 * Grants `rewarded: true` ONLY when the AdMob SDK emits a verified reward event.
 */
export async function showRewardedVideoAd(
  callbacks: RewardedAdCallbacks = {}
): Promise<RewardedAdResult> {
  if (!isNativeAdMobSupported()) {
    return {
      rewarded: false,
      unavailableOnWeb: true,
      errorMessage: 'Rewarded video ads are available in the Android app.',
    };
  }

  if (isShowingAd) {
    return {
      rewarded: false,
      errorMessage: 'An ad is already loading. Please wait a moment.',
    };
  }

  isShowingAd = true;
  const listeners: PluginListenerHandle[] = [];
  let audioPaused = false;

  const cleanupListeners = async () => {
    await Promise.all(
      listeners.map((handle) => handle.remove().catch(() => undefined))
    );
    listeners.length = 0;
  };

  try {
    if (!isInitialized) {
      await AdMob.initialize({
        initializeForTesting: getRewardedAdOptions().isTesting,
      });
      isInitialized = true;
    }

    if (!isAdLoaded) {
      await AdMob.prepareRewardVideoAd(getRewardedAdOptions());
      isAdLoaded = true;
    }

    let rewardEarned = false;

    const completionPromise = new Promise<RewardedAdResult>((resolve) => {
      let settled = false;
      const finish = (result: RewardedAdResult) => {
        if (settled) return;
        settled = true;
        resolve(result);
      };

      void (async () => {
        try {
          const handles = await Promise.all([
            AdMob.addListener(RewardAdPluginEvents.Rewarded, () => {
              rewardEarned = true;
            }),
            AdMob.addListener(RewardAdPluginEvents.Dismissed, () => {
              finish(
                rewardEarned
                  ? { rewarded: true }
                  : {
                      rewarded: false,
                      dismissedEarly: true,
                      errorMessage: 'Watch the full video ad to unlock your reward.',
                    }
              );
            }),
            AdMob.addListener(RewardAdPluginEvents.FailedToShow, () => {
              finish({
                rewarded: false,
                errorMessage: 'Unable to play video ad right now. Please try again.',
              });
            }),
          ]);
          listeners.push(...handles);

          callbacks.onAdOpened?.();
          audioPaused = true;
          isAdLoaded = false;

          const rewardItem = await AdMob.showRewardVideoAd();
          if (rewardItem && typeof rewardItem.amount === 'number' && rewardItem.amount > 0) {
            rewardEarned = true;
          }
          // Wait briefly for Dismissed event if SDK resolves on reward before close
          window.setTimeout(() => {
            if (!settled && rewardEarned) {
              finish({ rewarded: true });
            }
          }, 1200);
        } catch {
          finish({
            rewarded: false,
            errorMessage: 'Video ad could not be shown. Please try again.',
          });
        }
      })();
    });

    const result = await completionPromise;
    return result;
  } catch {
    isAdLoaded = false;
    return {
      rewarded: false,
      errorMessage: 'Video ad failed to load. Check your connection and try again.',
    };
  } finally {
    await cleanupListeners();
    if (audioPaused) {
      callbacks.onAdClosed?.();
    }
    isShowingAd = false;
    // Preload next rewarded ad in background for instant Hint/Continue next time
    void preloadRewardedAd();
  }
}
