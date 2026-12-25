import { XMLParser } from 'fast-xml-parser';
import { KEYWORDS, type KeywordId } from '../../shared/keywords';
import type { Article, ArticleFilters, ArticlesPage } from '../../shared/types';
import { ARXIV } from '../constants';

interface AtomEntry {
  id: string;
  title: string;
  summary: string;
  published: string;
  author?: { name: string }[];
  category?: { '@_term': string }[];
  'arxiv:primary_category'?: { '@_term': string };
}

const parser = new XMLParser({
  ignoreAttributes: false,
  parseTagValue: false, // garde les textes tels quels (un titre "2048" reste un texte)
  isArray: (name) => ['entry', 'author', 'category'].includes(name),
});

/** Les textes d'arXiv contiennent des retours à la ligne de mise en page. */
const cleanText = (text: string) => text.replace(/\s+/g, ' ').trim();

/** Codes des catégories, la principale en premier. */
function toCategories(entry: AtomEntry): string[] {
  const primary = entry['arxiv:primary_category'];
  const all = [...(primary ? [primary] : []), ...(entry.category ?? [])];
  return [...new Set(all.map((category) => category['@_term']))];
}

function toArticle(entry: AtomEntry): Article {
  const id = entry.id.replace(/^https?:\/\/arxiv\.org\/abs\//, '');
  return {
    id,
    title: cleanText(entry.title),
    summary: cleanText(entry.summary),
    authors: (entry.author ?? []).map((author) => cleanText(author.name)),
    categories: toCategories(entry),
    publishedAt: entry.published,
    url: `https://arxiv.org/abs/${id}`,
    pdfUrl: `https://arxiv.org/pdf/${id}`,
  };
}

/** Ex. : `(ti:"RAG" OR abs:"RAG")`, cherché dans le titre et le résumé. */
function buildKeywordsQuery(keywords: KeywordId[]): string {
  const terms = KEYWORDS.filter(({ id }) => keywords.includes(id)).flatMap(({ terms }) => terms);
  return `(${terms.map((term) => `ti:"${term}" OR abs:"${term}"`).join(' OR ')})`;
}

/** Recherche des articles récents correspondant aux filtres. */
export function buildUrl(
  { categories, keywords, periodDays }: ArticleFilters,
  page: number,
): string {
  const day = (date: Date) => date.toISOString().slice(0, 10).replaceAll('-', '');
  const now = new Date();
  const from = new Date(now.getTime() - periodDays * 24 * 60 * 60 * 1000);

  const anyCategory = categories.map((category) => `cat:${category}`).join(' OR ');
  const search = [
    `(${anyCategory})`,
    ...(keywords.length > 0 ? [buildKeywordsQuery(keywords)] : []),
    `submittedDate:[${day(from)}0000 TO ${day(now)}2359]`,
  ].join(' AND ');

  const params = new URLSearchParams({
    search_query: search,
    start: String(page * ARXIV.pageSize),
    max_results: String(ARXIV.pageSize),
    sortBy: 'submittedDate',
    sortOrder: 'descending',
  });
  return `${ARXIV.apiUrl}?${params}`;
}

let queue: Promise<unknown> = Promise.resolve();
let lastCallEnd = 0;

/** Un seul appel à la fois, espacé du précédent de ARXIV.delayMs. */
export function fetchXml(url: string): Promise<string> {
  const call = queue.then(async () => {
    const wait = lastCallEnd + ARXIV.delayMs - Date.now();
    if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait));

    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(ARXIV.timeoutMs) });
      if (!response.ok) throw new Error(`arXiv a répondu avec une erreur ${response.status}.`);
      return await response.text();
    } finally {
      lastCallEnd = Date.now();
    }
  });
  queue = call.catch(() => {}); // une erreur ne doit pas bloquer les appels suivants
  return call;
}

/** Convertit la réponse XML d'arXiv en articles. */
export function parseArticles(xml: string): ArticlesPage {
  const { feed } = parser.parse(xml);
  if (!feed) throw new Error('Réponse arXiv illisible.');

  return {
    articles: ((feed.entry ?? []) as AtomEntry[]).map(toArticle),
    total: Number(feed['opensearch:totalResults'] ?? 0),
  };
}
