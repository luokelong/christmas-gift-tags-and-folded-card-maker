import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Download, Lock } from 'lucide-react';
import { WorkspaceLayout } from './components/WorkspaceLayout';
import { ChristmasPrintCanvas, THEME_OPTIONS } from './components/ChristmasPrintCanvas';
import type {
  HostContext,
  HostTier,
  PaperSize,
  PrintableMode,
  ThemeId,
  ToastNotice,
} from './types/print';
import {
  DEFAULT_HOST_CONTEXT,
  PAPER_CONFIGS,
  exportSvgStream,
  formatBytes,
  isStandaloneWindow,
  subscribeHostInit,
} from './utils/printBridge';
import { buildStorageKey, usePersistedFormState } from './utils/formStorage';

interface ChristmasFormState extends Record<string, unknown> {
  mode: PrintableMode;
  toName: string;
  fromName: string;
  greetingMessage: string;
  showGuides: boolean;
  cardPageCount: 1 | 2;
  paperSize: PaperSize;
  themeId: ThemeId;
}

const FORM_STORAGE_KEY = buildStorageKey('christmas-tags-cards', 1);

const DEFAULT_FORM_STATE: ChristmasFormState = {
  mode: 'gift-tags',
  toName: '',
  fromName: 'The Miller Family',
  greetingMessage: 'Merry Christmas & Happy New Year',
  showGuides: true,
  cardPageCount: 1,
  paperSize: 'letter',
  themeId: 'ink-saver',
};

const VALID_THEME_IDS = new Set<ThemeId>(THEME_OPTIONS.map((option) => option.id));

function sanitizeFormState(
  raw: Record<string, unknown>,
  defaults: ChristmasFormState
): ChristmasFormState {
  const mode: PrintableMode =
    raw.mode === 'gift-tags' || raw.mode === 'folded-card' ? raw.mode : defaults.mode;
  const toName =
    typeof raw.toName === 'string' ? raw.toName.slice(0, 40) : defaults.toName;
  const fromName =
    typeof raw.fromName === 'string' ? raw.fromName.slice(0, 40) : defaults.fromName;
  const greetingMessage =
    typeof raw.greetingMessage === 'string'
      ? raw.greetingMessage.slice(0, 140)
      : defaults.greetingMessage;
  const showGuides =
    typeof raw.showGuides === 'boolean' ? raw.showGuides : defaults.showGuides;
  const cardPageCount: 1 | 2 =
    raw.cardPageCount === 1 || raw.cardPageCount === 2
      ? raw.cardPageCount
      : defaults.cardPageCount;
  const paperSize: PaperSize =
    raw.paperSize === 'letter' || raw.paperSize === 'a4'
      ? raw.paperSize
      : defaults.paperSize;
  const themeId: ThemeId =
    typeof raw.themeId === 'string' && VALID_THEME_IDS.has(raw.themeId as ThemeId)
      ? (raw.themeId as ThemeId)
      : defaults.themeId;

  return {
    mode,
    toName,
    fromName,
    greetingMessage,
    showGuides,
    cardPageCount,
    paperSize,
    themeId,
  };
}

function buildExportFilename(mode: PrintableMode, themeId: ThemeId): string {
  const modeSlug = mode === 'gift-tags' ? 'christmas-gift-tags' : 'christmas-folded-card';
  return `${modeSlug}-${themeId}.pdf`;
}

