/**
 * Page backdrops: line drawings to compare in place, plus archival plates.
 *
 * The three figures are architectural geometry, drawn rather than photographed: no rights to
 * clear, sharp at any size, a few hundred bytes each. Every measurement is computed — the
 * constants at the head of each figure are the only things to touch.
 */

/* ------------------------------------------------------------------ 1. the drafting grid
 * A grid described once and repeated by <pattern> in screen units: 1 unit = 1 pixel, so the
 * step stays the same whatever the page size. The step is the monogram's 72 square.
 */
const STEP = 72

export const draftingGrid = {
  step: STEP,
  bloc: STEP * 2,
  /** course and plumb line of the cell: the strong stroke */
  courses: [`M0 0 H${STEP * 2}`, `M0 0 V${STEP * 2}`],
  /** half-cell subdivision: the faint stroke */
  subdivisions: [`M0 ${STEP} H${STEP * 2}`, `M${STEP} 0 V${STEP * 2}`],
  /** register cross at the crossing, one sixth of a cell long */
  crossMarks: [`M${STEP - 6} ${STEP} h12`, `M${STEP} ${STEP - 6} v12`]
}

/* ------------------------------------------------------------------ 2. the pointed arch
 * The school construction: the span is divided in three, the two centres sit on the thirds, and
 * each arc is struck from the opposite springing. Given in a frame where y grows downwards, as
 * in SVG; everything else follows from SPAN.
 */
const SPAN = 360
const SPRING = 400
const THIRD = SPAN / 3 //  120
const RADIUS = SPAN - THIRD //  240, from a centre to the opposite springing
const AXIS = SPAN / 2 //  180
// Rise: height of the keystone above the springing, from the right triangle.
const RISE = Math.sqrt(RADIUS ** 2 - (AXIS - THIRD) ** 2) // √54000 ≈ 232,38
const KEYSTONE = { x: AXIS, y: SPRING - RISE } // ≈ (180 ; 167,62)
const r2 = (n) => Number(n.toFixed(2))

export const pointedArch = {
  // The frame holds the whole figure with air around it: a drawing that touches its edges reads
  // as a tangle of curves rather than as a figure.
  viewBox: `${r2(AXIS - 570)} ${r2(SPRING - 590)} 1140 1180`,
  /** the two full circles of which only an arc is kept */
  circles: [
    { cx: THIRD, cy: SPRING, r: RADIUS },
    { cx: SPAN - THIRD, cy: SPRING, r: RADIUS }
  ],
  /** the arch itself, in two halves, from springing to keystone */
  arcs: [
    `M${SPAN} ${SPRING} A${RADIUS} ${RADIUS} 0 0 0 ${AXIS} ${r2(KEYSTONE.y)}`,
    `M0 ${SPRING} A${RADIUS} ${RADIUS} 0 0 1 ${AXIS} ${r2(KEYSTONE.y)}`
  ],
  /** springing line extended, the axis, and the two radii that give the keystone */
  lines: [
    `M-120 ${SPRING} H${SPAN + 120}`,
    `M${AXIS} ${r2(KEYSTONE.y - 60)} V${SPRING + 200}`,
    `M${THIRD} ${SPRING} L${AXIS} ${r2(KEYSTONE.y)}`,
    `M${SPAN - THIRD} ${SPRING} L${AXIS} ${r2(KEYSTONE.y)}`,
    // the jambs, running down from the springing and out of the frame
    `M0 ${SPRING} V${SPRING + 220}`,
    `M${SPAN} ${SPRING} V${SPRING + 220}`
  ],
  /** the points that had to be set: the two centres and the two springings */
  points: [
    { x: THIRD, y: SPRING },
    { x: SPAN - THIRD, y: SPRING },
    { x: 0, y: SPRING },
    { x: SPAN, y: SPRING }
  ]
}

