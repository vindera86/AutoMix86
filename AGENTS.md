# AGENTS.md — NV86 AuToMix

Гид по проекту для новых AI-моделей и новых чатов. Прочитай этот файл и
`.agents/rules/nv86-automix.md` до первых правок: здесь — как устроен сайт и
где что менять, там — обязательные правила стека, дизайна и деплоя.

## 1. Что это за проект

**NV86 AuToMix** — статическое одностраничное приложение (SPA) на React + Vite
без собственного бэкенда и базы данных. Это каталог техкарт автомобилей:

- **870 конфигураций**, **34 марки** (LADA — 83 записи, Toyota — 245);
- карточки с фото/рендерами, свечами NGK/Denso, типом привода ГРМ, дворниками
  и иконкой типа кузова;
- техкарта автомобиля (модальное окно): свечи, ГРМ, ремни и ролики,
  зажигание (катушки, бронепровода, модули), дворники, комплекты;
- 9 направлений расходников в техкарте, сравнение до 3 авто, «Мой гараж»,
  VIN/номер рамы, обучающий раздел по свечам;
- тема «день/ночь» и зимний режим −40 °C.

Пользовательские данные хранятся только в браузере (`localStorage`). Сервера,
авторизации, корзины, оплаты и чата в приложении **нет**. Любые новые
«серверные» функции потребуют отдельного бэкенда или BaaS — не изобретай его
молча, сначала согласуй.

## 2. Быстрый старт

Проект обычно лежит в `C:\Users\Diana\Desktop\nv86-automix` (если сессия
открыта в другой папке — сначала найди `package.json` и `src/App.jsx`).

```powershell
npm.cmd install          # зависимости
npm.cmd run dev          # http://localhost:5173
npm.cmd run build        # production-сборка в dist/
npm.cmd run preview -- --port 4173 --strictPort
```

- В Windows PowerShell используй **`npm.cmd`**, а не `npm` (политика выполнения
  блокирует `npm.ps1`).
- Для человека есть `start-local.bat` в корне.
- `vite.config.js`: `base: './'` — все пути в `src/` должны начинаться с
  `assets/...` (без ведущего `/`), в `index.html` — с `./assets/...`.

## 3. Карта проекта

