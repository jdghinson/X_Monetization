import { useMemo, useState } from 'react';
import { EMPTY_TWEET, type TweetInput } from '../lib/types';
import { calculate } from '../lib/calculate';
import {
  TweetPanel,
  ALL_CLOSED,
  type OpenSections,
} from './TweetPanel';
import { ResultsPanel } from './ResultsPanel';
import { ModeToggle, type Mode } from './ModeToggle';
import { MobileTabs, type TweetKey } from './MobileTabs';
import type { PresetChoice } from './PresetSelect';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { EASE_OUT } from '../lib/easings';

function isPristine(t: TweetInput): boolean {
  return (
    t.impressions === 0 &&
    t.likes === 0 &&
    t.dislikes === 0 &&
    t.bookmarks === 0 &&
    t.quotes === 0 &&
    t.replies === 0 &&
    t.retweets === 0 &&
    t.flags === 0 &&
    t.verifiedPct === 0 &&
    t.activePct === 0 &&
    t.lowActivityPct === 0 &&
    t.botPct === 0
  );
}

export function Calculator() {
  const reduce = useReducedMotion();
  const [mode, setMode] = useState<Mode>('single');
  const [tweetA, setTweetA] = useState<TweetInput>(EMPTY_TWEET);
  const [tweetB, setTweetB] = useState<TweetInput>(EMPTY_TWEET);
  const [presetA, setPresetA] = useState<PresetChoice | null>(null);
  const [presetB, setPresetB] = useState<PresetChoice | null>(null);
  const [sectionsA, setSectionsA] = useState<OpenSections>(ALL_CLOSED);
  const [sectionsB, setSectionsB] = useState<OpenSections>(ALL_CLOSED);
  const [activeMobileTab, setActiveMobileTab] = useState<TweetKey>('A');

  const resultA = useMemo(
    () => (isPristine(tweetA) ? null : calculate(tweetA)),
    [tweetA]
  );
  const resultB = useMemo(
    () => (isPristine(tweetB) ? null : calculate(tweetB)),
    [tweetB]
  );

  const handleModeChange = (next: Mode) => {
    if (next === 'single') {
      setTweetB(EMPTY_TWEET);
      setPresetB(null);
      setSectionsB(ALL_CLOSED);
    }
    setMode(next);
  };

  return (
    <div className="flex flex-col gap-6">
      <ModeToggle mode={mode} onChange={handleModeChange} />

      {mode === 'single' ? (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:items-start">
          <TweetPanel
            idPrefix="a"
            value={tweetA}
            onChange={setTweetA}
            preset={presetA}
            onPresetChange={setPresetA}
            openSections={sectionsA}
            onOpenSectionsChange={setSectionsA}
          />
          <ResultsPanel result={resultA} />
        </div>
      ) : (
        <>
          {/* Mobile (under lg): tabs swap inputs */}
          <div className="lg:hidden">
            <MobileTabs active={activeMobileTab} onChange={setActiveMobileTab} />
            <div className="mt-4">
              {activeMobileTab === 'A' ? (
                <TweetPanel
                  idPrefix="a"
                  label="Tweet A"
                  value={tweetA}
                  onChange={setTweetA}
                  preset={presetA}
                  onPresetChange={setPresetA}
                  openSections={sectionsA}
                  onOpenSectionsChange={setSectionsA}
                />
              ) : (
                <TweetPanel
                  idPrefix="b"
                  label="Tweet B"
                  value={tweetB}
                  onChange={setTweetB}
                  preset={presetB}
                  onPresetChange={setPresetB}
                  openSections={sectionsB}
                  onOpenSectionsChange={setSectionsB}
                />
              )}
            </div>
          </div>

          {/* Desktop: side-by-side inputs */}
          <div className="hidden gap-8 lg:grid lg:grid-cols-2">
            <TweetPanel
              idPrefix="a"
              label="Tweet A"
              value={tweetA}
              onChange={setTweetA}
              preset={presetA}
              onPresetChange={setPresetA}
              openSections={sectionsA}
              onOpenSectionsChange={setSectionsA}
            />
            <AnimatePresence>
              <motion.div
                key="tweet-b"
                initial={reduce ? { opacity: 0 } : { opacity: 0, x: 24 }}
                animate={reduce ? { opacity: 1 } : { opacity: 1, x: 0 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, x: 24 }}
                transition={{ duration: 0.2, ease: EASE_OUT }}
              >
                <TweetPanel
                  idPrefix="b"
                  label="Tweet B"
                  value={tweetB}
                  onChange={setTweetB}
                  preset={presetB}
                  onPresetChange={setPresetB}
                  openSections={sectionsB}
                  onOpenSectionsChange={setSectionsB}
                />
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Results: stacked on mobile, side-by-side on desktop */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <ResultsPanel result={resultA} label="Tweet A" />
            <ResultsPanel result={resultB} label="Tweet B" />
          </div>
        </>
      )}
    </div>
  );
}
