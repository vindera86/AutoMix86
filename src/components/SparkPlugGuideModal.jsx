import React, { useEffect, useState } from 'react';
import { X, Flame, Ruler, CalendarClock, Snowflake, AlertTriangle, Wrench, Check, Copy } from 'lucide-react';
import useBodyScrollLock from '../hooks/useBodyScrollLock';
import LiquidTabs from './LiquidTabs';

const TABS = [
  { id: 'basics', label: 'Основы', icon: Flame },
  { id: 'choose', label: 'Подбор', icon: Ruler },
  { id: 'when', label: 'Когда менять', icon: CalendarClock },
  { id: 'winter', label: 'Зима −40 °C', icon: Snowflake },
  { id: 'wear', label: 'По нагару', icon: AlertTriangle },
  { id: 'replace', label: 'Замена', icon: Wrench },
];

function Block({ title, children, accent = false }) {
  return (
    <section className={`spec-block ${accent ? 'spec-block--accent' : ''}`}>
      {title && <h3 className="spec-block-title">{title}</h3>}
      <div className="mt-2 space-y-2 text-[12.5px] leading-relaxed text-[color:var(--text-secondary)]">{children}</div>
    </section>
  );
}

function Figure({ src, alt, caption, credit, ratio = '16 / 10' }) {
  return (
    <figure className="guide-figure">
      <img src={src} alt={alt} loading="lazy" decoding="async" style={{ aspectRatio: ratio }} />
      <figcaption>
        <span>{caption}</span>
        <span className="guide-credit">{credit}</span>
      </figcaption>
    </figure>
  );
}

function Step({ n, title, children }) {
  return (
    <div className="guide-step">
      <span className="guide-step-num">{n}</span>
      <div className="min-w-0">
        <div className="text-[12.5px] font-bold text-[color:var(--text-primary)]">{title}</div>
        <p className="mt-0.5 text-[12px] leading-relaxed text-[color:var(--text-muted)]">{children}</p>
      </div>
    </div>
  );
}

