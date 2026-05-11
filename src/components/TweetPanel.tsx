import type { TweetInput, Region, Category } from '../lib/types';
import { PRESETS } from '../lib/presets';
import { InputSection } from './InputSection';
import { NumberInput } from './NumberInput';
import { PresetSelect, type PresetChoice } from './PresetSelect';

const REGIONS: Region[] = [
  'North America',
  'Europe',
  'Asia',
  'Africa',
  'Latin America',
];

const CATEGORIES: Category[] = [
  'Original content',
  'Rage bait',
  'False information',
  'Adult content',
];

export type SectionKey = 'reach' | 'engagement' | 'audience' | 'category';
export type OpenSections = Record<SectionKey, boolean>;

export const ALL_OPEN: OpenSections = {
  reach: true,
  engagement: true,
  audience: true,
  category: true,
};

export const ALL_CLOSED: OpenSections = {
  reach: false,
  engagement: false,
  audience: false,
  category: false,
};

interface TweetPanelProps {
  idPrefix: string;
  label?: string;
  value: TweetInput;
  onChange: (next: TweetInput) => void;
  preset: PresetChoice | null;
  onPresetChange: (next: PresetChoice | null) => void;
  openSections: OpenSections;
  onOpenSectionsChange: (next: OpenSections) => void;
}

export function TweetPanel({
  idPrefix,
  label,
  value,
  onChange,
  preset,
  onPresetChange,
  openSections,
  onOpenSectionsChange,
}: TweetPanelProps) {
  const handlePresetChange = (next: PresetChoice) => {
    if (next === 'custom') {
      onPresetChange('custom');
      onOpenSectionsChange(ALL_OPEN);
      return;
    }
    const p = PRESETS.find((x) => x.id === next);
    if (p) {
      onChange(p.values);
      onPresetChange(next);
      onOpenSectionsChange(ALL_CLOSED);
    }
  };

  const update = <K extends keyof TweetInput>(key: K, next: TweetInput[K]) => {
    onChange({ ...value, [key]: next });
    if (preset !== null && preset !== 'custom') onPresetChange('custom');
  };

  const toggleSection = (key: SectionKey) =>
    onOpenSectionsChange({ ...openSections, [key]: !openSections[key] });

  const pctSum =
    value.verifiedPct + value.activePct + value.lowActivityPct + value.botPct;
  const pctWarning =
    pctSum !== 100
      ? 'Percentages do not sum to 100. Results may not reflect your intended audience mix.'
      : undefined;

  return (
    <div className="flex flex-col gap-4">
      {label && (
        <div className="text-xs font-semibold uppercase tracking-wider text-ink/60">
          {label}
        </div>
      )}

      <PresetSelect
        id={`${idPrefix}-preset`}
        value={preset}
        onChange={handlePresetChange}
      />

      {preset !== null && (
        <>
      <InputSection
        title="Reach"
        open={openSections.reach}
        onOpenChange={() => toggleSection('reach')}
      >
        <NumberInput
          id={`${idPrefix}-impressions`}
          label="Impressions"
          value={value.impressions}
          onChange={(v) => update('impressions', v)}
        />
        <div className="flex flex-col gap-1">
          <label
            htmlFor={`${idPrefix}-region`}
            className="text-sm font-medium text-ink"
          >
            Region
          </label>
          <select
            id={`${idPrefix}-region`}
            value={value.region}
            onChange={(e) => update('region', e.target.value as Region)}
            className="rounded-md border border-ink/30 bg-cream px-3 py-2 text-ink shadow-[0_0_0_0_transparent] outline-none transition-[box-shadow,border-color] duration-150 ease-out hover:border-ink/50 focus:border-ink focus:shadow-[0_0_0_3px_rgba(45,13,1,0.10)]"
          >
            {REGIONS.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
        </div>
      </InputSection>

      <InputSection
        title="Engagement"
        open={openSections.engagement}
        onOpenChange={() => toggleSection('engagement')}
      >
        <NumberInput id={`${idPrefix}-likes`} label="Likes" value={value.likes} onChange={(v) => update('likes', v)} />
        <NumberInput
          id={`${idPrefix}-dislikes`}
          label="Dislikes"
          value={value.dislikes}
          onChange={(v) => update('dislikes', v)}
          helper="Assumed dislike count. X does not show this publicly, but the system needs a negative signal."
        />
        <NumberInput id={`${idPrefix}-bookmarks`} label="Bookmarks" value={value.bookmarks} onChange={(v) => update('bookmarks', v)} />
        <NumberInput id={`${idPrefix}-quotes`} label="Quotes" value={value.quotes} onChange={(v) => update('quotes', v)} />
        <NumberInput id={`${idPrefix}-replies`} label="Replies" value={value.replies} onChange={(v) => update('replies', v)} />
        <NumberInput id={`${idPrefix}-retweets`} label="Retweets" value={value.retweets} onChange={(v) => update('retweets', v)} />
        <NumberInput
          id={`${idPrefix}-flags`}
          label="Flags"
          value={value.flags}
          onChange={(v) => update('flags', v)}
          helper="Reports filed against this tweet."
        />
      </InputSection>

      <InputSection
        title="Audience Mix"
        warning={pctWarning}
        open={openSections.audience}
        onOpenChange={() => toggleSection('audience')}
      >
        <NumberInput id={`${idPrefix}-verified`} label="% Verified" value={value.verifiedPct} onChange={(v) => update('verifiedPct', v)} max={100} />
        <NumberInput id={`${idPrefix}-active`} label="% Active Real Users" value={value.activePct} onChange={(v) => update('activePct', v)} max={100} />
        <NumberInput id={`${idPrefix}-lowact`} label="% Low-Activity Users" value={value.lowActivityPct} onChange={(v) => update('lowActivityPct', v)} max={100} />
        <NumberInput id={`${idPrefix}-bots`} label="% Bots" value={value.botPct} onChange={(v) => update('botPct', v)} max={100} />
      </InputSection>

      <InputSection
        title="Content Category"
        open={openSections.category}
        onOpenChange={() => toggleSection('category')}
      >
        <div role="radiogroup" className="flex flex-col gap-2">
          {CATEGORIES.map((c) => (
            <label key={c} className="flex items-center gap-2 text-sm">
              <input
                type="radio"
                name={`${idPrefix}-category`}
                value={c}
                checked={value.category === c}
                onChange={() => update('category', c)}
                className="accent-ink"
              />
              {c}
            </label>
          ))}
        </div>
      </InputSection>
        </>
      )}
    </div>
  );
}
