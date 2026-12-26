import { XMLParser } from 'fast-xml-parser';
import type { NewsFeed } from '../../shared/news';
import type { NewsItem } from '../../shared/types';
import { HTML_ENTITIES } from '../constants';

/** Une balise avec attributs est lue comme un objet, son texte est dans `#text`. */
type XmlText = string | { '#text'?: string } | undefined;

interface RssItem {
  title?: XmlText;
  link?: XmlText;
  description?: XmlText;
  pubDate?: XmlText;
}

const parser = new XMLParser({
  ignoreAttributes: false,
  parseTagValue: false, // garde les textes tels quels (un titre "2048" reste un texte)
  isArray: (name) => name === 'item',
});

const getText = (value: XmlText) => (typeof value === 'object' ? value['#text'] : value) ?? '';

/** Ex. : `&eacute;` inconnue → inchangée, `&nbsp;` → espace, `&#8217;` ou `&#x2019;` → ’ */
function decodeEntity(entity: string, code: string): string {
  if (!code.startsWith('#')) return HTML_ENTITIES.get(code) ?? entity;
  const point = Number(`0${code.slice(1)}`); // `08217` ou `0x2019`
  return point <= 0x10ffff ? String.fromCodePoint(point) : entity;
}

/** Les flux mettent parfois du HTML dans le titre et le résumé : on ne garde que le texte. */
function htmlToText(html: string): string {
  return html
    .replace(/<\/?[a-z][^>]*>/gi, ' ')
    .replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, decodeEntity)
    .replace(/\s+/g, ' ')
    .trim();
}

/** Convertit un flux RSS en actus. Celles sans titre, sans lien ou sans date valide sont ignorées. */
export function parseRss(xml: string, feed: NewsFeed): NewsItem[] {
  const channel = parser.parse(xml).rss?.channel;
  if (!channel) throw new Error('Flux RSS illisible.');

  return ((channel.item ?? []) as RssItem[]).flatMap((item) => {
    const title = htmlToText(getText(item.title));
    const url = getText(item.link).trim();
    const date = new Date(getText(item.pubDate));
    if (!title || !url || Number.isNaN(date.getTime())) return [];

    const summary = htmlToText(getText(item.description));
    return [{ title, summary, feed, url, publishedAt: date.toISOString() }];
  });
}
