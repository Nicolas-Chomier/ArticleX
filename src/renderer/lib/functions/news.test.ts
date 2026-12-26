import { describe, expect, it } from 'vitest';
import { NEWS_FEEDS, type NewsFeedId } from '../../../shared/news';
import type { NewsItem } from '../../../shared/types';
import { MAX_READ_NEWS } from '../constants/news';
import { addReadNews, keepAiNews } from './news';

const createNews = (title: string, feedId: NewsFeedId = 'korben', summary = ''): NewsItem => ({
  title,
  summary,
  feed: NEWS_FEEDS.find(({ id }) => id === feedId)!,
  url: 'https://korben.info/actu',
  publishedAt: '2026-12-23T10:00:00.000Z',
});

describe('keepAiNews', () => {
  it.each([
    "Le jeu refait grâce à l'IA",
    'La quantification des LLMs',
    'GPT-6 est sorti',
    'Un laboratoire signé mistral',
    "L'intelligence artificielle au tribunal",
  ])('garde : %s', (title) => {
    expect(keepAiNews([createNews(title)])).toHaveLength(1);
  });

  it.each(["J'ai testé un écran 6K", 'Un mariage royal', 'Harry Potter sur HBO'])(
    'retire : %s',
    (title) => {
      expect(keepAiNews([createNews(title)])).toEqual([]);
    },
  );

  it('cherche aussi dans le résumé', () => {
    expect(keepAiNews([createNews('Sans rapport', 'korben', 'Avec ChatGPT.')])).toHaveLength(1);
  });

  it("garde tout d'un site consacré à l'IA", () => {
    expect(keepAiNews([createNews('Sans mot-clé', 'actuia')])).toHaveLength(1);
  });
});

describe('addReadNews', () => {
  it('met la dernière lue en premier, sans doublon', () => {
    expect(addReadNews(['a', 'b'], 'b')).toEqual(['b', 'a']);
  });

  it('oublie les plus anciennes au-delà de la limite', () => {
    const urls = Array.from({ length: MAX_READ_NEWS }, (_, index) => `url-${index}`);
    const next = addReadNews(urls, 'nouvelle');
    expect(next).toHaveLength(MAX_READ_NEWS);
    expect(next[0]).toBe('nouvelle');
    expect(next).not.toContain(urls.at(-1));
  });
});
