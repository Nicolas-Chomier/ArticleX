import { ICONS } from '../../lib/constants/icons';
import styles from './FavoriteButton.module.css';

interface FavoriteButtonProps {
  /** Titre de l'article, lu par les lecteurs d'écran. */
  articleTitle: string;
  isFavorite: boolean;
  /** Page Favoris : une poubelle remplace l'étoile. */
  isRemovable: boolean;
  onToggle: () => void;
}

/** Étoile pour ajouter ou retirer un favori, ou poubelle pour le supprimer. */
export function FavoriteButton({
  articleTitle,
  isFavorite,
  isRemovable,
  onToggle,
}: FavoriteButtonProps) {
  if (isRemovable) {
    return (
      <button
        type="button"
        className={styles.remove}
        aria-label={`Supprimer des favoris : ${articleTitle}`}
        title="Supprimer des favoris"
        onClick={onToggle}
      >
        <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
          <path d={ICONS.trash} />
        </svg>
      </button>
    );
  }

  return (
    <button
      type="button"
      className={styles.favorite}
      aria-pressed={isFavorite}
      aria-label={`Favori : ${articleTitle}`}
      title={isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
      onClick={onToggle}
    >
      <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
        <path d={ICONS.star} />
      </svg>
    </button>
  );
}
