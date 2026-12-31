import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NEWS_FEEDS, type NewsFeedId } from '../../shared/news';
import { ALLOWED_EXTERNAL_ORIGINS, MAX_NEWS_PER_FEED } from '../constants';
import { newsService } from './news.service';

const rss = (items: string) => `<?xml version="1.0"?><rss><channel>${items}</channel></rss>`;

const item = (id: string, pubDate: string, title = `Actu ${id}`, description = 'Résumé') => `
  <item>
    <title>${title}</title>
    <link>https://site.test/${id}</link>
    <pubDate>${pubDate}</pubDate>
    <description>${description}</description>
  </item>`;

const ALL_FEEDS = NEWS_FEEDS.map(({ id }) => id);
const DATE = 'Sat, 26 Dec 2026 10:00:14 +0100';

const fetchMock = vi.fn<(url: string) => Promise<Response>>();

/** Le premier site renvoie `xml`, les autres un flux vide. */
const mockFirstFeed = (xml: string) =>
  fetchMock.mockImplementation(
    async (url) => new Response(url === NEWS_FEEDS[0].url ? xml : rss('')),
  );

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock);
  fetchMock.mockReset();
});

afterEach(() => vi.unstubAllGlobals());

describe('newsService', () => {
  it('convertit un flux RSS en actus', async () => {
    mockFirstFeed(rss(item('a', DATE)));

    expect(await newsService.list(ALL_FEEDS)).toEqual([
      {
        title: 'Actu a',
        summary: 'Résumé',
        feed: NEWS_FEEDS[0],
        url: 'https://site.test/a',
        publishedAt: '2026-12-26T09:00:14.000Z',
      },
    ]);
    expect(fetchMock).toHaveBeenCalledTimes(NEWS_FEEDS.length);
  });

  it('télécharge seulement les sites choisis', async () => {
    fetchMock.mockImplementation(async () => new Response(rss(item('a', DATE))));

    const [news] = await newsService.list(['korben']);
    expect(news.feed.id).toBe('korben');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it.each<[string, unknown]>([
    ['absents', undefined],
    ['aucun', []],
    ['inconnu', ['korben', 'https://site.test/feed']],
  ])('refuse les sites invalides : %s', async (_cas, feedIds) => {
    await expect(newsService.list(feedIds as NewsFeedId[])).rejects.toThrow('Sites invalides');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('retire le HTML et décode les entités', async () => {
    const title = '<![CDATA[J&#8217;espère &amp; &#x201C;IA&#x201D; &inconnu;]]>';
    const description = '<![CDATA[<p>Un <b>résumé</b>&nbsp;:\n 3 < 5</p>]]>';
    mockFirstFeed(rss(item('a', DATE, title, description)));

    const [news] = await newsService.list(ALL_FEEDS);
    expect(news.title).toBe('J’espère & “IA” &inconnu;');
    expect(news.summary).toBe('Un résumé : 3 < 5');
  });

  it('trie par date malgré les fuseaux horaires, sans doublon', async () => {
    mockFirstFeed(
      rss(
        item('ancienne', 'Sat, 26 Dec 2026 10:00:00 +0100') +
          item('recente', 'Sat, 26 Dec 2026 09:30:00 +0000') +
          item('ancienne', 'Sat, 26 Dec 2026 10:00:00 +0100'),
      ),
    );

    expect((await newsService.list(ALL_FEEDS)).map(({ title }) => title)).toEqual([
      'Actu recente',
      'Actu ancienne',
    ]);
  });

  it('garde seulement les plus récentes de chaque site', async () => {
    const old = Array.from({ length: MAX_NEWS_PER_FEED }, (_, index) => item(`${index}`, DATE));
    mockFirstFeed(rss(old.join('') + item('recente', 'Sun, 27 Dec 2026 10:00:00 +0100')));

    const news = await newsService.list(ALL_FEEDS);
    expect(news).toHaveLength(MAX_NEWS_PER_FEED);
    expect(news[0].title).toBe('Actu recente');
  });

  it('ignore les actus sans lien ou sans date valide', async () => {
    const noLink = `<item><title>Sans lien</title><pubDate>${DATE}</pubDate></item>`;
    mockFirstFeed(rss(noLink + item('b', 'hier') + item('c', DATE)));

    expect((await newsService.list(ALL_FEEDS)).map(({ title }) => title)).toEqual(['Actu c']);
  });

  it('garde les autres sites si certains sont en panne ou illisibles', async () => {
    fetchMock
      .mockResolvedValueOnce(new Response('', { status: 503 }))
      .mockResolvedValueOnce(new Response('<html></html>'))
      .mockRejectedValueOnce(new Error('hors ligne'))
      .mockImplementation(async () => new Response(rss(item('a', DATE))));

    expect(await newsService.list(ALL_FEEDS)).toHaveLength(1);
  });

  it.each<[string, string]>([
    ['réponse vide', ''],
    ['XML mal formé', '<rss><channel><item><title>x</rss>'],
    ['page HTML', '<!doctype html><p>Maintenance'],
    ['actu sans contenu', rss('<item/><item><title/><link/></item>')],
    ['entité invalide', rss('<item><title>&#99999999; &constructor;</title></item>')],
  ])('ne bloque pas les autres sites : %s', async (_cas, xml) => {
    fetchMock.mockImplementation(
      async (url) => new Response(url === NEWS_FEEDS[0].url ? xml : rss(item('a', DATE))),
    );
    expect(await newsService.list(ALL_FEEDS)).toHaveLength(1);
  });

  it('échoue si aucun site ne répond', async () => {
    fetchMock.mockRejectedValue(new Error('hors ligne'));
    await expect(newsService.list(ALL_FEEDS)).rejects.toThrow("Aucun site d'actualité");
  });

  it("autorise l'ouverture des liens de chaque site", () => {
    for (const { url } of NEWS_FEEDS) {
      expect(ALLOWED_EXTERNAL_ORIGINS).toContain(new URL(url).origin);
    }
  });
});
