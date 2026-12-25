import { DATE_FORMAT, MAX_AUTHORS } from '../constants/articles';

/** Ex. : `23 déc.` */
export function formatDate(isoDate: string): string {
  return DATE_FORMAT.format(new Date(isoDate));
}

/** Ex. : `Ada, Bob, Eve + 5` */
export function formatAuthors(authors: string[]): string {
  const hidden = authors.length - MAX_AUTHORS;
  const visible = authors.slice(0, MAX_AUTHORS).join(', ');
  return hidden > 0 ? `${visible} + ${hidden}` : visible;
}

/** Ex. : `dernier jour`, `3 derniers jours` */
export function formatPeriod(days: number): string {
  return days > 1 ? `${days} derniers jours` : 'dernier jour';
}

/** Ex. : `sur le dernier jour`, `sur les 3 derniers jours` */
export function formatOverPeriod(days: number): string {
  return `sur ${days > 1 ? 'les' : 'le'} ${formatPeriod(days)}`;
}

/** Ex. : `120 articles sur les 3 derniers jours, filtrés par mots-clés` */
export function formatArticlesSummary(
  total: number,
  periodDays: number,
  hasKeywords: boolean,
): string {
  const plural = total > 1 ? 's' : '';
  const summary = `${total.toLocaleString('fr-FR')} article${plural} ${formatOverPeriod(periodDays)}`;
  return hasKeywords ? `${summary}, filtré${plural} par mots-clés` : summary;
}
