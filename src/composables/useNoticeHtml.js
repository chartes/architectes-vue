/**
 * Prepares a notice body for display.
 *
 * Cross-references come in two shapes: resolved by the API,
 * `<a href="/architects/575" data-architect-id="575">`, or raw from the source file,
 * `<a href="432">`, where 432 is the historical id. Both become in-app links. The search term
 * is highlighted along the way when one arrives from a search.
 */

const ESCAPE = /[.*+?^${}()|[\]\\]/g

export function escapeRegExp (value) {
  return String(value).replace(ESCAPE, '\\$&')
}

/** Accent- and case-insensitive, so that « cathedrale » highlights « cathédrale ». */
export function flatten (value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
}

function highlightTextNodes (root, terms) {
  if (!terms.length) return
  const patterns = terms.map((t) => escapeRegExp(flatten(t))).join('|')
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  const targets = []
  let node
  while ((node = walker.nextNode())) {
    if (node.parentElement?.closest('mark')) continue
    if (new RegExp(patterns, 'i').test(flatten(node.nodeValue))) targets.push(node)
  }
  for (const text of targets) {
    const value = text.nodeValue
    const flat = flatten(value)
    const regex = new RegExp(patterns, 'gi')
    const fragment = document.createDocumentFragment()
    let cursor = 0
    let match
    while ((match = regex.exec(flat)) !== null) {
      if (match.index > cursor) {
        fragment.appendChild(document.createTextNode(value.slice(cursor, match.index)))
      }
      const mark = document.createElement('mark')
      mark.textContent = value.slice(match.index, match.index + match[0].length)
      fragment.appendChild(mark)
      cursor = match.index + match[0].length
      if (regex.lastIndex === match.index) regex.lastIndex += 1
    }
    if (cursor < value.length) {
      fragment.appendChild(document.createTextNode(value.slice(cursor)))
    }
    text.parentNode.replaceChild(fragment, text)
  }
}

/**
 * @param {string} html  notice body as the API returns it
 * @param {string} query term to highlight (optional)
 * @returns {string} HTML ready to insert
 */
export function prepareNotice (html, query = '') {
  if (!html) return ''
  const root = document.createElement('div')
  root.innerHTML = html

  for (const link of root.querySelectorAll('a[href], a[data-architect-id]')) {
    const href = link.getAttribute('href') || ''
    const internalId = link.getAttribute('data-architect-id')
    if (internalId) {
      // resolved by the API: internal id
      link.setAttribute('href', `#architect-${internalId}`)
      link.classList.add('cross-ref')
      link.setAttribute('title', 'Notice de cet architecte')
    } else if (/^\d+$/.test(href)) {
      // raw form from the source file: historical id
      link.setAttribute('data-legacy-id', href)
      link.setAttribute('href', `#architect-legacy-${href}`)
      link.classList.add('cross-ref')
      link.setAttribute('title', 'Notice de cet architecte')
    } else if (/^https?:/i.test(href)) {
      link.setAttribute('target', '_blank')
      link.setAttribute('rel', 'noopener noreferrer')
      link.classList.add('external')
    }
  }

  const terms = String(query || '')
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2)
  highlightTextNodes(root, terms)

  return root.innerHTML
}
