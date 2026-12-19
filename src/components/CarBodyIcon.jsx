import React from 'react';
import { getCarBodyType } from '../utils/carBodyType';

/**
 * Силуэты кузовов для карточек. Рисуются линиями в одном стиле (viewBox 64×34),
 * поэтому наследуют цвет и выглядят одинаково в тёмной и светлой темах.
 */
const SHAPES = {
  sedan: (
    <>
      <path d="M4 24v-2.6c0-2.7 1.6-4.3 4.2-4.9l7.2-1.4 6-5.6h14.9l7.4 5.7 9.7 1.4c3.1.5 4.8 2.5 5.2 5.2V24" />
      <path d="M4 24h7.4M20.6 24h22.8M52.6 24h7.6" />
      <path d="M24.7 14.6 29.2 10h7.4v4.6zM38.7 10h2.7l5.4 4.6h-8.1z" />
      <circle cx="16" cy="24.3" r="4.6" />
      <circle cx="48" cy="24.3" r="4.6" />
    </>
  ),
  hatch: (
    <>
      <path d="M4 24v-2.6c0-2.7 1.6-4.3 4.2-4.9l7.4-1.4 6-5.8h19.2l7.8 5.9 7.7 1.3c2.9.5 4.6 2.4 5 5V24" />
      <path d="M4 24h7.4M20.6 24h22.8M52.6 24h7.2" />
      <path d="M24.9 14.6 29.4 9.9h8.4v4.7zM39.6 9.9h2.8l5.8 4.7h-8.6z" />
      <circle cx="16" cy="24.3" r="4.6" />
      <circle cx="48" cy="24.3" r="4.6" />
    </>
  ),
  wagon: (
    <>
      <path d="M4 24v-2.6c0-2.7 1.6-4.3 4.2-4.9l7.4-1.4 6-5.9h23l6.6 5.7 7 1.2c2.5.5 4 2.2 4.4 4.7V24" />
      <path d="M4 24h7.4M20.6 24h22.8M52.6 24h10" />
      <path d="M24.8 14.4 29.2 9.9h7.6v4.5zM38.4 9.9h4.4v4.5h-4.4zM44.4 9.9h.8l6.3 4.5h-7.1z" />
      <circle cx="16" cy="24.3" r="4.6" />
      <circle cx="48" cy="24.3" r="4.6" />
    </>
  ),
  suv: (
    <>
      <path d="M4 24v-3.2c0-2.7 1.4-4.3 3.9-5.1l7.5-2 6.3-6.2h20.6l7.8 6.3 8.7 1.6c2.6.5 4.1 2.5 4.4 5.2V24" />
      <path d="M4 24h7.1M20.9 24h22.2M52.9 24h10.3" />
      <path d="M25 13.8 29.6 8.6h8.4v5.2zM40 8.6h3.6l6.2 5.2h-9.8z" />
      <circle cx="16" cy="24.2" r="4.9" />
      <circle cx="48" cy="24.2" r="4.9" />
    </>
  ),
  pickup: (
    <>
      <path d="M4 24v-3c0-2.6 1.4-4.2 4-5l7.4-1.9 6.2-6h14.8l6.5 6.2v.7h15.7c1.6 0 2.9 1.2 2.9 2.8V24" />
      <path d="M4 24h7.4M20.6 24h22.8M52.6 24h8.9" />
      <path d="M25 14.2 29.5 9.2h6.8v5zM37.8 9.2h.4l4.4 4.3" />
      <circle cx="16" cy="24.3" r="4.6" />
      <circle cx="48" cy="24.3" r="4.6" />
    </>
  ),
  van: (
    <>
      <path d="M4 24v-7.8c0-2.6 1.2-4.4 3.5-5.2l4.8-1.8 6.3-3.7h32.2l6.7 3.4c2 .6 3.3 2.3 3.6 4.6V24" />
      <path d="M4 24h7.4M20.6 24h22.8M52.6 24h9.6" />
      <path d="M13.5 15 18.8 7.2h7.8V15zM28.5 7.3h6.8v7.7h-6.8zM37 7.3h7.5v7.7H37z" />
      <circle cx="16" cy="24.3" r="4.6" />
      <circle cx="48" cy="24.3" r="4.6" />
    </>
  ),
  minivan: (
    <>
      <path d="M4 24v-4.5c0-2.6 1.4-4.3 4-5.1l6.6-2 7-4.9h30.6l5.4 4.2c1.8.6 3 2.3 3.3 4.5V24" />
      <path d="M4 24h7.4M20.6 24h22.8M52.6 24h8.6" />
      <path d="M12.8 15.6 20 9.4h8v6.2zM30 9.4h7.2v6.2H30zM39 9.4h8.4l5.3 6.2H39z" />
      <circle cx="16" cy="24.3" r="4.6" />
      <circle cx="48" cy="24.3" r="4.6" />
    </>
  ),
  coupe: (
    <>
      <path d="M4 24v-2.4c0-2.4 1.5-3.9 3.8-4.4l7.8-1.3 6.2-4.6h15l8.6 4.6 11.5 1.2c3.1.4 5 2.3 5.5 4.9V24" />
      <path d="M4 24h7.4M20.6 24h22.8M52.6 24h8.3" />
      <path d="M25.3 15.2 29.6 11.9h6.8v3.3zM38.3 11.9h1.8l6.6 3.3h-8.4z" />
      <circle cx="16" cy="24.3" r="4.6" />
      <circle cx="48" cy="24.3" r="4.6" />
    </>
  ),
};

export default function CarBodyIcon({ car, className = '' }) {
  const body = getCarBodyType(car);
  return (
    <span
      className={`car-body-icon${className ? ` ${className}` : ''}`}
      role="img"
      aria-label={`Тип кузова: ${body.label}`}
      title={`Тип кузова: ${body.label}`}
      data-body={body.id}
    >
      <svg
        viewBox="0 0 64 34"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {SHAPES[body.id] || SHAPES.sedan}
      </svg>
    </span>
  );
}
