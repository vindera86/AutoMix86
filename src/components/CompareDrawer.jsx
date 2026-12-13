import React, { useEffect, useRef } from 'react';
import { X, Scale, Trash2, Flame, Settings, Wind, Snowflake, CheckCircle2, AlertCircle, Copy } from 'lucide-react';
import useBodyScrollLock from '../hooks/useBodyScrollLock';

const ROWS = [
  { label: 'Годы выпуска', key: 'years' },
  { label: 'Оригинал OEM', key: 'oem', icon: Flame },
  { label: 'Аналог NGK', key: 'ngk' },
  { label: 'Аналог Denso', key: 'denso' },
  { label: 'Bosch / Brisk', key: 'bosch' },
  { label: 'Резьба / ключ / зазор', key: 'thread' },
  { label: 'Штатная замена', key: 'intervalNormal' },
  { label: 'Зима −40 °C', key: 'intervalWinter', icon: Snowflake },
  { label: 'ГРМ', key: 'timing', icon: Settings },
  { label: 'Приводные ремни', key: 'belts' },
  { label: 'Дворники', key: 'wipers', icon: Wind },
];

export default function CompareDrawer({
  isOpen,
  onClose,
  compareList,
  onRemoveFromCompare,
  onClearCompare,
  onSelectCar,
  onCopyText,
}) {
  useBodyScrollLock(isOpen);
  const panelRef = useRef(null);

  // Esc закрывает сравнение, Tab не выходит за пределы панели.
  useEffect(() => {
    if (!isOpen) return undefined;
    const focusables = () => {
      const root = panelRef.current;
      if (!root) return [];
      return Array.from(
        root.querySelectorAll(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter((el) => el.offsetParent !== null);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose?.();
        return;
      }
      if (e.key !== 'Tab') return;
      const list = focusables();
      if (list.length === 0) return;
      const first = list[0];
      const last = list[list.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    const timer = window.setTimeout(() => focusables()[0]?.focus(), 40);
    return () => {
      document.removeEventListener('keydown', onKey);
      window.clearTimeout(timer);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const differs = (key) => {
    if (compareList.length < 2) return false;
    const first = (compareList[0][key] || '').trim().toLowerCase();
    return compareList.some((c) => (c[key] || '').trim().toLowerCase() !== first);
  };

  const gridStyle = {
    gridTemplateColumns: `minmax(140px, 1.05fr) repeat(${Math.max(compareList.length, 1)}, minmax(0, 1fr))`,
  };

  const copyAll = () => {
    if (!onCopyText || compareList.length === 0) return;
    const header = ['Параметр', ...compareList.map((c) => `${c.brand} ${c.model} (${c.years})`)].join(' | ');
    const body = ROWS.map((row) => [row.label, ...compareList.map((c) => c[row.key] || '—')].join(' | '));
    onCopyText([header, ...body, '— NV86 AutoMix'].join('\n'), 'Сравнение скопировано');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/78 p-3 backdrop-blur-sm sm:p-6" role="dialog" aria-modal="true" aria-labelledby="compare-title">
      <div className="ui-fade absolute inset-0" onClick={onClose} aria-hidden="true" />

      <div ref={panelRef} className="sheet-panel relative z-10 w-full max-w-6xl">
        <div className="sheet-head">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-amberGold-500/30 bg-amberGold-500/13 text-amberGold-500">
                <Scale className="h-5 w-5" />
              </span>
              <div>
                <h2 id="compare-title" className="sheet-title !mt-0">Сравнение · {compareList.length} из 3</h2>
                <p className="mt-1 text-xs text-[color:var(--text-muted)]">
                  Различия выделены. Нажмите на авто, чтобы открыть техкарту.
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              {compareList.length > 0 && (
                <button
                  type="button"
                  onClick={onClearCompare}
                  className="flex items-center gap-1.5 rounded-lg border border-rose-500/25 bg-rose-500/10 px-2.5 py-1.5 text-xs font-medium text-rose-400 transition-colors hover:bg-rose-500/18 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Очистить</span>
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                aria-label="Закрыть сравнение"
                className="grid h-9 w-9 place-items-center rounded-xl border border-[color:var(--border-color)] text-[color:var(--text-secondary)] transition-colors hover:text-[color:var(--text-primary)] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="sheet-body">
          {compareList.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
              <Scale className="h-10 w-10 text-[color:var(--text-muted)]" />
              <p className="text-base font-bold text-[color:var(--text-primary)]">Список сравнения пуст</p>
              <p className="max-w-sm text-xs leading-relaxed text-[color:var(--text-muted)]">
                Нажимайте на значок весов на карточках: здесь появятся артикулы и параметры
                выбранных машин рядом.
              </p>
            </div>
          ) : (
            <div className="min-w-[720px] space-y-3">
              <div className="grid items-stretch gap-2.5 pb-2" style={gridStyle}>
                <div className="flex items-end pb-1 font-sans text-[11px] uppercase tracking-[0.1em] text-[color:var(--text-muted)]">
                  Параметр
                </div>
                {compareList.map((c) => (
                  <div
                    key={c.id}
                    className="relative rounded-xl border border-[color:var(--border-color)] bg-[color:var(--bg-input)] p-3 pr-8 cursor-pointer transition-colors hover:border-amberGold-500/50"
                    onClick={() => onSelectCar?.(c)}
                  >
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemoveFromCompare(c.id);
                      }}
                      className="absolute right-2 top-2 grid h-6 w-6 place-items-center rounded-md text-[color:var(--text-muted)] transition-colors hover:text-rose-400 cursor-pointer"
                      title="Убрать"
                      aria-label="Убрать из сравнения"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                    <span className="font-sans text-[11px] font-bold uppercase tracking-[0.1em] text-amberGold-500">{c.brand}</span>
                    <h4 className="mt-0.5 text-[13px] font-bold leading-tight text-[color:var(--text-primary)]">{c.model}</h4>
                    <span className="mt-1 block truncate font-sans text-[11.5px] text-[color:var(--text-muted)]">{c.engine}</span>
                  </div>
                ))}
              </div>

              {ROWS.map((row) => {
                const diff = differs(row.key);
                const Icon = row.icon;
                return (
                  <div
                    key={row.key}
                    style={gridStyle}
                    className={`grid items-stretch gap-2.5 rounded-xl border p-2.5 ${
                      diff
                        ? 'border-amberGold-500/30 bg-amberGold-500/[0.07]'
                        : 'border-[color:var(--border-card)] bg-[color:var(--bg-input)]/60'
                    }`}
                  >
                    <div className="flex flex-col justify-center gap-1 pr-2">
                      <div className="flex items-center gap-1.5 text-[13px] font-bold text-[color:var(--text-primary)]">
                        {Icon && <Icon className="h-3.5 w-3.5 shrink-0 text-amberGold-500" />}
                        {row.label}
                      </div>
                      {compareList.length > 1 && (
                        <span
                          className={`inline-flex w-fit items-center gap-1 rounded border px-1.5 py-0.5 font-sans text-[11px] font-bold uppercase tracking-wider ${
                            diff
                              ? 'border-amberGold-500/30 bg-amberGold-500/12 text-amberGold-400'
                              : 'border-emerald-500/25 bg-emerald-500/10 text-emerald-400'
                          }`}
                        >
                          {diff ? <AlertCircle className="h-2.5 w-2.5" /> : <CheckCircle2 className="h-2.5 w-2.5" />}
                          {diff ? 'Различается' : 'Совпадает'}
                        </span>
                      )}
                    </div>

                    {compareList.map((c) => (
                      <div
                        key={c.id}
                        className="break-words rounded-lg px-2 py-1.5 font-sans text-[12.5px] leading-relaxed text-[color:var(--text-secondary)]"
                      >
                        {c[row.key] || '—'}
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex flex-none items-center justify-between gap-3 border-t border-[color:var(--border-card)] px-4 py-3">
          <span className="hidden font-sans text-[11px] uppercase tracking-wider text-[color:var(--text-muted)] sm:inline">
            NV86 AutoMix · сравнение
          </span>
          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={copyAll}
              disabled={compareList.length === 0}
              className="flex items-center gap-1.5 rounded-xl border border-[color:var(--border-color)] px-3.5 py-2 text-xs font-semibold text-[color:var(--text-primary)] transition-colors hover:border-amberGold-500/50 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
            >
              <Copy className="h-3.5 w-3.5" />
              Скопировать
            </button>
            <button type="button" onClick={onClose} className="btn-primary !py-2 !text-xs">
              Закрыть
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
