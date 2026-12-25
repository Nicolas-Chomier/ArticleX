import type { AiConnectorInfo } from '../../../shared/ai';
import { useAiConnector } from '../../hooks/useAiConnector';
import { AI_ICONS } from '../../lib/constants/ai';
import { formatAiStatus } from '../../lib/functions/ai';
import { Button } from '../Button/Button';
import { SelectMenu } from '../SelectMenu/SelectMenu';
import styles from './AiConnectorCard.module.css';

interface AiConnectorCardProps {
  connector: AiConnectorInfo;
}

/** Fiche d'un connecteur IA : état de la connexion et choix du modèle. */
export function AiConnectorCard({ connector }: AiConnectorCardProps) {
  const {
    models,
    selectedModel,
    error,
    isAvailable,
    isConnected,
    isChecking,
    check,
    saveModel,
    isSaving,
    isSaveError,
  } = useAiConnector(connector.id);

  return (
    <article className={styles.card}>
      <header className={styles.header}>
        <h3 className={styles.title}>
          <svg className={styles.logo} viewBox="0 0 24 24" aria-hidden="true">
            <path d={AI_ICONS[connector.id]} />
          </svg>
          {connector.label}
        </h3>
        <div className={styles.connection}>
          <p
            className={styles.status}
            data-connected={(isConnected && !isChecking) || undefined}
            role="status"
          >
            {formatAiStatus(isChecking, isAvailable, isConnected)}
          </p>
          <Button variant="ghost" disabled={isChecking} onClick={() => void check()}>
            Tester la connexion
          </Button>
        </div>
      </header>

      {error && !isChecking && <p className={styles.description}>{error}</p>}

      {isAvailable && models.length === 0 && (
        <p className={styles.description}>Aucun modèle installé.</p>
      )}

      {isSaveError && (
        <p className={styles.error} role="alert">
          Impossible d'enregistrer le modèle.
        </p>
      )}

      {models.length > 0 && (
        <div className={styles.model}>
          <div>
            <p className={styles.label}>Modèle</p>
            <p className={styles.description}>Utilisé pour traduire les favoris.</p>
          </div>
          <div className={styles.select}>
            <SelectMenu
              label="Modèle"
              placeholder="Choisir un modèle"
              options={models}
              value={selectedModel}
              disabled={isSaving}
              onChange={saveModel}
            />
          </div>
        </div>
      )}
    </article>
  );
}
