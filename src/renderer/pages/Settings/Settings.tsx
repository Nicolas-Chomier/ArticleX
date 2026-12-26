import { AI_CONNECTORS } from '../../../shared/ai';
import { KEYWORDS } from '../../../shared/keywords';
import { NEWS_FEEDS } from '../../../shared/news';
import { AiConnectorCard } from '../../components/AiConnectorCard/AiConnectorCard';
import { Button } from '../../components/Button/Button';
import { CheckboxPicker } from '../../components/CheckboxPicker/CheckboxPicker';
import { Page } from '../../components/Page/Page';
import { PeriodSlider } from '../../components/PeriodSlider/PeriodSlider';
import { Section } from '../../components/Section/Section';
import { useAiOnly } from '../../hooks/useAiOnly';
import { useCategories } from '../../hooks/useCategories';
import { useKeywords } from '../../hooks/useKeywords';
import { useNewsFeeds } from '../../hooks/useNewsFeeds';
import { usePeriod } from '../../hooks/usePeriod';
import { useRefreshArticles } from '../../hooks/useRefreshArticles';
import { CATEGORY_OPTIONS } from '../../lib/constants/filters';
import { AI_ONLY_OPTION } from '../../lib/constants/news';
import styles from './Settings.module.css';

export function Settings() {
  const { categories, changeCategories } = useCategories();
  const { keywords, changeKeywords } = useKeywords();
  const { periodDays, changePeriod } = usePeriod();
  const { newsFeeds, changeNewsFeeds } = useNewsFeeds();
  const { isAiOnly, changeAiOnly } = useAiOnly();
  const refresh = useRefreshArticles({ categories, keywords, periodDays });

  return (
    <Page title="Paramètres">
      <Section title="Actus" description="L'accueil affiche les sites cochés.">
        <CheckboxPicker
          label="Actus"
          options={NEWS_FEEDS}
          value={newsFeeds}
          onChange={changeNewsFeeds}
        />
      </Section>

      <Section
        title="Filtre des actus"
        description="Garde les actus qui parlent d'IA. Le Monde (IA) et ActuIA sont toujours affichés en entier."
      >
        <CheckboxPicker
          label="Filtre des actus"
          options={[AI_ONLY_OPTION]}
          value={isAiOnly ? [AI_ONLY_OPTION.id] : []}
          onChange={(checked) => changeAiOnly(checked.length > 0)}
        />
      </Section>

      <Section
        title="Période"
        description="Ancienneté maximale des articles scientifiques. arXiv publie peu le week-end."
      >
        <PeriodSlider value={periodDays} onChange={changePeriod} />
      </Section>

      <Section
        title="Catégories"
        description="La page Articles scientifiques affiche les catégories cochées."
      >
        <CheckboxPicker
          label="Catégories"
          options={CATEGORY_OPTIONS}
          value={categories}
          onChange={changeCategories}
        />
      </Section>

      <Section
        title="Mots-clés"
        description="Garde les articles qui contiennent au moins un des mots cochés. Rien de coché : pas de filtre."
      >
        <CheckboxPicker
          label="Mots-clés"
          options={KEYWORDS}
          value={keywords}
          onChange={changeKeywords}
        />
      </Section>

      <Section
        title="Articles scientifiques"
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
      </Section>

      <Section
        title="IA"
        description="Une seule IA est connectée à la fois : celle dont tu choisis le modèle."
      >
        {AI_CONNECTORS.map((connector) => (
          <AiConnectorCard key={connector.id} connector={connector} />
        ))}
      </Section>
    </Page>
  );
}
