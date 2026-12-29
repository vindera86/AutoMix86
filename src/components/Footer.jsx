import React from 'react';
import { Snowflake, ShieldCheck, MapPin, Gauge, Flame, Settings, Wind } from 'lucide-react';

export default React.memo(function Footer({ totalCars = 0 }) {
  return (
    <footer className="mt-16 w-full border-t border-[color:var(--border-color)] bg-[color:var(--bg-panel)]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-[1.2fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-2.5">
              <img
                src="assets/logo.svg"
                alt=""
                className="h-10 w-10 rounded-[10px] border border-[color:var(--border-color)]"
              />
              <div>
                <div className="text-base font-black tracking-tight text-[color:var(--text-primary)]">
                  NV86 <span className="text-amberGold-500">Auto</span>Mix
                </div>
                <p className="flex items-center gap-1 text-[12px] text-steel-400">
                  <MapPin className="h-3 w-3 text-frost-400" />
                  Нижневартовск · ХМАО-Югра · 86
                </p>
              </div>
            </div>
            <p className="mt-4 max-w-sm text-xs leading-relaxed text-steel-400">
              Каталог запчастей и технических характеристик для РФ и условий
              ХМАО: свечи, ремни ГРМ, навесные ремни и дворники с OEM-номерами.
            </p>
          </div>

          <div>
            <h3 className="font-sans text-[12px] font-bold uppercase tracking-[0.16em] text-[color:var(--text-muted)]">
              Категории
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-steel-300">
              <li className="flex items-center gap-2">
                <Flame className="h-3.5 w-3.5 text-amberGold-500" /> Свечи зажигания
              </li>
              <li className="flex items-center gap-2">
                <Settings className="h-3.5 w-3.5 text-amberGold-500" /> Ремни ГРМ и навесные
              </li>
              <li className="flex items-center gap-2">
                <Wind className="h-3.5 w-3.5 text-frost-400" /> Дворники и крепления
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-sans text-[12px] font-bold uppercase tracking-[0.16em] text-[color:var(--text-muted)]">
              Платформа
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-steel-300">
              <li className="flex items-center gap-2">
                <Gauge className="h-3.5 w-3.5 text-amberGold-500" />
                {totalCars} конфигураций авто
              </li>
              <li className="flex items-center gap-2">
                <Snowflake className="h-3.5 w-3.5 text-frost-400" />
                Калибровка для −40 °C
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                Работает офлайн, без серверов
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-3 border-t border-[color:var(--border-color)] pt-5 font-sans text-[12px] text-[color:var(--text-muted)] sm:flex-row sm:items-center">
          <span>© {new Date().getFullYear()} NV86 AutoMix</span>
          <span>Данные: OEM-каталоги, NGK, Denso, Bosch, Brisk</span>
        </div>
      </div>
    </footer>
  );
});
