import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ArticleFilters } from '../../shared/types';

const ENTRY = `
  <entry>
    <id>http://arxiv.org/abs/2612.00001v2</id>
    <title>Agents &amp;
      outils</title>
    <summary>  Un résumé.  </summary>
    <published>2026-12-23T18:59:57Z</published>
    <author><name>Ada Lovelace</name></author>
    <category term="cs.AI"/>
    <category term="cs.RO"/>
    <arxiv:primary_category term="cs.RO"/>
  </entry>`;

const feed = (entries: string, total: number) =>
  `<?xml version="1.0"?><feed><opensearch:totalResults>${total}</opensearch:totalResults>${entries}</feed>`;

const AI: ArticleFilters = { categories: ['cs.AI'], keywords: [], periodDays: 3 };

const fetchMock = vi.fn<(url: string) => Promise<Response>>();
let articlesService: typeof import('./articles.service').articlesService;

beforeEach(async () => {
  vi.useFakeTimers({ now: new Date('2026-12-24T12:00:00Z') });
  vi.stubGlobal('fetch', fetchMock);
  fetchMock.mockReset().mockImplementation(async () => new Response(feed(ENTRY, 1)));
  // Module rechargé : la file d'attente repart de zéro à chaque test.
  vi.resetModules();
  ({ articlesService } = await import('./articles.service'));
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('articlesService', () => {
  it('convertit la réponse XML en articles, catégorie principale en premier', async () => {
    expect(await articlesService.list(AI, 0)).toEqual({
      total: 1,
      articles: [
        {
          id: '2612.00001v2',
          title: 'Agents & outils',
          summary: 'Un résumé.',
          authors: ['Ada Lovelace'],
          categories: ['cs.RO', 'cs.AI'],
          publishedAt: '2026-12-23T18:59:57Z',
          url: 'https://arxiv.org/abs/2612.00001v2',
          pdfUrl: 'https://arxiv.org/pdf/2612.00001v2',
        },
      ],
    });
  });

  it('demande la période, les catégories choisies et la bonne page', async () => {
    await articlesService.list({ ...AI, categories: ['cs.AI', 'cs.LG'], periodDays: 10 }, 2);

    const params = new URL(fetchMock.mock.calls[0][0]).searchParams;
    expect(params.get('search_query')).toBe(
      '(cat:cs.AI OR cat:cs.LG) AND submittedDate:[202612140000 TO 202612242359]',
    );
    expect(params.get('start')).toBe('60');
  });

  it('cherche au moins un des mots-clés, dans le titre et le résumé', async () => {
    await articlesService.list({ ...AI, keywords: ['rag', 'diffusion'] }, 0);

    const params = new URL(fetchMock.mock.calls[0][0]).searchParams;
    expect(params.get('search_query')).toBe(
      '(cat:cs.AI) AND (ti:"RAG" OR abs:"RAG" OR ti:"retrieval-augmented" OR abs:"retrieval-augmented"' +
        ' OR ti:"diffusion" OR abs:"diffusion") AND submittedDate:[202612210000 TO 202612242359]',
    );
  });

  it('accepte une réponse sans article', async () => {
    fetchMock.mockResolvedValue(new Response(feed('', 0)));
    expect(await articlesService.list(AI, 0)).toEqual({ articles: [], total: 0 });
  });

  it('attend 3 secondes entre deux appels, même après une erreur', async () => {
    fetchMock.mockResolvedValueOnce(new Response('', { status: 503 }));
    const first = expect(articlesService.list(AI, 0)).rejects.toThrow('erreur 503');
    const second = articlesService.list(AI, 1);

    await first;
    await vi.advanceTimersByTimeAsync(2_900);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    await vi.advanceTimersByTimeAsync(100);
    expect((await second).articles).toHaveLength(1);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it.each<[string, unknown, unknown, string]>([
    ['filtres absents', undefined, 0, 'Catégories invalides'],
    ['aucune catégorie', { ...AI, categories: [] }, 0, 'Catégories invalides'],
    ['catégorie inconnue', { ...AI, categories: ['cs.AI) OR (all:x'] }, 0, 'Catégories invalides'],
    ['mot-clé inconnu', { ...AI, keywords: ['x" OR all:"y'] }, 0, 'Mots-clés invalides'],
    ['période nulle', { ...AI, periodDays: 0 }, 0, 'Période invalide'],
    ['période trop longue', { ...AI, periodDays: 11 }, 0, 'Période invalide'],
    ['période non entière', { ...AI, periodDays: 2.5 }, 0, 'Période invalide'],
    ['page négative', AI, -1, 'Page invalide'],
    ['page au-delà de la limite arXiv', AI, 1000, 'Page invalide'],
  ])('refuse : %s', async (_cas, filters, page, message) => {
    await expect(articlesService.list(filters as ArticleFilters, page as number)).rejects.toThrow(
      message,
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