/* ------------------------------------------------------------------ 3. the rib vault
 * The plan of a square bay: the square, its diagonals (the ribs), the keystone circle, and the
 * four quarter circles struck from each corner with the side as radius.
 */
const SIDE = 360
const MIDDLE = SIDE / 2
const DIAGONAL = r2((SIDE * Math.SQRT2) / 2) // ≈ 254,56 : le cercle circonscrit

export const ribVault = {
  // Same rule as the arch: the figure takes a little under half the frame.
  viewBox: `${MIDDLE - 610} ${MIDDLE - 610} 1220 1220`,
  circles: [
    { cx: MIDDLE, cy: MIDDLE, r: DIAGONAL }, // circumscribed
    { cx: MIDDLE, cy: MIDDLE, r: MIDDLE }, // inscribed
    { cx: MIDDLE, cy: MIDDLE, r: 22 } // the keystone
  ],
  /** the rabatments: one quarter circle per corner, radius equal to the side */
  arcs: [
    `M${SIDE} 0 A${SIDE} ${SIDE} 0 0 1 0 ${SIDE}`,
    `M${SIDE} ${SIDE} A${SIDE} ${SIDE} 0 0 1 0 0`,
    `M0 ${SIDE} A${SIDE} ${SIDE} 0 0 1 ${SIDE} 0`,
    `M0 0 A${SIDE} ${SIDE} 0 0 1 ${SIDE} ${SIDE}`
  ],
  /** the bay square, its two ribs, and the axes extended out of the frame */
  lines: [
    `M0 0 H${SIDE} V${SIDE} H0 Z`,
    `M0 0 L${SIDE} ${SIDE}`,
    `M${SIDE} 0 L0 ${SIDE}`,
    `M-140 ${MIDDLE} H${SIDE + 140}`,
    `M${MIDDLE} -140 V${SIDE + 140}`
  ],
  /** the corners and the keystone */
  points: [
    { x: 0, y: 0 },
    { x: SIDE, y: 0 },
    { x: 0, y: SIDE },
    { x: SIDE, y: SIDE },
    { x: MIDDLE, y: MIDDLE }
  ]
}


/* ------------------------------------------------------------------ 4. the archival plates
 * Nineteenth-century drawings set as a watermark under the page. One rule: the draughtsman must
 * have a notice here, which is what tells these apart from illustration.
 *
 * Sources: F/19 (public domain, uploaded to Wikimedia Commons by the Archives nationales) and
 * musée Carnavalet (CC0, through Paris Musées). Each plate is greyed, divided by a blurred copy
 * (flat-field correction), thresholded and inverted, then used as the alpha of a `--mark`
 * fill: the sheet is cut out, with no white ground, and its strength is set in the stylesheet.
 *
 * `size`, `position`, `opacity` and `dip` are optional; a plate only carries them when it needs
 * its own setting.
 */
import baltardAnciennes from '@/assets/images/backdrops/carnavalet-baltard-anciennes-halles.webp'
import baltardGravee from '@/assets/images/backdrops/carnavalet-baltard-planche-gravee.webp'
import baltardQuartier from '@/assets/images/backdrops/carnavalet-baltard-quartier.webp'
import corroyerEscalier from '@/assets/images/backdrops/carnavalet-corroyer-escalier.webp'
import corroyerFacade from '@/assets/images/backdrops/carnavalet-corroyer-facade.webp'
import autunPlan from '@/assets/images/backdrops/f19-autun-plan.webp'
import soissonsPlan from '@/assets/images/backdrops/f19-soissons-plan.webp'
import soissonsTravee from '@/assets/images/backdrops/f19-soissons-travee.webp'