```
index.html                  HTML-оболочка, тема до первой отрисовки, root
package.json                React 18, Vite 6, Tailwind 3, lucide-react
vite.config.js              base: './', плагин React, dev-сервер на порту 5173
tailwind.config.js          цвета (carbon/amberGold/frost/steel), шрифты
src/
  main.jsx                  #root, StrictMode, index.css + styles/theme.css
  App.jsx                   всё состояние, фильтры, URL, модалки, localStorage
  index.css                 базовые стили + Tailwind
  styles/theme.css          дизайн-слой поверх (карточки, панели, drawer'ы)
  components/
    Header.jsx              навигация, мобильное меню, тема, сравнение, гараж
    Hero.jsx                первый экран: фото-фон, оффер, статы, inline VIN
    HeroSlider.jsx          фоновый слайдер: автопрокрутка, стрелки, точки, свайп
    VehiclePicker.jsx       пошаговый подбор: марка → модель → двигатель → год
    PickerHint.jsx          тонкая подсказка над подбором, пока каталог заперт
    AmbientSky.jsx          фон
    FilterBar.jsx           компактная панель каталога: счётчик, быстрые фильтры, сброс
    CarCard.jsx             карточка (React.memo): фото, иконка кузова, факты, вкладки
    CardReveal.jsx          появление карточек при скролле (общий IntersectionObserver)
    CarBodyIcon.jsx         8 SVG-силуэтов кузова
    TableView.jsx           табличный режим каталога
    CarDetailModal.jsx      техкарта (lazy): 6 вкладок, панель «Системы авто»
    BeltDiagrams.jsx        SVG-схемы ГРМ (ремень/цепь) и навесных ремней
    CompareDrawer.jsx       сравнение до 3 авто
    GarageDrawer.jsx        «Мой гараж» из localStorage
    SparkPlugGuideModal.jsx обучающий гид по свечам (lazy, 7 вкладок)
    LiquidTabs.jsx          анимированные вкладки (items/value/onChange/size)
    ThemeToggle.jsx         переключатель темы
    QuickResultBanner.jsx   подсказки по быстрым фильтрам
    VinDecodeBanner.jsx     баннер результата VIN
    WiperMountIcons.jsx     10 типов креплений дворников
    WiperMountsCatalogModal.jsx  каталог креплений
    Footer.jsx, Toast.jsx, ScrollToTop.jsx, Reveal.jsx
  hooks/
    useGarage.js            localStorage `nv86-garage`
    useBodyScrollLock.js    блокировка скролла body
    useDialogFocus.js       фокус в диалогах, Esc, возврат фокуса
  utils/
    parts.js                9 групп запчастей, getPartInfo, getKits
    plugText.js             разбор строк Denso/NGK: деление по `/` и `|` только вне скобок
    smartSearch.js          поиск, title, бейджи ГРМ, разбор характеристик
    carImages.js            getCarImage → { src, kind: 'render' | 'photo' }
    carBodyType.js          getCarBodyType(car) → тип кузова для иконки
    vinDecoder.js           VIN/рамный номер, NHTSA vPIC, кэш
    vinMatch.js             сопоставление VIN с карточками каталога
    vinRules.js             офлайн-правила VDS (VAG и другие марки)
    highlightMatch.jsx      подсветка совпадений поиска
    scrollToSection.js      плавный скролл с учётом шапки
  data/
    cars.json               870 конфигураций; схема ниже
    ladaParts.js            справочник запчастей LADA/ВАЗ
    carPhotos.json          фото Exist по id (550 карточек, не-LADA)
    carGallery.json         wiki-фото по id для карточек без фото Exist (277)
    vinWmi.js               офлайн-справочник WMI (первые 3 символа VIN)
public/assets/              cars/, guide/, mounts/, plugs/, logo.*
dist/                       результат сборки (не редактировать вручную)
.agents/rules/              правила проекта (читать обязательно)
.github/workflows/          deploy.yml — автодеплой на GitHub Pages
```

В корне есть посторонние аудит- и бенчмарк-скрипты (`audit_*.cjs`,
`perf_*.cjs`, `verify_*.cjs`, `test_*.cjs`, `detect_cards.py`, `crop_*.py` и
т.п.) — они не относятся к приложению. Не удаляй и не правь их без запроса.

## 4. Как работает приложение

### Данные

`src/data/cars.json` — массив объектов:

```json
{
  "id": 1, "brand": "LADA", "family": "Lada Vesta",
  "model": "Vesta I / Cross / SW / NG", "engine": "...", "years": "2015–...",
  "oem": "...", "ngk": "...", "denso": "...", "bosch": "...",
  "thread": "...", "intervalNormal": "...", "intervalWinter": "...",
  "timing": "...", "belts": "...", "wipers": "..."
}
```

- `id` — уникальный числовой идентификатор (используется в `?car=`, гараже,
  сравнении, фото).
- `brand`/`family` — по ним строятся фильтры и группировка; сохраняй
  существующие написания (`LADA`, `Lada Vesta`, `Volkswagen`, ...). Бренд в
  данных — `LADA` (заглавными), поэтому в `?brand=` и подписях используй его.
- `timing` — строка с описанием привода ГРМ; `getTimingBadge` определяет тип
  (`chain`/`gear`/`belt`/`none`/`unknown`) для бейджа и фильтра «Цепь».
  `unknown` (`ГРМ по VIN`) ставится карточкам, где тип привода не подтверждён
  (например, новые карточки Toyota с заглушкой «Уточнять по VIN (привод ГРМ)»).
- Для LADA `getPartInfo` берёт `belts/rollers/coils/wires/modules` из
  `src/data/ladaParts.js`; остальные бренды используют поля `cars.json` и
  статусы «по VIN»/«не применяется».
- `denso` — строка по каталогу Denso 2020: `PLUG (номер, зазор GAP) / TT / IRTT (Iridium TT)`,
  у многомоторных авто группы через `|` (`ENGINE: ...`), дизели — `накал Denso DG-xxx (V)`,
  непокрытые моторы помечены «нет в каталоге 2020» (подробности и исключения — в `SOURCES.md` §3).
  Разбор строк в UI идёт через `src/utils/plugText.js` (`splitTopLevel`, `stripParens`,
  `parseDensoGroups`): `/` и `|` внутри скобок (даты, перечисления моторов) не считаются разделителями.

