import { useCallback, useEffect, useState } from 'react';

const STORAGE_KEY = 'nv86-garage';

/** Достаёт из localStorage список id машин; битые данные игнорирует. */
function readGarage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return [...new Set(parsed.filter((id) => id !== null && id !== undefined).map(String))];
  } catch {
    return [];
  }
}

/**
 * «Мой гараж» хранится только в браузере пользователя (localStorage).
 * Никаких серверов и отправки данных наружу.
 */
export default function useGarage() {
  const [garageIds, setGarageIds] = useState(readGarage);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(garageIds));
    } catch {
      /* localStorage unavailable */
    }
  }, [garageIds]);

  // Если гараж изменили в соседней вкладке — подхватываем изменения.
  useEffect(() => {
    const onStorage = (event) => {
      if (event.key === STORAGE_KEY) setGarageIds(readGarage());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const isInGarage = useCallback((id) => garageIds.includes(String(id)), [garageIds]);

  const toggleGarage = useCallback((car) => {
    const id = String(car.id);
    setGarageIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  }, []);

  const removeFromGarage = useCallback((id) => {
    const key = String(id);
    setGarageIds((prev) => prev.filter((item) => item !== key));
  }, []);

  const clearGarage = useCallback(() => setGarageIds([]), []);

  return { garageIds, isInGarage, toggleGarage, removeFromGarage, clearGarage };
}
