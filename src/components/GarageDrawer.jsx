import React, { useRef } from 'react';
import { X, Car, Trash2, Copy, ArrowRight } from 'lucide-react';
import useBodyScrollLock from '../hooks/useBodyScrollLock';
import useDialogFocus from '../hooks/useDialogFocus';
import { formatCarTitle } from '../utils/smartSearch';
import { getCarImage } from '../utils/carImages';
import { getPartInfo } from '../utils/parts';

/**
 * «Мой гараж»: список авто, сохранённых в localStorage браузера.
 * Данные не уходят на сервер и остаются на этом устройстве.
 */
export default React.memo(function GarageDrawer({
  isOpen,
  onClose,
  cars = [],
  onRemove,
  onClear,
  onSelectCar,
  onCopyText,
}) {
  useBodyScrollLock(isOpen);
  const panelRef = useRef(null);
  useDialogFocus(isOpen, panelRef, onClose);

  if (!isOpen) return null;

  const count = cars.length;

  const copyList = () => {
    const text = cars
      .map((car) => [car.brand, formatCarTitle(car), car.years, car.engine].filter(Boolean).join(' · '))
      .join('\n');
    onCopyText?.(text, 'Список гаража скопирован');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="garage-title"
    >
      <div className="ui-fade absolute inset-0" onClick={onClose} aria-hidden="true" />

      <div
        ref={panelRef}
        tabIndex={-1}
        className="sheet-panel relative z-10 w-full max-w-3xl focus:outline-none"
      >
        <div className="sheet-head">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-amberGold-500/30 bg-amberGold-500/13 text-amberGold-500">
                <Car className="h-5 w-5" />
              </span>
              <div>
                <h2 id="garage-title" className="sheet-title !mt-0">
                  Мой гараж · {count}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[color:var(--text-muted)]">
                  Сохраняется в этом браузере — останется после перезагрузки страницы.
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              {count > 0 && (
                <button
                  type="button"
                  onClick={onClear}
                  className="flex items-center gap-1.5 rounded-lg border border-rose-500/25 bg-rose-500/10 px-2.5 py-1.5 text-xs font-medium text-rose-400 transition-colors hover:bg-rose-500/18 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Очистить</span>
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                aria-label="Закрыть гараж"
                className="grid h-9 w-9 place-items-center rounded-xl border border-[color:var(--border-color)] text-[color:var(--text-secondary)] transition-colors hover:text-[color:var(--text-primary)] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="sheet-body">
          {count === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
              <Car className="h-10 w-10 text-[color:var(--text-muted)]" />
              <p className="text-base font-bold text-[color:var(--text-primary)]">Гараж пока пуст</p>
              <p className="max-w-sm text-xs leading-relaxed text-[color:var(--text-muted)]">
                Нажмите на закладку в углу карточки автомобиля — он появится здесь. Список хранится
                только на этом устройстве.
              </p>
            </div>
          ) : (
            <div className="garage-list">
              {cars.map((car) => {
                const image = getCarImage(car);
                const plugs = getPartInfo(car, 'plugs').primary;
                return (
                  <article key={car.id} className="garage-item">
                    <img
                      src={image.src}
                      alt={`${car.brand} ${formatCarTitle(car)}`}
                      loading="lazy"
                      decoding="async"
                      className={image.kind === 'render' ? 'is-render' : ''}
                    />

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="garage-brand">{car.brand}</span>
                            <span className="garage-years">{car.years}</span>
                            <span className="text-[11px] text-[color:var(--text-muted)]">№ {car.id}</span>
                          </div>
                          <h3 className="mt-1 truncate text-sm font-bold text-[color:var(--text-primary)]">
                            {formatCarTitle(car)}
                          </h3>
                          <p className="truncate text-[11.5px] text-[color:var(--text-muted)]">{car.engine}</p>
                        </div>

                        <button
                          type="button"
                          onClick={() => onRemove?.(car.id)}
                          aria-label={`Убрать из гаража: ${car.brand} ${formatCarTitle(car)}`}
                          title="Убрать из гаража"
                          className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-[color:var(--border-color)] text-[color:var(--text-muted)] transition-colors hover:border-rose-500/40 hover:text-rose-400 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                        <span className="min-w-0 truncate text-[11.5px] text-[color:var(--text-secondary)]">
                          Свечи NGK: <b className="text-[color:var(--text-primary)]">{plugs}</b>
                        </span>
                        <button
                          type="button"
                          onClick={() => onSelectCar?.(car)}
                          className="flex items-center gap-1 rounded-lg border border-amberGold-500/35 bg-amberGold-500/10 px-2.5 py-1.5 text-[11.5px] font-semibold text-amberGold-400 transition-colors hover:bg-amberGold-500/20 cursor-pointer"
                        >
                          Техкарта
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[color:var(--border-color)] px-4 py-3 sm:px-5">
          <p className="text-[11.5px] text-[color:var(--text-muted)]">
            Хранится только в вашем браузере (localStorage)
          </p>
          <div className="flex items-center gap-2">
            {count > 0 && (
              <button
                type="button"
                onClick={copyList}
                className="flex items-center gap-1.5 rounded-xl border border-[color:var(--border-color)] px-3 py-2 text-xs font-semibold text-[color:var(--text-secondary)] transition-colors hover:text-[color:var(--text-primary)] cursor-pointer"
              >
                <Copy className="h-3.5 w-3.5" />
                Скопировать список
              </button>
            )}
            <button type="button" onClick={onClose} className="btn-primary !px-4 !py-2 !text-xs">
              Закрыть
            </button>
          </div>
        </div>
      </div>
    </div>
  );
});
