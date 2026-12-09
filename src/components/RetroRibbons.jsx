import React from 'react';

/**
 * Retro ribbon rail: seven parallel lines that run down the left edge of the
 * whole site. They enter at the top, bend to the right, then continue straight
 * down and fade out at the bottom, like the 70s rainbow-stripe reference.
 *
 * The layer is fixed and sits just left of the content column, so the stripes
 * stay close to the cards on wide screens. It stays behind the content
 * (z-index 1). Only stroke-dashoffset (draw-in) and a slow transform drift
 * animate.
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

// Enters at the top, bends right once, then runs straight down.
const PATH = 'M6 -40 V110 Q6 168 26 190 Q46 212 46 270 V940';

export default function RetroRibbons() {
  return (
    <div className="ribbon-layer" aria-hidden="true">
      <svg
        className="ribbon-svg"
        viewBox="0 0 104 900"
        preserveAspectRatio="none"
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
              strokeWidth="7"
              strokeLinecap="round"
              className="ribbon-path"
              style={{ '--ribbon-delay': `${160 + i * 110}ms` }}
              transform={`translate(${i * 9} 0)`}
            />
          ))}
        </g>
      </svg>
    </div>
  );
}
