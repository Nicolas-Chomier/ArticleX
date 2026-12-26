import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NEWS_FEEDS } from '../../shared/news';
import type { NewsItem } from '../../shared/types';
import { closeDatabase, openDatabase } from '../db/client';
import { createUserData, getUserData, removeUserData } from '../db/testUserData';
import { newsFavoritesService } from './newsFavorites.service';

// Hors d'Electron : la base est créée dans un dossier temporaire.
vi.mock('electron', () => ({ app: { getPath: () => getUserData() } }));

const item: NewsItem = {
  title: "L'actu",
  summary: '',
  feed: NEWS_FEEDS[0],
  url: 'https://www.lemonde.fr/actu-1',
  publishedAt: '2026-12-23T10:00:00.000Z',
};

beforeEach(() => {
  createUserData();
  openDatabase();
});

afterEach(() => {
  removeUserData();
  vi.restoreAllMocks();
});

describe('newsFavoritesService', () => {
  it("conserve toute l'actu après réouverture de la base", () => {
    newsFavoritesService.add(item);
    closeDatabase();
    openDatabase();
    expect(newsFavoritesService.list()).toEqual([item]);
  });

  it('ignore une actu déjà en favori', () => {
    newsFavoritesService.add(item);
    newsFavoritesService.add(item);
    expect(newsFavoritesService.list()).toHaveLength(1);
  });

  it("affiche la dernière ajoutée en premier et ne retire que l'actu demandée", () => {
    const other = { ...item, url: 'https://www.lemonde.fr/actu-2' };
    newsFavoritesService.add(item);
    newsFavoritesService.add(other);
    expect(newsFavoritesService.list()).toEqual([other, item]);

    newsFavoritesService.remove(other.url);
    expect(newsFavoritesService.list()).toEqual([item]);
  });

  it.each<[string, unknown]>([
    ['entrée vide', null],
    ['titre manquant', { ...item, title: undefined }],
    ['site manquant', { ...item, feed: undefined }],
    ['site inconnu', { ...item, feed: { ...item.feed, id: 'inconnu' } }],
    ['date invalide', { ...item, publishedAt: 'hier' }],
  ])('refuse : %s', (_cas, input) => {
    expect(() => newsFavoritesService.add(input as NewsItem)).toThrow('Actu invalide');
    expect(newsFavoritesService.list()).toEqual([]);
  });

  it('refuse une adresse invalide', () => {
    expect(() => newsFavoritesService.remove(1 as unknown as string)).toThrow('Adresse invalide');
  });
});
