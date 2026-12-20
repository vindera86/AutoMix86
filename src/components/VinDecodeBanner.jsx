import React from 'react';
import { FileSearch, X, Calendar, Car, Cpu, Loader2, AlertCircle } from 'lucide-react';

export default function VinDecodeBanner({
  vinInfo,
  loading,
  brandMissing,
  modelMissing,
  confidence = 'none',
  alternatives = [],
  matchCount = 0,
  onClear,
}) {
  if (!vinInfo) return null;

  // Plain-language reason why the grid is wide or empty.
  const notes = [];
  if (vinInfo.yearNote) notes.push(vinInfo.yearNote);
  if (vinInfo.yearAlt) {
    notes.push(
      `Год по символу VIN неоднозначен: подходит ${vinInfo.year} или ${vinInfo.yearAlt} — учтены оба варианта`
    );
  }
  if (alternatives.length > 0) {
    notes.push(
      `VIN подходит также для: ${alternatives.join(', ')} — показаны карточки основной модели. Если ваша машина другой модели, выберите семейство в шаге 2`
    );
  }
  if (brandMissing) {
    notes.push(`Марка ${vinInfo.brands.join(' / ')} распознана, но карточек этой марки в каталоге нет`);
  } else if (modelMissing) {
    notes.push(
      vinInfo.modelHint
        ? `Модель «${vinInfo.modelHint}» распознана, но её нет в каталоге — показаны все карточки марки${matchCount ? ` (${matchCount})` : ''}`
        : `Модель по VIN не определена — показаны все карточки марки${matchCount ? ` (${matchCount})` : ''}, уточните в шаге 2`
    );
  } else if (!vinInfo.modelHint && vinInfo.brands.length > 0 && !loading) {
    notes.push(
      vinInfo.online === false
        ? 'Модель не определена: онлайн-справочник недоступен, выберите семейство в шаге 2'
        : 'Модель не определена — выберите семейство в шаге 2'
    );
  }
  if (vinInfo.brands.length === 0 && !loading) {
    notes.push(
      vinInfo.isFrame
        ? 'Кузовной номер не распознан ни в локальном, ни в онлайн-справочнике — проверьте код (например, ZRE172 или ACV40-0123456)'
        : 'Марка не распознана — проверьте VIN (17 символов, без букв I, O, Q)'
    );
  }

  return (
    <div className="glass-panel mb-5 rounded-2xl border border-frost-400/35 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-xl bg-frost-500/15 text-frost-300 border border-frost-400/30 shrink-0">
            <FileSearch className="w-5 h-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-sans font-bold uppercase tracking-wider text-sky-700 dark:text-frost-300">
                {vinInfo.isFrame ? 'Номер кузова (Frame)' : 'VIN-поиск'}
              </span>
              <span className="rounded border border-[color:var(--border-color)] bg-[color:var(--bg-input)] px-2 py-0.5 font-sans text-xs font-bold text-[color:var(--text-primary)]">
                {vinInfo.vin}
              </span>
              {loading && (
                <span className="inline-flex items-center gap-1 text-[12px] font-sans text-slate-500 dark:text-slate-400">
                  <Loader2 className="w-3 h-3 animate-spin" />
                  {vinInfo.isFrame ? 'поиск в онлайн-справочнике кузовов...' : 'уточнение через NHTSA...'}
                </span>
              )}
            </div>

            <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[color:var(--text-secondary)]">
              <span className="inline-flex items-center gap-1 font-semibold">
                <Car className="w-3.5 h-3.5 text-amberGold-500" />
                {vinInfo.brands.length > 0 ? vinInfo.brands.join(' / ') : 'Марка не определена'}
                {vinInfo.modelHint ? ` · ${vinInfo.modelHint}` : ''}
              </span>

              {vinInfo.year && (
                <span className="inline-flex items-center gap-1 font-sans">
                  <Calendar className="w-3.5 h-3.5 text-frost-400" />
                  {vinInfo.year}
                  {vinInfo.yearAlt ? ` / ${vinInfo.yearAlt}` : ''} г.
                </span>
              )}

              {vinInfo.displacement && (
                <span className="inline-flex items-center gap-1 font-sans">
                  <Cpu className="w-3.5 h-3.5 text-emerald-400" />
                  {vinInfo.displacement}
                </span>
              )}

              {vinInfo.modelSeries && (
                <span className="text-[12px] text-slate-500 dark:text-slate-400">
                  {vinInfo.modelSeries}
                </span>
              )}

              {vinInfo.plant && (
                <span className="text-[12px] text-slate-500 dark:text-slate-400">
                  {vinInfo.plant}
                </span>
              )}
            </div>

            {notes.length > 0 && (
              <div className="mt-2 space-y-1">
                {notes.map((note) => (
                  <p
                    key={note}
                    className="flex items-start gap-1.5 text-[12px] leading-snug text-amber-700 dark:text-amberGold-400"
                  >
                    <AlertCircle className="w-3.5 h-3.5 mt-px shrink-0" />
                    <span>{note}</span>
                  </p>
                ))}
              </div>
            )}
          </div>
        </div>

        <button
          onClick={onClear}
          className="flex items-center gap-1 rounded-xl border border-[color:var(--border-color)] bg-[color:var(--bg-card-hover)] px-3 py-1.5 text-xs font-semibold text-[color:var(--text-secondary)] transition-colors hover:text-[color:var(--text-primary)] cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
          <span>{vinInfo.isFrame ? 'Сбросить кузов' : 'Сбросить VIN'}</span>
        </button>
      </div>
    </div>
  );
}
