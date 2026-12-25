import { isKeywordId, type KeywordId } from '../../../shared/keywords';
import { DEFAULT_KEYWORDS } from '../constants/filters';
import { STORAGE_KEYS } from '../constants/storage';
import { readList, writeList } from './storage';

/** Mots-clés choisis dans les paramètres, sinon ceux par défaut. Tout décocher reste un choix valide. */
export function getKeywords(): KeywordId[] {
  return readList(STORAGE_KEYS.keywords, isKeywordId, DEFAULT_KEYWORDS);
}

export function setKeywords(keywords: KeywordId[]): void {
  writeList(STORAGE_KEYS.keywords, keywords);
}
