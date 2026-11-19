/** Number formatting and plural agreement for index headings. */

export const formatNumber = (n) => Number(n || 0).toLocaleString('fr-FR')

/** countLabel(513, 'notice') -> "513 notices" */
export const countLabel = (n, singular, plural) =>
  `${formatNumber(n)} ${Number(n) > 1 ? plural || `${singular}s` : singular}`
