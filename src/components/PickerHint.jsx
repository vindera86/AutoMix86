import React from 'react';
import { Lightbulb, ScanLine } from 'lucide-react';

function plural(n, one, few, many) {
  const abs = Math.abs(n) % 100;
  const n1 = abs % 10;
  if (abs > 10 && abs < 20) return many;
  if (n1 > 1 && n1 < 5) return few;
  if (n1 === 1) return one;
  return many;
}

const brandWord = (n) => plural(n, 'марка', 'марки', 'марок');
const configWord = (n) => plural(n, 'конфигурация', 'конфигурации', 'конфигураций');

/**
 * Тонкая подсказка над подборщиком: объясняет, что каталог откроется после
 * выбора марки, и даёт быстрый переход к проверке VIN. Сворачивается плавно,
 * чтобы подбор не прыгал вверх в момент выбора марки.
 */
export default React.memo(function PickerHint({
  open = false,
  brandCount = 0,
  totalCars = 0,
  onOpenVin,
}) {
  return (
    <div className={`picker-hint-shell${open ? ' is-open' : ''}`} aria-hidden={!open}>
      <div className="picker-hint-clip">
        <div className="picker-hint" role="note">
          <span className="picker-hint-icon" aria-hidden="true">
            <Lightbulb className="h-4 w-4" />
          </span>
          <p className="picker-hint-copy">
            <strong>Начните с марки</strong> — выберите её в подборе ниже, и каталог
            откроется сразу. Или{' '}
            <button
              type="button"
              className="picker-hint-link"
              onClick={onOpenVin}
              disabled={!open}
              tabIndex={open ? 0 : -1}
            >
              <ScanLine className="h-3.5 w-3.5" aria-hidden="true" />
              проверьте VIN / номер кузова
            </button>
          </p>
          <span className="picker-hint-meta">
            {brandCount} {brandWord(brandCount)} · {totalCars} {configWord(totalCars)}
          </span>
        </div>
      </div>
    </div>
  );
});
