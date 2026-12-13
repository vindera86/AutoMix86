# Правила проекта NV86 AuToMix (`RULES.md`)

> Эта инструкция хранится в корне проекта и дублируется в `.agents/rules/nv86-automix.md` для автоматического применения ИИ-ассистентом.

## 1. Архитектура и ключевые файлы
- **Стек:** React + Vite + Tailwind CSS + `lucide-react` (анимации — CSS, без `framer-motion`).
- **Каталог авто:** `src/data/cars.json` (`646` конфигураций, 34 марки), декодер VIN: `src/utils/vinDecoder.js`.
- **Обучение по свечам:** `src/components/SparkPlugGuideModal.jsx` — 7 вкладок с реальными фото из каталогов NGK и Denso (`public/assets/plugs/*.webp`), фиксированной высотой `h-[90vh] sm:h-[88vh]` (без скачков) и полноэкранным зумом.
- **Мобильное меню:** `src/components/Header.jsx` — на экранах `< 768px` (Samsung S24 Ultra и др.) используется выдвижной Side Drawer справа («Меню»).

## 2. Требования к графике и шрифтам
- Для креплений дворников и свечей используются реальные/студийные фото (`public/assets/mounts/*.png`, `public/assets/plugs/*.webp`), без примитивных SVG-заглушек.
- Все пути к ассетам в компонентах пишутся относительно без `/` в начале (`assets/...`), в `vite.config.js` используется `base: './'`.
- Основной шрифт: **системный стек** (`-apple-system`, `Segoe UI`, `Roboto`, `Arial`), моноширинный: `ui-monospace` / `Consolas` (`index.html`, `src/index.css`, `tailwind.config.js`). Внешние шрифты не грузятся — сайт должен работать офлайн.
- Не использовать `antialiased` на `body` (истончает белый текст на тёмном фоне) и тяжёлый `backdrop-blur` / `will-change-transform` на полноэкранных модалках.

## 3. Команды и проверка (Windows PowerShell)
- Быстрый запуск для человека: двойной клик по `start-local.bat` — ставит зависимости (если нужно), поднимает сервер и открывает браузер.
- Локальный запуск: `npm.cmd run dev` (`http://localhost:5173/`).
- Сборка: `npm.cmd run build`.
- После изменений проверять десктоп (`1440×900`) и мобильную версию (`412×915`, `375×812`) в браузере (0 ошибок в консоли, без горизонтального скролла).

## 4. Публикация и безопасность
- **Живой сайт:** https://vindera86.github.io/AutoMix86/ (GitHub Pages, бесплатно и работает в РФ без VPN).
- **Репозиторий GitHub:** https://github.com/vindera86/AutoMix86 (ветка `main`, **`Public`** для бесплатного GitHub Pages).
- **Pages включается один раз вручную:** Settings → Pages → Build and deployment → Source: **GitHub Actions**. Автоматически это сделать нельзя — `GITHUB_TOKEN` в workflow не имеет прав на создание Pages-сайта, и первый деплой падает с `Get Pages site failed`.
- **Обновление сайта на проде:**
  ```powershell
  git add .
  git commit -m "Обновление сайта"
  git -c credential.helper=manager push origin main
  ```
- Через ~30–60 секунд после `git push` GitHub Actions (`.github/workflows/deploy.yml`) автоматически обновит https://vindera86.github.io/AutoMix86/.
- Запрещено сохранять токены и секреты в файлы репозитория.
