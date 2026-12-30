import React from 'react';
import { Copy, Scale, ArrowUpDown, ArrowUp, ArrowDown, ChevronRight } from 'lucide-react';
import { highlightMatch, pickMatchingPart } from '../utils/highlightMatch';
import { getTimingBadge } from '../utils/smartSearch';

function SortIcon({ active, dir }) {
  if (!active) return <ArrowUpDown className="h-3 w-3 shrink-0 opacity-40" />;
  return dir === 'asc' ? (
    <ArrowUp className="h-3 w-3 shrink-0 text-amberGold-500" />
  ) : (
    <ArrowDown className="h-3 w-3 shrink-0 text-amberGold-500" />
  );
}

function CopyCell({ text, onCopy, label }) {
  if (!text) return <span className="text-[color:var(--text-muted)]">—</span>;
  return (
    <span className="flex items-start gap-1.5">
      <span className="min-w-0 break-words font-sans text-[12.5px] leading-snug text-[color:var(--text-primary)]">
        {text}
      </span>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onCopy(text, `${label} скопирован`);
        }}
        className="copy-mini mt-px shrink-0"
        title={`Скопировать ${label}`}
        aria-label={`Скопировать ${label}`}
      >
        <Copy className="h-3 w-3" />
      </button>
    </span>
  );
}

