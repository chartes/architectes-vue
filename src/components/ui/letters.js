/**
 * The R·A·D monogram, drawn like a draughtsman's plate.
 *
 * Each letter has two layers: `body`, the flat shape — first path the outline, second the
 * counter, rendered together with `fill-rule="evenodd"` — and `construction`, the edges of that
 * shape extended beyond it, plus the baselines. Nothing is invented in the second layer: every
 * line extends an edge of the first.
 *
 * Shared metrics on a 72 square: cap height from y=12 to y=60, and one single thickness, 8,
 * measured square to the stroke. An oblique is therefore wider in horizontal projection than a
 * stem: 8 × length / height. Round parts are half circles, outer radius r, inner r − 8.
 *
 * `title` frames the letter for use inside the site title; `width` is its aspect ratio.
 */

// R. Half-circle bowl, radius 13 outside and 5 at the counter. The leg starts at the foot of the
// bowl and its right corner falls exactly under the outer edge of the curve (x=50).
export const R = {
  body: [
    'M10 12 L37 12 A13 13 0 0 1 37 38 L50 60 L40.71 60 L27.71 38 L18 38 L18 60 L10 60 Z',
    'M18 20 L37 20 A5 5 0 0 1 37 30 L18 30 Z'
  ],
  title: { viewBox: '4 4 52 64', width: 52 / 64 },
  construction: [
    'M10 4 L10 68',
    'M18 4 L18 68',
    'M2 12 L60 12',
    'M2 38 L60 38',
    'M2 60 L60 60',
    'M50 17 L50 33',
    'M2 25 L44 25',
    'M33.45 32 L54.73 68',
    'M24.16 32 L45.43 68'
  ]
}

// A. Flat apex. The four construction lines are the four edges of the legs, extended; they stop
// at y=5, since the two outer edges would cross at y=1.6.
export const A = {
  body: [
    'M31.67 12 L40.33 12 L60.33 60 L51.67 60 L47.08 49 L24.92 49 L20.33 60 L11.67 60 Z',
    'M36 22.4 L43.75 41 L28.25 41 Z'
  ],
  title: { viewBox: '5.67 4 60.66 64', width: 60.66 / 64 },
  construction: [
    'M34.58 5 L8.33 68',
    'M43.25 5 L17 68',
    'M37.42 5 L63.67 68',
    'M28.75 5 L55 68',
    'M4 12 L68 12',
    'M8 41 L64 41',
    'M8 49 L64 49',
    'M2 60 L70 60'
  ],
  /** Table mark and favicon: the same body, framed on itself, without construction lines. */
  mark: { viewBox: '11.67 12 48.66 48', ratio: 48.66 / 48 },
  /**
   * The compass A: solid body, bevelled feet, and the instrument's arc in place of the crossbar.
   * Two settings hold it and each unbalances the other: the near-square proportion (44 × 46),
   * without which the letter is six pixels wide for eleven high, and the wide counter, which
   * closes first when the stroke thickens.
   */
  compass: {
    d: 'M22 1 L 42 37.5 L 38 45 L 33.5 37.5 L 22 16.5 L 10.5 37.5 L 6 45 L 2 37.5 Z',
    details: ['M0.5 27 Q 22 36 43.5 27'],
    viewBox: '0 0 44 46',
    stroke: 7.5
  }
}

// D. Half-circle bowl of radius 24, hence of constant thickness.
export const D = {
  body: [
    'M10 12 L28 12 A24 24 0 0 1 28 60 L10 60 Z',
    'M18 20 L28 20 A16 16 0 0 1 28 52 L18 52 Z'
  ],
  title: { viewBox: '4 4 54 64', width: 54 / 64 },
  construction: [
    'M10 4 L10 68',
    'M18 4 L18 68',
    'M2 12 L58 12',
    'M2 60 L58 60',
    'M52 18 L52 54',
    'M2 36 L58 36'
  ]
}

export const MONOGRAM = [R, A, D]