`App.jsx` загружает `cars.json` через `fetch(carsUrl)` (`?url` из Vite),
фильтрует `useMemo`, сортирует, показывает по 24 карточки и синхронизирует
параметры с URL.

### URL-параметры

`brand`, `family`, `engine`, `year`, `q`, `filter` (`chain|iridium|vin`),
`view` (`table|grid`), `car` (id для глубокой ссылки на техкарту).
При изменении логики фильтров проверяй, что ссылка воспроизводит состояние.

### localStorage

| Ключ | Смысл |
|---|---|
| `nv86-theme` | тема `dark`/`light` (читается до первой отрисовки в `index.html`) |
| `nv86-winter` | зимний режим −40 °C (`true`/`false`) |
| `nv86-garage` | JSON-массив строковых id машин гаража |
| `nv86-vin-cache-v1` | кэш ответов VIN-декодера |

Сравнение в localStorage не сохраняется. `useGarage` слушает событие
`storage`, поэтому гараж синхронизируется между вкладками.

### UI-потоки

- `App.jsx` владеет всем состоянием; дочерние компоненты получают данные и
  колбэки пропсами. `CarCard` обёрнут в `React.memo` — сохраняй стабильность
  пропсов (`useCallback` в App).
- Первый экран (`Hero.jsx` + `HeroSlider.jsx`) — без обычного поля поиска:
  фоном во всю секцию идёт слайдер из 5 реальных студийных кадров
  (`public/assets/hero/car-hero.webp` и `public/assets/cars/{suv,sedan,hatch,van}.jpg`).
  Кадры сменяются плавным crossfade по `opacity` с лёгким `transform: scale`,
  поверх — тёмный градиент, слева оффер, статы из данных, кнопки
  «Подобрать по авто» и «Проверить VIN». Автопрокрутка (6.5 с) встаёт на паузу
  по кнопке, при наведении, вне экрана и в фоновой вкладке; есть стрелки,
  точки с прогрессом и свайп. Первый экран остаётся тёмным в обеих темах,
  поэтому текст и inline-панель VIN читаемы и в light-теме.
- `VehiclePicker.jsx` живёт в секции `#filters` перед `main#catalog`: шаги
  `марка → модель → двигатель → год`, поиск по вариантам, пресеты года,
  чипы выбранного и CTA-скролл к каталогу. Шаги «Модель» и «Двигатель»
  заблокированы, пока не выбрана марка; плитки «Все марки» нет.
- Пока каталог заперт (`catalogLocked = !selectedBrand && !queryActive`), над
  подборщиком показывается тонкая подсказка `PickerHint`: «Начните с марки —
  выберите её в подборе ниже, и каталог откроется сразу. Или проверьте VIN /
  номер кузова» (ссылка раскрывает inline-панель VIN), справа — счётчик
  `N марки · M конфигураций`. `main#catalog` с `FilterBar` и сеткой в этом
  состоянии не монтируется. После выбора марки или активного поиска/VIN
  подсказка сворачивается через `grid-template-rows` + opacity, и каталог
  появляется. Пункт «Каталог» в шапке, пока каталог заперт, ведёт к поиску
  марки в подборе.
- `FilterBar.jsx` в каталоге — только компактная панель результатов: счётчик,
  быстрые фильтры `LiquidTabs` (`all|chain|iridium|vin`), бейдж и сброс.
- VIN-поток: кнопка «Проверить VIN» в Hero или пункт «VIN» в шапке раскрывает
  inline-панель `#vin-check` (`#vin-input`) и фокусирует поле; статус
  декодирования живой (локально + NHTSA), Enter скроллит к каталогу, Escape
  сначала очищает запрос, затем закрывает панель. При `?q=...` панель
  открывается сразу. Закрытие панели очищает поиск.
- Модалки техкарты и гида грузятся лениво (`lazy`/`Suspense`); сравнение и
  гараж — обычные условно рендерящиеся drawer'ы с `useDialogFocus` и
  `useBodyScrollLock`.