export const PLATES = {
  'plan-soissons': {
    image: soissonsPlan,
    title: 'Diocèse de Soissons. Cathédrale. Plan',
    author: 'Émile Boeswillwald',
    notice: 100,
    date: '1850',
    holding: 'Archives nationales (France), F/19'
  },
  'travee-soissons': {
    image: soissonsTravee,
    title: 'Cathédrale de Soissons. Travée du chœur restauré',
    author: 'Émile Boeswillwald',
    notice: 100,
    date: '1850',
    holding: 'Archives nationales (France), F/19'
  },
  'escalier-corroyer': {
    image: corroyerEscalier,
    title: "Comptoir d'escompte de Paris, grand escalier, coupe longitudinale",
    author: 'Édouard Corroyer',
    notice: 200,
    date: 'mars 1888',
    holding: 'Musée Carnavalet, D.3753 (CC0, Paris Musées)'
  },
  'facade-corroyer': {
    image: corroyerFacade,
    title: "Comptoir d'escompte de Paris. Façade sur la rue Bergère",
    author: 'Édouard Corroyer',
    notice: 200,
    date: '1881',
    holding: 'Musée Carnavalet, D.3752 (CC0, Paris Musées)',
    // A wash, not a line drawing: it covers more ground at equal ink, so it is lifted here and
    // its central dip lowered further, and the gain goes to the gutters only.
    opacity: 0.62,
    dip: 0.11
  },
  'planche-gravee': {
    image: baltardGravee,
    title: "Halles centrales en construction à Paris — élévation d'un pavillon et plan des caves",
    author: 'Victor Baltard (planche gravée, imprimerie Caillet)',
    notice: 28,
    date: '1856',
    holding:
      'Nouvelles annales de la construction, Halles et Marchés nº 1, pl. 1-2 — musée Carnavalet, G.38564 (CC0, Paris Musées, par Wikimedia Commons)',
    // Shifted left so the pavilion plan falls into the gutter. Capped by the layer's 7 %
    // overflow: beyond that, emptiness would come in from the right.
    position: 'max(-100px, -6vw) center'
  },
  'quartier-baltard': {
    image: baltardQuartier,
    title: 'Halles centrales : plan du quartier avant transformation',
    author: 'Victor Baltard',
    notice: 28,
    date: '1854-1866',
    holding: 'Musée Carnavalet, D.14321 (CC0, Paris Musées)'
  },
  'anciennes-halles': {
    image: baltardAnciennes,
    title: 'Halles centrales de Paris : plan général des anciennes Halles',
    author: 'Victor Baltard',
    notice: 28,
    date: '1854-1866',
    holding: 'Musée Carnavalet, D.14322 (CC0, Paris Musées)'
  },
  'plan-autun': {
    image: autunPlan,
    title: "Cathédrale d'Autun. Plan général du transept",
    author: 'Louis Dupasquier',
    notice: 256,
    date: '1850',
    holding: 'Archives nationales (France), F/19'
  }
}

/** Families, in the order the picker offers them. */
export const BACKDROPS = [
  { family: '', entries: [{ key: 'aucun', name: 'Aucun' }] },
  {
    family: 'Épures',
    entries: [
      { key: 'tiers-point', name: 'Tiers-point' },
      { key: 'croisee', name: 'Croisée' },
      { key: 'planche', name: 'Planche' }
    ]
  },
  {
    family: 'F/19',
    entries: [
      { key: 'travee-soissons', name: 'Soissons, travée' },
      { key: 'plan-soissons', name: 'Soissons, plan' },
      { key: 'plan-autun', name: 'Autun' }
    ]
  },
  {
    family: 'Carnavalet',
    entries: [
      { key: 'escalier-corroyer', name: 'Corroyer, escalier' },
      { key: 'facade-corroyer', name: 'Corroyer, façade' },
      { key: 'planche-gravee', name: 'Baltard, planche' },
      { key: 'quartier-baltard', name: 'Baltard, quartier' },
      { key: 'anciennes-halles', name: 'Baltard, halles' }
    ]
  }
]

/** Every key, flat: the composable validates the URL against this. */
export const KEYS = BACKDROPS.flatMap((f) => f.entries.map((e) => e.key))
