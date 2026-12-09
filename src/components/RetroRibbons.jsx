import React from 'react';

/**
 * Retro ribbon art: seven parallel lines that bend across the hero.
 * Reference: 70s rainbow stripe poster on a deep navy field.
 *
 * Only two properties animate (stroke-dashoffset on load, a slow transform
 * drift afterwards), so the layer stays on the compositor and costs no layout.
 */

const COLORS = [
  '#F4E8CE', // cream
  '#45B3A8', // teal
  '#AEB63F', // olive
  '#E07B39', // orange
  '#D64A3B', // red
  '#B4284F', // magenta
  '#8A3AA8', // plum
];

const PATH =
  'M22 -40 V430 Q22 486 66 514 L104 538 Q148 566 148 622 V980';

function RibbonSet({ id }) {
  return (
    <svg
      className="ribbon-svg"
      viewBox="0 0 300 900"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <g className="ribbon-group">
        {COLORS.map((color, i) => (
          <path
            key={color}
            d={PATH}
            pathLength="1"
            fill="none"
            stroke={color}
            strokeWidth="8"
            className="ribbon-path"
            style={{
              '--ribbon-delay': `${140 + i * 90}ms`,
              '--ribbon-tone': color,
            }}
            transform={`translate(${i * 15} 0)`}
          />
        ))}
      </g>
    </svg>
  );
}

export default function RetroRibbons() {
  return (
    <div className="ribbon-layer" aria-hidden="true">
      <div className="ribbon-cluster ribbon-cluster--left">
        <RibbonSet id="left" />
      </div>
      <div className="ribbon-cluster ribbon-cluster--right">
        <RibbonSet id="right" />
      </div>
    </div>
  );
}