export default function TableView({
  cars,
  onSelectCar,
  onToggleCompare,
  compareList,
  onCopyText,
  winterMode,
  searchQuery = '',
  sortConfig = { key: null, dir: 'asc' },
  onSort,
}) {
  const Th = ({ children, sortKey, className = '' }) => (
    <th
      scope="col"
      className={`sticky top-0 z-20 border-b border-[color:var(--border-color)] bg-[color:var(--bg-panel)] px-3 py-2.5 font-sans text-[11px] font-bold uppercase tracking-[0.1em] text-[color:var(--text-muted)] ${className}`}
    >
      {sortKey ? (
        <button
          type="button"
          onClick={() => onSort?.(sortKey)}
          className="flex items-center gap-1.5 text-left uppercase tracking-[0.1em] transition-colors hover:text-amberGold-500 cursor-pointer"
          title="Сортировать"
        >
          {children}
          <SortIcon active={sortConfig?.key === sortKey} dir={sortConfig.dir} />
        </button>
      ) : (
        children
      )}
    </th>
  );

  return (
    <div
      role="region"
      aria-label="Каталог автомобилей таблицей"
      className="max-h-[78vh] overflow-auto rounded-2xl border border-[color:var(--border-color)] bg-[color:var(--bg-card)] shadow-[0_20px_50px_-40px_rgba(0,0,0,0.9)]"
    >
      <table className="w-full min-w-[1180px] border-collapse text-left text-[13px]">
        <caption className="sr-only">Технический каталог NV86 AutoMix</caption>
        <thead>
          <tr>
            <Th sortKey="model" className="w-[236px]">№ / Марка и модель</Th>
            <Th sortKey="years" className="w-[196px]">Двигатель / Годы</Th>
            <Th className="w-[168px]">Оригинал OEM</Th>
            <Th className="w-[140px]">Аналог NGK</Th>
            <Th className="w-[150px]">Резьба / ключ / зазор</Th>
            <Th className="w-[150px]">{winterMode ? 'Зима −40 °C' : 'Штатная замена'}</Th>
            <Th sortKey="timing" className="w-[220px]">Ремень / цепь ГРМ</Th>
            <Th className="w-[92px] text-right">Сравнить</Th>
          </tr>
        </thead>
        <tbody>
          {cars.map((car) => {
            const isCompared = compareList.some((c) => c.id === car.id);
            const drive = getTimingBadge(car.timing);
            const cleanOem = (car.oem || '').replace(/\[ВАЖНО:[^\]]*\]?/g, '').trim();
            const oemCell = pickMatchingPart(cleanOem, searchQuery);
            const ngkCell = pickMatchingPart(car.ngk, searchQuery);

            return (
              <tr
                key={car.id}
                onClick={() => onSelectCar(car)}
                className="group cursor-pointer border-b border-[color:var(--border-card)] transition-colors last:border-0 hover:bg-[color:var(--bg-card-hover)]"
              >
                <td className="px-3 py-3 align-top">
                  <div className="flex items-start gap-2">
                    <span className="mt-0.5 shrink-0 font-sans text-[11.5px] font-bold text-[color:var(--text-muted)]">
                      #{car.id}
                    </span>
                    <div className="min-w-0">
                      <span className="block font-sans text-[11px] font-bold uppercase tracking-[0.1em] text-amberGold-500">
                        {highlightMatch(car.brand, searchQuery)}
                      </span>
                      <span className="block text-[13px] font-bold leading-snug text-[color:var(--text-primary)]">
                        {highlightMatch(car.model, searchQuery)}
                      </span>
                      {car.family && car.family !== car.model && (
                        <span className="mt-0.5 block font-sans text-[11.5px] text-[color:var(--text-muted)]">
                          {highlightMatch(car.family, searchQuery)}
                        </span>
                      )}
                    </div>
                  </div>
                </td>

                <td className="px-3 py-3 align-top">
                  <div className="text-[13px] font-semibold leading-snug text-[color:var(--text-primary)]">
                    {highlightMatch(car.engine, searchQuery)}
                  </div>
                  <div className="mt-1 font-sans text-[11.5px] text-[color:var(--text-muted)]">
                    {car.years || 'Года не указ.'}
                  </div>
                </td>

                <td className="px-3 py-3 align-top">
                  {/VIN/i.test(car.oem || '') && (
                    <span className="mb-1 inline-block rounded border border-amberGold-500/30 bg-amberGold-500/14 px-1.5 py-0.5 font-sans text-[11px] font-bold uppercase text-amberGold-400">
                      VIN
                    </span>
                  )}
                  <CopyCell text={oemCell || (cleanOem ? '' : 'Сверка по VIN')} onCopy={onCopyText} label="OEM" />
                </td>

                <td className="px-3 py-3 align-top">
                  <CopyCell text={ngkCell} onCopy={onCopyText} label="NGK" />
                </td>

                <td className="px-3 py-3 align-top">
                  <div className="line-clamp-3 font-sans text-[12px] leading-snug text-[color:var(--text-secondary)]" title={car.thread}>
                    {car.thread || '—'}
                  </div>
                </td>

                <td className="px-3 py-3 align-top">
                  {winterMode ? (
                    <>
                      <span className="block font-sans text-[12.5px] font-bold leading-tight text-frost-300">
                        {car.intervalWinter || car.intervalNormal || '—'}
                      </span>
                      <span className="mt-0.5 block font-sans text-[11px] uppercase tracking-wider text-[color:var(--text-muted)]">
                        ХМАО · −40 °C
                      </span>
                    </>
                  ) : (
                    <span className="block font-sans text-[12.5px] leading-snug text-[color:var(--text-secondary)]">
                      {car.intervalNormal || '—'}
                    </span>
                  )}
                </td>

                <td className="px-3 py-3 align-top">
                  <span
                    className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 font-sans text-[11px] font-bold ${
                      drive.type === 'chain'
                        ? 'border-emerald-500/30 bg-emerald-500/12 text-emerald-400'
                        : drive.type === 'none' || drive.type === 'gear' || drive.type === 'unknown'
                          ? 'border-[color:var(--border-color)] bg-[color:var(--bg-input)] text-[color:var(--text-secondary)]'
                          : 'border-amberGold-500/30 bg-amberGold-500/12 text-amberGold-400'
                    }`}
                  >
                    {drive.label}
                  </span>
                  <div className="mt-1 line-clamp-2 break-words font-sans text-[12px] leading-snug text-[color:var(--text-secondary)]" title={car.timing}>
                    {car.timing ? highlightMatch(car.timing, searchQuery) : '—'}
                  </div>
                </td>

                <td className="px-3 py-3 align-top">
                  <div className="flex items-center justify-end gap-1">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleCompare(car);
                      }}
                      className={`grid h-8 w-8 place-items-center rounded-lg border transition-colors cursor-pointer ${
                        isCompared
                          ? 'border-amberGold-400 bg-amberGold-500 text-[#14181d]'
                          : 'border-[color:var(--border-color)] text-[color:var(--text-secondary)] hover:text-[color:var(--text-primary)]'
                      }`}
                      title={isCompared ? 'Убрать из сравнения' : 'Добавить к сравнению'}
                      aria-label={isCompared ? 'Убрать из сравнения' : 'Добавить к сравнению'}
                    >
                      <Scale className="h-3.5 w-3.5" />
                    </button>
                    <ChevronRight className="h-4 w-4 text-[color:var(--text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-amberGold-500" />
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
