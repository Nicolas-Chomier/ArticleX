import { useTranslateFavorite } from '../../hooks/useTranslateFavorite';
import styles from './TranslateButton.module.css';

interface TranslateButtonProps {
  articleId: string;
  /** Titre de l'article, lu par les lecteurs d'écran. */
  articleTitle: string;
}

/** Traduit un favori en français. Une seule traduction à la fois. */
export function TranslateButton({ articleId, articleTitle }: TranslateButtonProps) {
  const { translate, isTranslating, isBusy, error } = useTranslateFavorite(articleId);

  return (
    <>
      <button
        type="button"
        className={styles.button}
        disabled={isBusy}
        aria-label={`Traduire en français : ${articleTitle}`}
        aria-busy={isTranslating}
        title="Traduire en français"
        onClick={translate}
      >
        {isTranslating ? (
          'Traduction…'
        ) : (
          <>
            <svg className={styles.flag} viewBox="0 0 18 12" aria-hidden="true">
              <path fill="#0055a4" d="M0 0h6v12H0z" />
              <path fill="#fff" d="M6 0h6v12H6z" />
              <path fill="#ef4135" d="M12 0h6v12h-6z" />
            </svg>
            Traduire
          </>
        )}
      </button>

      {error && !isTranslating && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
    </>
  );
}