export default function App() {
  const [formState, setFormState] = usePersistedFormState(
    FORM_STORAGE_KEY,
    DEFAULT_FORM_STATE,
    sanitizeFormState
  );
  const {
    mode,
    toName,
    fromName,
    greetingMessage,
    showGuides,
    cardPageCount,
    paperSize,
    themeId,
  } = formState;

  const updateFormField = useCallback(
    <K extends keyof ChristmasFormState>(field: K, value: ChristmasFormState[K]) => {
      setFormState((prev) =>
        prev[field] === value ? prev : { ...prev, [field]: value }
      );
    },
    [setFormState]
  );

  const [hostContext, setHostContext] = useState<HostContext>(DEFAULT_HOST_CONTEXT);
  const showDevTierToggle = useMemo(
    () => import.meta.env.DEV && isStandaloneWindow(),
    []
  );
  const [devTierOverride, setDevTierOverride] = useState<HostTier | null>(null);
  const [toast, setToast] = useState<ToastNotice | null>(null);

  const svgRefs = useRef<(SVGSVGElement | null)[]>([]);
  const toastTimerRef = useRef<number | null>(null);

  const activePageCount = mode === 'gift-tags' ? 1 : cardPageCount;

  useEffect(() => {
    return subscribeHostInit((incoming) => {
      setHostContext(incoming);
    });
  }, []);

  // Keep ref array trimmed cleanly whenever page count or mode changes
  useEffect(() => {
    svgRefs.current.length = activePageCount;
  }, [activePageCount]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = useCallback((notice: Omit<ToastNotice, 'id'>) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), ...notice });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 5500);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const handleRegisterSvg = useCallback((pageIndex: number, el: SVGSVGElement | null) => {
    svgRefs.current[pageIndex] = el;
  }, []);

  const paper = PAPER_CONFIGS[paperSize];
  const activeTheme =
    THEME_OPTIONS.find((option) => option.id === themeId) ?? THEME_OPTIONS[0];
  const effectiveTier: HostTier =
    showDevTierToggle && devTierOverride !== null ? devTierOverride : hostContext.tier;
  const showProLock = activeTheme.isPro && effectiveTier === 'free';

  const handleExport = () => {
    const activeRefs = svgRefs.current.slice(0, activePageCount);
    const result = exportSvgStream(activeRefs, {
      pageSize: paper.id,
      widthPt: paper.widthPt,
      heightPt: paper.heightPt,
      filename: buildExportFilename(mode, themeId),
      isProTheme: activeTheme.isPro,
    });

    if (result.pageCount === 0) {
      showToast({
        tone: 'error',
        title: 'No printable vector sheets found',
        detail: 'Unable to serialize SVG stream from the preview stage.',
      });
      return;
    }

    const sizeLabel = formatBytes(result.totalBytes);
    const proFlag = activeTheme.isPro ? 'Pro theme' : 'Free theme';

    if (result.mode === 'standalone') {
      showToast({
        tone: 'success',
        title: 'Vector SVG stream generated',
        detail: `${result.pageCount} ${result.pageCount === 1 ? 'page' : 'pages'} · ${paper.shortLabel} · ${proFlag} · ${sizeLabel}`,
      });
    } else if (result.mode === 'iframe') {
      showToast({
        tone: 'info',
        title: 'Sent to PrintReady host',
        detail: `${result.pageCount} ${result.pageCount === 1 ? 'page' : 'pages'} · ${paper.shortLabel} · ${sizeLabel}`,
      });
    } else if (result.mode === 'android') {
      showToast({
        tone: 'info',
        title: 'Sent to Android print bridge',
        detail: `${result.pageCount} ${result.pageCount === 1 ? 'page' : 'pages'} · ${paper.shortLabel} · ${sizeLabel}`,
      });
    } else {
      showToast({
        tone: 'info',
        title: 'Sent to iOS print bridge',
        detail: `${result.pageCount} ${result.pageCount === 1 ? 'page' : 'pages'} · ${paper.shortLabel} · ${sizeLabel}`,
      });
    }
  };

  const controls = (
    <>
      {/* Printable Mode Section */}
      <section aria-labelledby="section-mode" className="space-y-2">
        <h2 id="section-mode" className="text-xs font-semibold text-slate-900">
          Printable Mode
        </h2>
        <div
          role="group"
          aria-label="Printable mode"
          className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg"
        >
          {(
            [
              { id: 'gift-tags', label: '8-Up Gift Tags' },
              { id: 'folded-card', label: 'Half-Fold Card' },
            ] as const
          ).map((item) => {
            const isSelected = mode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => updateFormField('mode', item.id)}
                className={`min-h-[36px] min-w-0 px-2.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap truncate transition-colors focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  isSelected
                    ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
        <p className="text-[11px] text-slate-500 leading-relaxed">
          {mode === 'gift-tags'
            ? '2×4 tiled angled tags featuring 4 assorted holiday motifs.'
            : 'Split horizontally at midpoint for crisp top-fold alignment.'}
        </p>
      </section>

      <div className="border-t border-slate-100" />

      {/* Personalization Section */}
      <section aria-labelledby="section-personalize" className="space-y-3.5">
        <h2 id="section-personalize" className="text-xs font-semibold text-slate-900">
          Names &amp; Greeting
        </h2>

        <div className="space-y-1.5">
          <label htmlFor="field-to" className="block text-xs font-medium text-slate-600">
            To
          </label>
          <input
            id="field-to"
            type="text"
            value={toName}
            maxLength={40}
            onChange={(e) => updateFormField('toName', e.target.value)}
            placeholder="Leave blank for handwriting line"
            className="w-full h-10 px-3 text-base lg:text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg placeholder:text-slate-400 hover:border-slate-300 focus:bg-white focus:border-slate-900 focus:outline-none transition-colors"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="field-from" className="block text-xs font-medium text-slate-600">
            From
          </label>
          <input
            id="field-from"
            type="text"
            value={fromName}
            maxLength={40}
            onChange={(e) => updateFormField('fromName', e.target.value)}
            placeholder="The Miller Family"
            className="w-full h-10 px-3 text-base lg:text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg placeholder:text-slate-400 hover:border-slate-300 focus:bg-white focus:border-slate-900 focus:outline-none transition-colors"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor="field-greeting"
              className="block text-xs font-medium text-slate-600"
            >
              Greeting Message
            </label>
            <span className="text-[11px] text-slate-400 font-tabular">
              {greetingMessage.length}/140
            </span>
          </div>
          <textarea
            id="field-greeting"
            rows={2}
            value={greetingMessage}
            maxLength={140}
            onChange={(e) => updateFormField('greetingMessage', e.target.value)}
            placeholder="Merry Christmas & Happy New Year"
            className="w-full px-3 py-2 text-base lg:text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg placeholder:text-slate-400 hover:border-slate-300 focus:bg-white focus:border-slate-900 focus:outline-none transition-colors resize-none leading-snug"
          />
        </div>
      </section>

      <div className="border-t border-slate-100" />

      {/* Page Setup & Print Guides Section */}
      <section aria-labelledby="section-layout" className="space-y-4">
        <h2 id="section-layout" className="text-xs font-semibold text-slate-900">
          Page Setup &amp; Guides
        </h2>

        {/* Show Hole-Punch & Cut Lines Toggle */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <label
              htmlFor="toggle-guides"
              className="block text-xs font-medium text-slate-700 leading-snug cursor-pointer"
            >
              Show Hole-Punch &amp; Cut Lines
            </label>
            <p className="mt-0.5 text-[11px] text-slate-500 leading-relaxed">
              {mode === 'gift-tags'
                ? 'Dashed outer cut edges and top hole-punch circles.'
                : 'Dashed midpoint fold line and edge alignment ticks.'}
            </p>
          </div>
          <button
            id="toggle-guides"
            type="button"
            role="switch"
            aria-checked={showGuides}
            onClick={() => updateFormField('showGuides', !showGuides)}
            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 ${
              showGuides ? 'bg-slate-900' : 'bg-slate-200'
            }`}
          >
            <span
              aria-hidden="true"
              className={`inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${
                showGuides ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {/* Paper Size Toggle */}
        <div className="space-y-1.5">
          <span className="block text-xs font-medium text-slate-600">Paper Size</span>
          <div
            role="group"
            aria-label="Paper size"
            className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg"
          >
            {(['letter', 'a4'] as PaperSize[]).map((sizeKey) => {
              const cfg = PAPER_CONFIGS[sizeKey];
              const isSelected = paperSize === sizeKey;
              return (
                <button
                  key={sizeKey}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => updateFormField('paperSize', sizeKey)}
                  className={`min-h-[36px] px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    isSelected
                      ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {cfg.shortLabel}
                </button>
              );
            })}
          </div>
          <p className="text-[11px] text-slate-500 font-tabular">
            {paper.label} · {paper.marginPt} pt safe margin
          </p>
        </div>

        {/* Optional Inside Page Toggle (Half-Fold Card Mode Only) */}
        {mode === 'folded-card' ? (
          <div className="space-y-1.5">
            <span className="block text-xs font-medium text-slate-600">Card Pages</span>
            <div
              role="group"
              aria-label="Card pages"
              className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg"
            >
              {(
                [
                  { count: 1, label: '1 Page (Outer)' },
                  { count: 2, label: '2 Pages (+ Inside)' },
                ] as const
              ).map((opt) => {
                const isSelected = cardPageCount === opt.count;
                return (
                  <button
                    key={opt.count}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => updateFormField('cardPageCount', opt.count)}
                    className={`min-h-[36px] min-w-0 px-2 py-1.5 rounded-md text-xs font-medium whitespace-nowrap truncate transition-colors focus-visible:outline-2 focus-visible:outline-slate-900 ${
                      isSelected
                        ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              {cardPageCount === 1
                ? 'Front cover and upside-down back panel ready for handwriting inside.'
                : 'Adds a matching Page 2 inside spread for double-sided printing.'}
            </p>
          </div>
        ) : null}
      </section>

      <div className="border-t border-slate-100" />

      {/* Theme Switcher Section */}
      <section aria-labelledby="section-theme" className="space-y-2.5">
        <h2 id="section-theme" className="text-xs font-semibold text-slate-900">
          Print Theme
        </h2>

        <div role="radiogroup" aria-label="Print theme" className="space-y-2">
          {THEME_OPTIONS.map((option) => {
            const isSelected = themeId === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => updateFormField('themeId', option.id)}
                className={`w-full text-left px-3 py-2.5 rounded-lg border transition-colors flex items-center justify-between gap-3 focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  isSelected
                    ? 'border-slate-900 bg-slate-50/90'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-semibold text-slate-900 whitespace-nowrap">
                      {option.name}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span
                      className={`text-[11px] font-medium whitespace-nowrap ${
                        option.isPro ? 'text-slate-700' : 'text-slate-500'
                      }`}
                    >
                      {option.isPro ? 'Pro' : 'Free'}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500 truncate">
                    {option.description}
                  </p>
                </div>

                {/* Flat Vector Swatch Strip */}
                <div className="flex items-center shrink-0 border border-slate-200 rounded overflow-hidden">
                  {option.swatchClasses.map((bgClass, idx) => (
                    <span
                      key={idx}
                      className={`w-3.5 h-5 block ${bgClass}`}
                      aria-hidden="true"
                    />
                  ))}
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </>
  );

  const primaryAction = (
    <button
      type="button"
      onClick={handleExport}
      className="w-full min-h-[44px] px-4 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 active:bg-slate-950 transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
    >
      {showProLock ? (
        <Lock className="w-4 h-4 text-slate-300 shrink-0" aria-hidden="true" />
      ) : (
        <Download className="w-4 h-4 text-slate-200 shrink-0" aria-hidden="true" />
      )}
      <span>Download Vector PDF</span>
    </button>
  );

  const devFooter = showDevTierToggle ? (
    <div className="flex items-center justify-between gap-2">
      <span className="text-[11px] text-slate-500 whitespace-nowrap">
        Standalone Tier
      </span>
      <div
        role="group"
        aria-label="Simulate host tier"
        className="inline-flex items-center gap-0.5 p-0.5 bg-slate-100 rounded-md"
      >
        {(['free', 'pro'] as const).map((tierValue) => {
          const active = effectiveTier === tierValue;
          return (
            <button
              key={tierValue}
              type="button"
              aria-pressed={active}
              onClick={() => setDevTierOverride(tierValue)}
              className={`px-2.5 py-1 rounded text-[11px] font-medium capitalize transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-slate-900 ${
                active
                  ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {tierValue}
            </button>
          );
        })}
      </div>
    </div>
  ) : undefined;

  return (
    <WorkspaceLayout
      toolTitle="Christmas Gift Tags & Folded Card Maker"
      toolSubtitle="100% vector holiday tags and half-fold cards"
      paper={paper}
      pageCount={activePageCount}
      controls={controls}
      primaryAction={primaryAction}
      devFooter={devFooter}
      toast={toast}
      onDismissToast={dismissToast}
      renderPreview={(sheetWidthClass) => (
        <ChristmasPrintCanvas
          mode={mode}
          toName={toName}
          fromName={fromName}
          greetingMessage={greetingMessage}
          showGuides={showGuides}
          cardPageCount={cardPageCount}
          paper={paper}
          themeId={themeId}
          hostTier={effectiveTier}
          sheetWidthClass={sheetWidthClass}
          onRegisterSvg={handleRegisterSvg}
        />
      )}
    />
  );
}