- В техкарте 6 вкладок: `plugs`, `timing`, `drive`, `ignition`, `wipers`,
  `kits`. Сверху — панель «Системы авто» (`.sys-panel` / `.sys-rail`) с
  9 плитками направлений, клик по плитке переключает вкладку через
  `GROUP_TAB`/`ACTIVE_GROUP`.
- Карточки каталога оборачиваются в `CardReveal` (появление при скролле через
  общий `IntersectionObserver`), схемы в техкарте рисует `BeltDiagrams`.
- Иконка кузова в карточке — `CarBodyIcon` + `getCarBodyType`; тип вычисляется
  эвристикой по `brand/family/model` (8 вариантов, все 870 записей покрыты).

## 5. Как добавить новую модель

1. Найди в `src/data/cars.json` последний `id` и добавь новую запись **с
   уникальным id**, заполнив все поля (пустых строк лучше избегать; если
   артикул не применяется — явно напиши это, как в существующих записях).
2. Если у модели есть реальное фото Exist — добавь его в
   `src/data/carPhotos.json` по id. Для LADA проверь/добавь правило в
   `src/utils/carImages.js` (`LADA_FAMILIES`) и рендер в
   `public/assets/cars/lada/`. Если фото Exist нет, можно указать файл в
   `src/data/carGallery.json` (`public/assets/cars/wiki/`), иначе сработает
   сток по типу кузова (4 студийных снимка).
3. Для LADA/ВАЗ при новом моторе добавь правило в `src/data/ladaParts.js`
   (ключ семейства и `rollers/accessoryRoller/coils/wires/modules` со
   статусами `exact|vin|none`) и проверь, что функция возвращает правило для
   новой записи. Все 83 текущие записи должны оставаться покрытыми.
4. Проверь тип кузова: `getCarBodyType(car)` в `src/utils/carBodyType.js`. Для
   нового семейства/кузова при необходимости добавь условие в подходящую
   ветку бренда.
5. Сборка и проверка:
   `npm.cmd run build`, затем preview и открытие `/?car=<id>`: карточка,
   иконка, все вкладки техкарты, фильтры, мобильная ширина. Полезно прогнать
   быстрый Node-скрипт: сколько всего записей, сколько без правила
   `getLadaParts`/`getCarBodyType`.
6. Не забудь проверить, что счётчики в `Hero.jsx` (`totalCars`, `brandCount`
   по `carsData`), `VehiclePicker.jsx` (`brandCounts`, `familyCounts`),
   `FilterBar.jsx` и `CarDetailModal.jsx` (`PART_GROUPS.length`, `partCount`)
   берут числа из данных, а не захардкожены.

## 6. Как добавить направление запчастей

1. `src/utils/parts.js`: добавь группу в `PART_GROUPS` (`id`, `label`, `hint`,
   `icon`, `accent`) и обработай её в `getPartInfo`.
2. `src/components/CarDetailModal.jsx`: `TAB_MAP`, `GROUP_TAB`, `ACTIVE_GROUP`,
   `GROUP_ICONS`, блок рендера вкладки. Если направление относится к
   существующей вкладке (например, зажигание) — встрой блок в неё.
3. Для LADA добавь поля в правила `src/data/ladaParts.js`.
4. `getKits`/`countCarParts` при необходимости; тексты «N направлений»
   подтянутся автоматически из `PART_GROUPS.length`.
5. Проверь плитку в панели «Системы авто» техкарты (`.sys-rail`), заголовок
   и мобильную раскладку.

## 7. Стили и производительность

- `src/index.css` — база и Tailwind; `src/styles/theme.css` — дизайн-слой.
  Не дублируй правила из theme.css в Tailwind-классах компонентов.
- Тема переключается классом на `<html>`; переходы темы — только
  `background-color`, `color`, `border-color`. Не возвращай `transition: all`
  на массовые элементы.
- Уже сделано (не откатывать): без `filter: drop-shadow`/`backdrop-filter` на
  карточках и оверлеях; `will-change` только на реально анимируемых
  transform-элементах; `content-visibility: auto` с `contain-intrinsic-size`
  для карточек; `React.memo` у `CarCard`, `Hero`, `FilterBar`, `PickerHint`,
  `Header`, drawer'ов и lazy-модалок; `useMemo` для тяжёлых вычислений
  (в `CompareDrawer` — строго **до** `if (!isOpen) return null`).
