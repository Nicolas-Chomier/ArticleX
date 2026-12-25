import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Article } from '../../shared/types';
import { closeDatabase, openDatabase } from '../db/client';
import { aiService } from './ai.service';
import { favoritesService } from './favorites.service';

let userData: string;

// Hors d'Electron : la base est créée dans un dossier temporaire.
vi.mock('electron', () => ({ app: { getPath: () => userData } }));

const article: Article = {
  id: '2612.00001v1',
  title: "L'attention",
  summary: 'Résumé',
  authors: ['Ada', 'Bob'],
  categories: ['cs.AI', 'cs.LG'],
  publishedAt: '2026-12-23T10:00:00Z',
  url: 'https://arxiv.org/abs/2612.00001v1',
  pdfUrl: 'https://arxiv.org/pdf/2612.00001v1',
  isTranslated: false,
};

beforeEach(() => {
  vi.spyOn(console, 'log').mockImplementation(() => {});
  userData = fs.mkdtempSync(path.join(os.tmpdir(), 'favorites-test-'));
  openDatabase();
});

afterEach(() => {
  closeDatabase();
  fs.rmSync(userData, { recursive: true, force: true });
  vi.restoreAllMocks();
});

describe('favoritesService', () => {
  it('conserve toute la fiche après réouverture de la base', () => {
    favoritesService.add(article);
    closeDatabase();
    openDatabase();
    expect(favoritesService.list()).toEqual([article]);
  });

  it('ignore un article déjà en favori', () => {
    favoritesService.add(article);
    favoritesService.add(article);
    expect(favoritesService.list()).toHaveLength(1);
  });

  it("affiche le dernier ajouté en premier et ne retire que l'article demandé", () => {
    const other = { ...article, id: '2612.00002v1' };
    favoritesService.add(article);
    favoritesService.add(other);
    expect(favoritesService.list()).toEqual([other, article]);

    favoritesService.remove(other.id);
    expect(favoritesService.list()).toEqual([article]);
  });

  it.each<[string, unknown]>([
    ['entrée vide', null],
    ['titre manquant', { ...article, title: undefined }],
    ['auteurs invalides', { ...article, authors: 'Ada' }],
    ['date invalide', { ...article, publishedAt: 'hier' }],
  ])('refuse : %s', (_cas, input) => {
    expect(() => favoritesService.add(input as Article)).toThrow('Article invalide');
    expect(favoritesService.list()).toEqual([]);
  });

  it('remplace le titre et le résumé par leur traduction, une seule fois', async () => {
    const translate = vi.spyOn(aiService, 'translate').mockImplementation(async (t) => `FR ${t}`);
    favoritesService.add(article);
    await favoritesService.translate(article.id);
    await favoritesService.translate(article.id);
    expect(favoritesService.list()).toEqual([
      { ...article, title: "FR L'attention", summary: 'FR Résumé', isTranslated: true },
    ]);
    expect(translate).toHaveBeenCalledTimes(2);
  });

  it("garde l'original si la traduction du résumé échoue", async () => {
    vi.spyOn(aiService, 'translate')
      .mockResolvedValueOnce('FR')
      .mockRejectedValueOnce(new Error('Panne'));
    favoritesService.add(article);
    await expect(favoritesService.translate(article.id)).rejects.toThrow('Panne');
    expect(favoritesService.list()).toEqual([article]);
  });

  it('ne recrée pas un favori retiré pendant sa traduction', async () => {
    vi.spyOn(aiService, 'translate').mockImplementation(async () => {
      favoritesService.remove(article.id);
      return 'FR';
    });
    favoritesService.add(article);
    await favoritesService.translate(article.id);
    expect(favoritesService.list()).toEqual([]);
  });

  it('refuse de traduire un favori inconnu', async () => {
    await expect(favoritesService.translate('inconnu')).rejects.toThrow('Favori introuvable');
  });

  it('refuse un identifiant invalide', () => {
    expect(() => favoritesService.remove(1 as unknown as string)).toThrow('Identifiant invalide');
  });
});
