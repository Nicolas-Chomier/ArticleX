import { AI_CONNECTORS } from '../../../shared/ai';
import { KEYWORDS } from '../../../shared/keywords';
import { NEWS_FEEDS } from '../../../shared/news';
import { AiConnectorCard } from '../../components/AiConnectorCard/AiConnectorCard';
import { Button } from '../../components/Button/Button';
import { CheckboxPicker } from '../../components/CheckboxPicker/CheckboxPicker';
import { Page } from '../../components/Page/Page';
import { PeriodSlider } from '../../components/PeriodSlider/PeriodSlider';
import { SettingsSection } from '../../components/SettingsSection/SettingsSection';
import { useCategories } from '../../hooks/useCategories';
import { useKeywords } from '../../hooks/useKeywords';
import { useNewsFeeds } from '../../hooks/useNewsFeeds';
import { usePeriod } from '../../hooks/usePeriod';
import { useRefreshArticles } from '../../hooks/useRefreshArticles';
import { CATEGORY_OPTIONS } from '../../lib/constants/filters';
import styles from './Settings.module.css';

export function Settings() {
  const { categories, changeCategories } = useCategories();
  const { keywords, changeKeywords } = useKeywords();
  const { periodDays, changePeriod } = usePeriod();
  const { newsFeeds, changeNewsFeeds } = useNewsFeeds();
  const refresh = useRefreshArticles({ categories, keywords, periodDays });

  return (
    <Page title="Paramètres">
      <SettingsSection
        title="Période"
        description="Ancienneté maximale des articles. arXiv publie peu le week-end."
      >
        <PeriodSlider value={periodDays} onChange={changePeriod} />
      </SettingsSection>

      <SettingsSection
        title="Catégories"
        description="L'accueil affiche les articles récents des catégories cochées."
      >
        <CheckboxPicker
          label="Catégories"
          options={CATEGORY_OPTIONS}
          value={categories}
          onChange={changeCategories}
        />
      </SettingsSection>

      <SettingsSection
        title="Mots-clés"
        description="Garde les articles qui contiennent au moins un des mots cochés. Rien de coché : pas de filtre."
      >
        <CheckboxPicker
          label="Mots-clés"
          options={KEYWORDS}
          value={keywords}
          onChange={changeKeywords}
        />
      </SettingsSection>

      <SettingsSection
        title="Articles"
        description="Les articles sont gardés 1 h en mémoire. Rafraîchis-les pour rappeler arXiv tout de suite."
      >
        <div className={styles.refresh}>
          <Button
            variant="ghost"
            disabled={refresh.isPending || categories.length === 0}
            onClick={() => refresh.mutate()}
          >
            {refresh.isPending ? 'Rafraîchissement…' : 'Rafraîchir les articles'}
          </Button>
          <p className={styles.result} role="status">
            {refresh.isSuccess && 'Articles à jour.'}
            {refresh.isError && 'Échec : vérifie ta connexion puis réessaie.'}
          </p>
        </div>
      </SettingsSection>

      <SettingsSection title="Actus" description="La page Actu affiche les sites cochés.">
        <CheckboxPicker
          label="Actus"
          options={NEWS_FEEDS}
          value={newsFeeds}
          onChange={changeNewsFeeds}
        />
      </SettingsSection>

      <SettingsSection
        title="IA"
        description="Une seule IA est connectée à la fois : celle dont tu choisis le modèle."
      >
        {AI_CONNECTORS.map((connector) => (
          <AiConnectorCard key={connector.id} connector={connector} />
        ))}
      </SettingsSection>
    </Page>
  );
}