- Каталог не монтирует `main#catalog` (панель результатов и карточки), пока не
  выбрана марка (исключение — активный поиск/VIN): над подборщиком остаётся
  только тонкая подсказка `PickerHint`, которая сворачивается после выбора.
- `HeroSlider`, `VehiclePicker` и `PickerHint` анимируются только `transform`/`opacity`
  и CSS-переходами без `backdrop-filter`/`filter`: автопрокрутка слайдера
  замирает по паузе, при наведении, вне экрана и в фоновой вкладке;
  `prefers-reduced-motion` отключает анимации, автопрокрутку и прячет кнопку
  паузы. Inline-панель VIN раскрывается через `grid-template-rows` + opacity,
  без перезагрузки страницы. Для фона первого экрана используются только
  реальные студийные снимки (`hero/car-hero.webp` и `cars/{suv,sedan,hatch,van}.jpg`).
- Шрифты системные, `antialiased` на `body` не добавлять.
- Изображения: только реальные фото/рендеры в `webp/png/jpg`, `loading="lazy"`,
  `decoding="async"`. Для креплений дворников и свечей запрещены примитивные
  цветные SVG-заглушки.
- Дизайн: тёмная угольная тема, акцент `#F07832`, без «кислотных» градиентов
  и типовых ИИ-карточек. Соблюдай существующую сетку и отступы.
- Доступность: у иконочных кнопок есть `aria-label`, у диалогов —
  `role="dialog"`, `aria-modal`, `useDialogFocus` (Esc, ловушка фокуса,
  возврат), у вкладок — корректные роли из `LiquidTabs`. Не ломай это.

## 8. Проверка изменений

Минимум для любой правки:

```powershell
npm.cmd run build
```

После UI-правок — запустить preview и проверить в браузере:

- десктоп `1440×900` и мобильный `390×844` / `412×915`;
- нет ошибок в консоли и горизонтального переполнения;
- работают фильтры, поиск, `?car=<id>`, закрытие модалок по Esc/оверлею,
  вкладки, сравнение (лимит 3), гараж (сохранение после перезагрузки).

Для автоматических проверок в проекте есть `puppeteer-core` (Chrome:
`C:\Program Files\Google\Chrome\Application\chrome.exe`). Временные скрипты и
скриншоты называй `tmp-*` и удаляй после проверки; preview-сервер после теста
останавливай, чтобы не занимать порт 4173.

## 9. Git, сборка и деплой

- Репозиторий: `https://github.com/vindera86/AutoMix86`, ветка `main`.
- Сайт: `https://vindera86.github.io/AutoMix86/` (GitHub Pages, публичный
  репозиторий).
- `.github/workflows/deploy.yml` при пуше в `main` выполняет `npm ci`,
  `npm run build` и деплой `dist/` на Pages. В настройках репозитория
  Pages → Source должен быть выбран **GitHub Actions**.
- Публикация: `git status` → осмысленный коммит → `git push origin main`.
  Не пушь незапрошенные изменения; не переписывай чужую историю.
- Никогда не коммить пароли, токены, ключи и временные файлы. Старый
  FTP-хостинг отброшен — сайт живёт только на GitHub Pages.
- Если сборка упала — сначала прочитай ошибку; типичные причины:
  забытый импорт, синтаксис в `carBodyType.js`/`ladaParts.js`, невалидный JSON
  в `cars.json`, несуществующий путь к ассету.

## 10. Чек-лист перед финальным ответом

- [ ] `npm.cmd run build` проходит без ошибок.
- [ ] Изменения проверены на десктопе и мобильном, консоль чиста.
- [ ] Не откатаны оптимизации из раздела 7.
- [ ] Временные `tmp-*` файлы и фоновые серверы убраны.
- [ ] Секреты не попали в код/коммит.
- [ ] Если просили запушить — коммит и push выполнены, рабочее дерево чистое.
- [ ] В ответе — что изменено, как проверено и что осталось (если что-то).
