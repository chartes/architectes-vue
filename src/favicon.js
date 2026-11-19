import { A } from '@/components/ui/letters'

/**
 * The favicon is the page mark — the compass A, no background — in the `--mark` colour read
 * from the stylesheet at load. Paths come from ui/lettres.js so there is only ever one drawing.
 *
 * A background-less favicon takes the tab's own background, where a dark letter disappears under
 * a dark theme: hence the `prefers-color-scheme` rule carried inside the SVG.
 */
const LIGHT = '#f4f1ec'

export function faviconSvg (color) {
  const { d, details, viewBox, stroke } = A.compass
  const arcs = details
    .map((arc) => `<path class="a" d="${arc}" stroke-width="${stroke}" stroke-linecap="round"/>`)
    .join('')
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">` +
    `<style>.m{fill:${color}}.a{fill:none;stroke:${color}}` +
    `@media(prefers-color-scheme:dark){.m{fill:${LIGHT}}.a{stroke:${LIGHT}}}</style>` +
    `<path class="m" d="${d}"/>${arcs}</svg>`
  )
}

/** Replaces the favicon with the drawing in the current `--mark` colour. */
export function setFavicon () {
  const color =
    getComputedStyle(document.documentElement).getPropertyValue('--mark').trim() || '#1c1a17'
  const link = document.querySelector('link[rel="icon"]') || document.createElement('link')
  link.setAttribute('rel', 'icon')
  link.setAttribute('type', 'image/svg+xml')
  link.setAttribute('href', `data:image/svg+xml,${encodeURIComponent(faviconSvg(color))}`)
  if (!link.parentNode) document.head.appendChild(link)
}
