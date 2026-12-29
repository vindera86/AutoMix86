import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ArrowUp } from 'lucide-react';

/**
 * Кнопка «наверх» с гиперпрыжком: страница выматывается вверх, а поверх
 * экрана проносится поток частиц-искр со свечением у верхнего края.
 * Вся отрисовка — один canvas на ~1 секунду; в покое ничего не работает.
 */
export default React.memo(function ScrollToTop() {
  const [visible, setVisible] = useState(false);
  const [warping, setWarping] = useState(false);
  const warpingRef = useRef(false);
  const animRef = useRef(null);
  const warpStartRef = useRef(0);
  const warpDurationRef = useRef(1000);
  const canvasRef = useRef(null);

  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const isOver = window.scrollY > 300;
          setVisible((prev) => (prev !== isOver ? isOver : prev));
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Прерываем полёт, если пользователь сам взялся за колесо / тач / клавиши
  useEffect(() => {
    const stop = () => animRef.current?.cancel();
    const onKey = (e) => {
      if (['Escape', 'Home', 'PageUp', 'ArrowUp', ' '].includes(e.key)) stop();
    };
    window.addEventListener('wheel', stop, { passive: true });
    window.addEventListener('touchstart', stop, { passive: true });
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('wheel', stop);
      window.removeEventListener('touchstart', stop);
      window.removeEventListener('keydown', onKey);
      animRef.current?.cancel();
    };
  }, []);

  const scrollToTop = useCallback(() => {
    const reduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      window.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }
    if (warpingRef.current) return;

    const startY = window.scrollY;
    if (startY < 2) {
      window.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }

    const duration = Math.min(1200, Math.max(760, 680 + Math.sqrt(startY) * 9));
    warpStartRef.current = performance.now();
    warpDurationRef.current = duration;
    warpingRef.current = true;
    setWarping(true);

    let raf = 0;
    const cancel = () => {
      cancelAnimationFrame(raf);
      animRef.current = null;
      warpingRef.current = false;
      setWarping(false);
    };
    const step = (now) => {
      const t = Math.min(1, Math.max(0, (now - warpStartRef.current) / duration));
      const eased = t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;
      window.scrollTo(0, Math.round(startY * (1 - eased)));
      if (t < 1) {
        raf = requestAnimationFrame(step);
      } else {
        cancel();
      }
    };
    raf = requestAnimationFrame(step);
    animRef.current = { cancel };
  }, []);

  // Частицы гиперпрыжка: живут только пока warping === true
  useEffect(() => {
    if (!warping) return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const light = document.documentElement.classList.contains('light');
    const palette = light
      ? [
          [240, 120, 50],
          [217, 98, 31],
          [30, 130, 160],
        ]
      : [
          [255, 186, 96],
          [255, 244, 214],
          [96, 196, 226],
        ];
    const pick = () => {
      const r = Math.random();
      return r < 0.5 ? palette[0] : r < 0.72 ? palette[2] : palette[1];
    };
    const rand = (a, b) => a + Math.random() * (b - a);

    let w = 0;
    let h = 0;
    let particles = [];
    let sparks = [];

    const setup = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(170, Math.max(90, Math.round((w * h) / 9500)));
      particles = Array.from({ length: count }, () => ({
        x: rand(-0.04 * w, 1.04 * w),
        y: rand(-0.05 * h, 1.12 * h),
        delay: rand(0, 0.24),
        speed: rand(0.75, 1.55),
        len: rand(0.55, 1.5),
        size: rand(0.8, 2.5),
        drift: rand(-22, 22),
        phase: rand(0, Math.PI * 2),
        color: pick(),
      }));
      sparks = Array.from({ length: 55 }, () => ({
        x: rand(0, w),
        y: rand(0, h * 1.05),
        delay: rand(0, 0.3),
        speed: rand(0.55, 1.15),
        size: rand(0.7, 1.6),
        drift: rand(6, 20),
        phase: rand(0, Math.PI * 2),
        color: pick(),
      }));
    };

    let raf = 0;
    let stopped = false;

    const draw = (now) => {
      if (stopped) return;
      const duration = warpDurationRef.current || 1000;
      const t = Math.min(1, Math.max(0, (now - warpStartRef.current) / duration));
      const pulse = Math.sin(t * Math.PI);

      ctx.clearRect(0, 0, w, h);

      // Лёгкое затемнение/высветление кадра — глубина кадра
      ctx.globalCompositeOperation = 'source-over';
      if (pulse > 0.01) {
        ctx.fillStyle = light
          ? `rgba(255, 255, 255, ${0.06 * pulse})`
          : `rgba(8, 10, 14, ${0.12 * pulse})`;
        ctx.fillRect(0, 0, w, h);
      }

      // Свечение-воронка у верхнего края
      const maxDim = Math.max(w, h);
      const radius = maxDim * (0.12 + 0.5 * t);
      const bx = w * 0.5;
      const by = h * 0.16;
      const bloom = Math.sin(Math.min(1, t * 1.12) * Math.PI);
      if (bloom > 0.01) {
        const g = ctx.createRadialGradient(bx, by, 0, bx, by, radius);
        if (light) {
          g.addColorStop(0, `rgba(255, 170, 90, ${0.34 * bloom})`);
          g.addColorStop(0.45, `rgba(240, 120, 50, ${0.14 * bloom})`);
          g.addColorStop(1, 'rgba(240, 120, 50, 0)');
        } else {
          g.addColorStop(0, `rgba(255, 206, 140, ${0.42 * bloom})`);
          g.addColorStop(0.32, `rgba(240, 120, 50, ${0.2 * bloom})`);
          g.addColorStop(0.62, `rgba(89, 184, 213, ${0.12 * bloom})`);
          g.addColorStop(1, 'rgba(89, 184, 213, 0)');
        }
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      }

      ctx.globalCompositeOperation = light ? 'source-over' : 'lighter';
      ctx.lineCap = 'round';

      // Длинные скоростные полосы
      for (const p of particles) {
        const lt = (t - p.delay) / (1 - p.delay);
        if (lt <= 0 || lt >= 1) continue;
        const eased = lt * lt;
        const travel = eased * (h * 1.18 + 220) * p.speed;
        const headY = p.y - travel;
        const len = (16 + 170 * eased) * p.len * p.speed;
        const tailY = headY + len;
        if (headY > h + 20 || tailY < -40) continue;

        const sway =
          Math.sin(lt * Math.PI + p.phase) * p.drift * (0.35 + lt) +
          (p.x - w * 0.5) * 0.14 * eased;
        const hx = p.x + sway;
        const tx = p.x + sway * 0.72;
        const fade =
          Math.min(1, lt * 7) * (lt > 0.8 ? Math.max(0, (1 - lt) / 0.2) : 1);
        if (fade <= 0.01) continue;

        const [r, g, b] = p.color;
        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${0.14 * fade})`;
        ctx.lineWidth = p.size * 2.4;
        ctx.beginPath();
        ctx.moveTo(tx, tailY);
        ctx.lineTo(hx, headY);
        ctx.stroke();

        ctx.strokeStyle = light
          ? `rgba(${r}, ${g}, ${b}, ${0.82 * fade})`
          : `rgba(255, 242, 220, ${0.82 * fade})`;
        ctx.lineWidth = p.size * 0.72;
        ctx.beginPath();
        ctx.moveTo(tx, tailY);
        ctx.lineTo(hx, headY);
        ctx.stroke();

        if (p.size > 1.1) {
          ctx.fillStyle = light
            ? `rgba(${r}, ${g}, ${b}, ${0.9 * fade})`
            : `rgba(255, 246, 228, ${0.9 * fade})`;
          ctx.beginPath();
          ctx.arc(hx, headY, p.size * 0.95, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Мелкие искры-пылинки
      for (const s of sparks) {
        const raw = (t - s.delay) / (1 - s.delay);
        if (raw <= 0) continue;
        const st = Math.min(1, raw);
        const y = s.y - st * (h * 0.95 + 140) * s.speed;
        if (y < -20) continue;
        const x = s.x + Math.sin(st * Math.PI * 5 + s.phase) * s.drift;
        const fade = Math.min(1, st * 8) * (1 - st * st);
        if (fade <= 0.01) continue;
        const [r, g, b] = s.color;
        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${0.75 * fade})`;
        ctx.lineWidth = s.size;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + s.size * (2.5 + st * 3));
        ctx.stroke();
        ctx.fillStyle = light
          ? `rgba(${r}, ${g}, ${b}, ${0.9 * fade})`
          : `rgba(255, 240, 210, ${0.9 * fade})`;
        ctx.beginPath();
        ctx.arc(x, y, s.size * 0.85, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalCompositeOperation = 'source-over';
      if (t < 1) raf = requestAnimationFrame(draw);
    };

    setup();
    window.addEventListener('resize', setup);
    raf = requestAnimationFrame(draw);

    return () => {
      stopped = true;
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', setup);
    };
  }, [warping]);

  if (!visible && !warping) return null;

  return (
    <>
      {warping && <canvas ref={canvasRef} className="warp-canvas" aria-hidden="true" />}
      <button
        onClick={scrollToTop}
        aria-label="Прокрутить наверх"
        title="Наверх"
        className={`scroll-top-btn fixed bottom-6 right-6 z-40 flex items-center justify-center h-12 w-12 rounded-xl bg-carbon-900 text-amberGold-400 hover:text-slate-950 hover:bg-amberGold-500 border border-amberGold-500/40 shadow-xl transition-transform hover:-translate-y-1 active:scale-95 cursor-pointer${warping ? ' is-warping' : ''}`}
      >
        <ArrowUp className="w-5 h-5 stroke-[2.5]" />
      </button>
    </>
  );
});