export default function SparkPlugGuideModal({ isOpen, onClose }) {
  const [tab, setTab] = useState('basics');
  useBodyScrollLock(isOpen);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    // Пока открыто обучение, фоновая подсветка не тратит кадры на blur.
    document.documentElement.classList.add('guide-open');
    return () => {
      window.removeEventListener('keydown', onKey);
      document.documentElement.classList.remove('guide-open');
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-6" role="dialog" aria-modal="true" aria-labelledby="guide-title">
      <div className="ui-fade absolute inset-0 bg-[#07090c]/88" onClick={onClose} />

      <div className="sheet-panel relative z-10 w-full max-w-3xl" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-head">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="eyebrow">
                <Flame className="h-3.5 w-3.5" />
                Обучение · свечи зажигания
              </span>
              <h2 id="guide-title" className="sheet-title">
                Свечи: понятная инструкция без терминов
              </h2>
              <p className="mt-1 max-w-xl text-xs leading-relaxed text-[color:var(--text-muted)]">
                Что внутри свечи, как её подобрать, когда менять и почему в ХМАО интервал короче.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Закрыть обучение"
              className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-[color:var(--border-color)] text-[color:var(--text-secondary)] transition-colors hover:text-[color:var(--text-primary)] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="sheet-tabs">
          <LiquidTabs items={TABS} value={tab} onChange={setTab} ariaLabel="Разделы обучения" size="sm" />
        </div>

        <div className="sheet-body">
          {tab === 'basics' && (
            <>
              <div className="guide-hero">
                <h3 className="text-[15px] font-extrabold text-[color:var(--text-primary)]">Зачем нужна свеча</h3>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-[color:var(--text-secondary)]">
                  Свеча даёт искру, которая поджигает топливо в цилиндре. Искра появляется 15–40 раз
                  в секунду при 3000 об/мин. Свеча также отводит тепло в головку блока.
                </p>
                <div className="mt-3 grid grid-cols-2 gap-2 text-[11.5px] sm:grid-cols-4">
                  {['Центральный электрод', 'Керамический изолятор', 'Боковой электрод', 'Корпус с резьбой'].map((x, i) => (
                    <div key={x} className="rounded-lg border border-[color:var(--border-color)] bg-[color:var(--bg-input)] p-2">
                      <span className="font-mono text-[10px] text-amberGold-500">{i + 1}</span>
                      <div className="mt-0.5 font-semibold text-[color:var(--text-primary)]">{x}</div>
                    </div>
                  ))}
                </div>
              </div>

              <Figure
                src="assets/guide/anatomy.webp"
                alt="Разрез свечи зажигания: изолятор, центральный электрод, корпус"
                caption="Разрез свечи: видно изолятор, центральный электрод и корпус с резьбой."
                credit="Фото: Wikimedia Commons · Public domain"
                ratio="5 / 2"
              />

              <Figure
                src="assets/guide/plug-new.webp"
                alt="Новая свеча зажигания крупным планом, между электродами видна искра"
                caption="Искра проскакивает между электродами. Зазор задаёт её силу."
                credit="Фото: Ralf Schumacher / Wikimedia · CC BY-SA 3.0"
              />

              <Block title="Два главных слова">
                <p>
                  <strong className="text-[color:var(--text-primary)]">Зазор</strong> — расстояние между
                  электродами. Чем больше зазор, тем мощнее искра, но тем выше нагрузка на катушку.
                  Для большинства моторов это 0,8–1,1 мм.
                </p>
                <p>
                  <strong className="text-[color:var(--text-primary)]">Калильное число</strong> — насколько
                  свеча горячая. У NGK: чем больше число, тем свеча холоднее. Не меняйте его сами:
                  слишком горячая свеча даст детонацию, слишком холодная покроется нагаром.
                </p>
              </Block>

              <Block title="Сроки в двух словах" accent>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-wider text-[color:var(--text-muted)]">Никель</div>
                    <div className="text-lg font-black text-[color:var(--text-primary)]">20–30 тыс. км</div>
                  </div>
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-wider text-[color:var(--text-muted)]">Иридий / платина</div>
                    <div className="text-lg font-black text-[color:var(--text-primary)]">60–100 тыс. км</div>
                  </div>
                </div>
              </Block>
            </>
          )}

          {tab === 'choose' && (
            <>
              <Block title="Четыре размера, которые нельзя путать" accent>
                <table className="guide-table">
                  <thead>
                    <tr><th>Параметр</th><th>Что это</th><th>Пример</th></tr>
                  </thead>
                  <tbody>
                    <tr><td>Резьба</td><td>Диаметр и шаг</td><td>M14×1.25</td></tr>
                    <tr><td>Длина резьбы</td><td>Глубина колодца</td><td>19 мм</td></tr>
                    <tr><td>Ключ</td><td>Размер шестигранника</td><td>16 мм</td></tr>
                    <tr><td>Зазор</td><td>Щель между электродами</td><td>1,0–1,1 мм</td></tr>
                  </tbody>
                </table>
                <p className="text-[11.5px] text-[color:var(--text-muted)]">
                  Если длина резьбы не та, свеча упрётся в поршень или утопится в колодце.
                  Это самая частая и самая дорогая ошибка.
                </p>
              </Block>

              <Block title="Как читать артикул NGK">
                <p className="font-mono text-[13px] font-bold tracking-wide text-[color:var(--text-primary)]">
                  BCPR6E-11
                </p>
                <ul className="space-y-1 text-[12px]">
                  <li><b>B</b> — резьба M14, ключ 16 мм</li>
                  <li><b>P</b> — выступающий изолятор</li>
                  <li><b>R</b> — встроенный резистор (для ЭБУ)</li>
                  <li><b>6</b> — калильное число</li>
                  <li><b>E</b> — длина резьбы 19 мм</li>
                  <li><b>−11</b> — заводской зазор 1,1 мм</li>
                </ul>
              </Block>

              <Block title="Никель, платина или иридий">
                <table className="guide-table">
                  <thead><tr><th>Тип</th><th>Ресурс</th><th>Когда брать</th></tr></thead>
                  <tbody>
                    <tr><td>Никель</td><td>20–30 тыс.</td><td>Штатный вариант, частая замена</td></tr>
                    <tr><td>Платина</td><td>40–60 тыс.</td><td>Средний вариант</td></tr>
                    <tr><td>Иридий</td><td>60–100 тыс.</td><td>Трудный доступ, холодный пуск</td></tr>
                  </tbody>
                </table>
              </Block>

              <Figure
                src="assets/guide/gap-gauge.webp"
                alt="Набор щупов для замера зазора свечи"
                caption="Щуп: пластина нужной толщины должна проходить с лёгким сопротивлением."
                credit="Фото: R. Henrik Nilsson / Wikimedia · CC BY 4.0"
                ratio="21 / 8"
              />

              <Block title="Три правила подбора">
                <ul className="list-disc space-y-1 pl-4">
                  <li>Берите артикул из карточки авто, а не «по объёму двигателя».</li>
                  <li>Проверьте зазор щупом даже у новой свечи: при ударе он меняется.</li>
                  <li>Не подгибайте боковой электрод отвёрткой — только специальным щупом с крючком.</li>
                </ul>
              </Block>
            </>
          )}

          {tab === 'when' && (
            <>
              <Block title="Что говорит регламент" accent>
                <ul className="space-y-1.5">
                  <li>Никелевые свечи — каждые 30 000 км или 2 года.</li>
                  <li>Иридиевые — 90 000 км или 4 года.</li>
                  <li>Если машина часто стоит на холостом ходу — сокращайте срок на 20–30%.</li>
                </ul>
              </Block>

              <Block title="Признаки, что пора менять">
                <ul className="list-disc space-y-1 pl-4">
                  <li>Двигатель троит, особенно на холодную.</li>
                  <li>Пуск зимой стал дольше, стартер крутит бодро.</li>
                  <li>Вырос расход топлива на 1–2 л.</li>
                  <li>Появился код пропусков зажигания (P0300–P0304).</li>
                  <li>Дёргается при разгоне, провал в тяге.</li>
                </ul>
              </Block>

              <Block title="Свеча не лечит всё">
                <p>
                  Если свеча мокрая или чёрная — ищите причину: форсунки, катушки, подсос воздуха,
                  давление топлива. Новая свеча даст эффект на неделю.
                </p>
              </Block>
            </>
          )}

          {tab === 'winter' && (
            <>
              <div className="guide-callout">
                <Snowflake className="mt-0.5 h-4 w-4 shrink-0 text-frost-400" />
                <div>
                  <b>В ХМАО зима жёстче регламента.</b> Морозы до −40 °C, короткие поездки,
                  прогревы на холостом ходу. Масло густеет, аккумулятор отдаёт меньше тока,
                  а нагар на электродах растёт быстрее.
                </div>
              </div>

              <Block title="Интервалы для −40 °C">
                <table className="guide-table">
                  <thead><tr><th>Тип свечи</th><th>Штат</th><th>ХМАО</th></tr></thead>
                  <tbody>
                    <tr><td>Никель</td><td>30 000 км</td><td>15 000 км</td></tr>
                    <tr><td>Иридий</td><td>90 000 км</td><td>45 000 км</td></tr>
                  </tbody>
                </table>
                <p className="text-[11.5px] text-[color:var(--text-muted)]">
                  Включите кнопку «−40 °C» в шапке — на карточках появится зимний интервал.
                </p>
              </Block>

              <Block title="Что реально помогает пуску">
                <ul className="list-disc space-y-1 pl-4">
                  <li>Свечи с исправным зазором: 0,1 мм лишнего уже заметны на морозе.</li>
                  <li>Живой аккумулятор: просадка ниже 10 В на старте гасит искру.</li>
                  <li>Чистые колпачки и катушки без трещин.</li>
                  <li>Масло по сезону: 0W вместо 5W/10W.</li>
                </ul>
              </Block>

              <Block title="Чего делать нельзя">
                <ul className="list-disc space-y-1 pl-4">
                  <li>Увеличивать зазор «для лучшей искры» — катушка не пробьёт.</li>
                  <li>Ставить свечу на 2 числа холоднее — забросает нагаром.</li>
                  <li>Менять одну свечу из четырёх.</li>
                </ul>
              </Block>
            </>
          )}

          {tab === 'wear' && (
            <>
              <Block title="Цвет нагара — короткая диагностика" accent>
                <table className="guide-table">
                  <thead><tr><th>Вид</th><th>Причина</th><th>Что делать</th></tr></thead>
                  <tbody>
                    <tr><td>Светло-серый</td><td>Норма</td><td>Продолжать эксплуатацию</td></tr>
                    <tr><td>Чёрный сухой</td><td>Богатая смесь, воздушный фильтр</td><td>Проверить фильтр, форсунки, ДМРВ</td></tr>
                    <tr><td>Чёрный масляный</td><td>Маслосъёмные колпачки, кольца</td><td>Компрессия, расход масла</td></tr>
                    <tr><td>Белый</td><td>Бедная смесь, перегрев</td><td>Проверить подсос, датчики, охлаждение</td></tr>
                    <tr><td>Красный</td><td>Присадки в топливе</td><td>Сменить заправку</td></tr>
                    <tr><td>Мокрый</td><td>Не работает цилиндр</td><td>Катушка, провода, форсунка</td></tr>
                  </tbody>
                </table>
              </Block>

              <Figure
                src="assets/guide/plug-worn.webp"
                alt="Старые свечи с нагаром и выгоревшими электродами"
                caption="Так выглядит износ: нагар, выгоревшие электроды, масляный след."
                credit="Фото: A7N8X / Wikimedia · CC BY-SA 3.0"
              />

              <Block title="Износ электродов">
                <p>
                  Нормальный износ — равномерное выгорание до 0,1–0,2 мм. Если один электрод
                  съеден сильнее — проблема в этом цилиндре, а не в свече. Трещина на изоляторе
                  или коричневое кольцо у основания — свечу менять сразу.
                </p>
              </Block>
            </>
          )}

          {tab === 'replace' && (
            <>
              <Block title="Что нужно">
                <p>Свечной ключ с карданом, динамометрический ключ, щуп, сжатый воздух или груша, магнит.</p>
              </Block>

              <Block title="Порядок работы">
                <Step n="1" title="Остудите двигатель">Алюминиевая головка на горячем моторе легко срывает резьбу.</Step>
                <Step n="2" title="Очистите колодец">Продуйте грязь, иначе она упадёт в цилиндр.</Step>
                <Step n="3" title="Снимите катушку или колпачок">Тяните за корпус, не за провод.</Step>
                <Step n="4" title="Выкрутите старую свечу">Ключ держите прямо, без перекоса.</Step>
                <Step n="5" title="Проверьте зазор">Щуп должен проходить с лёгким сопротивлением.</Step>
                <Step n="6" title="Вкрутите рукой">До упора, без ключа — так вы не сорвёте резьбу.</Step>
                <Step n="7" title="Затяните с моментом">20–25 Н·м для M14 в алюминиевой головке. Больше — нельзя.</Step>
                <Step n="8" title="Поставьте катушку и запустите">Проверьте, нет ли пропусков и запаха бензина.</Step>
              </Block>

              <div className="guide-callout guide-callout--warn">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amberGold-500" />
                <div>
                  <b>Главная ошибка.</b> Тянуть «до упора» без динамометрического ключа.
                  Резьба в головке мягкая, ремонт стоит дороже комплекта свечей.
                </div>
              </div>

              <Block title="Чек-лист перед выездом">
                <ul className="space-y-1">
                  {['Все свечи одной модели и одного зазора', 'Катушки и колпачки без трещин', 'Момент затяжки соблюдён', 'Нет ошибок пропусков зажигания'].map((x) => (
                    <li key={x} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                      <span>{x}</span>
                    </li>
                  ))}
                </ul>
              </Block>
            </>
          )}
          <p className="guide-credit px-1 pb-1 text-center">
            Фотографии: Wikimedia Commons (Public domain, CC BY 4.0, CC BY-SA 3.0).
            Показаны реальные свечи, а не рисунки.
          </p>
        </div>
      </div>
    </div>
  );
}
