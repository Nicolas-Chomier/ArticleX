import { useState } from 'react';
import { Button } from '../../components/Button/Button';
import { CheckboxPicker } from '../../components/CheckboxPicker/CheckboxPicker';
import { Message } from '../../components/Message/Message';
import { NoteGraph } from '../../components/NoteGraph/NoteGraph';
import { NotePanel } from '../../components/NotePanel/NotePanel';
import { Page } from '../../components/Page/Page';
import { SearchField } from '../../components/SearchField/SearchField';
import { useAiLinks } from '../../hooks/useAiLinks';
import { useNoteGraph } from '../../hooks/useNoteGraph';
import { AI_LINKS_OPTION } from '../../lib/constants/notes';
import { getLinkedNotes } from '../../lib/functions/graph';
import { formatNoteCount, searchNotes } from '../../lib/functions/notes';
import styles from './Graph.module.css';

export function Graph() {
  const { isAiLinks, changeAiLinks } = useAiLinks();
  const { graph, isError, pendingCount, isAnalyzing, analyzeError, retry } =
    useNoteGraph(isAiLinks);
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<number | null>(null);

  // Au départ, ou si la fiche ouverte a été supprimée : la dernière modifiée.
  const selected = graph?.notes.find(({ id }) => id === selectedId) ?? graph?.notes[0];
  const visibleIds = new Set(searchNotes(graph?.notes ?? [], search).map(({ id }) => id));

  return (
    <Page
      title="Graphe"
      isFullHeight
      subtitle={
        <span role="status">
          {isAnalyzing && `L'IA cherche des liens… ${formatNoteCount(pendingCount)} à lire`}
          {!isAnalyzing && pendingCount > 0 && `${formatNoteCount(pendingCount)} à relier`}
          {!isAnalyzing && pendingCount === 0 && graph && formatNoteCount(graph.notes.length)}
        </span>
      }
      action={
        <div className={styles.toolbar}>
          <SearchField label="Rechercher dans le graphe" value={search} onChange={setSearch} />
          <CheckboxPicker
            label="IA"
            options={[AI_LINKS_OPTION]}
            value={isAiLinks ? [AI_LINKS_OPTION.id] : []}
            onChange={(checked) => changeAiLinks(checked.length > 0)}
          />
        </div>
      }
    >
      {isError && <Message role="alert">Impossible de charger le graphe.</Message>}

      {analyzeError && !isAnalyzing && (
        <div className={styles.error} role="alert">
          <p>{analyzeError}</p>
          <Button onClick={retry}>Réessayer</Button>
        </div>
      )}

      {graph && !selected && (
        <Message>Aucune fiche pour l'instant. Écris-en une dans la page Mémo.</Message>
      )}

      {graph && selected && (
        <div className={styles.stage}>
          <NoteGraph
            graph={graph}
            selectedId={selected.id}
            visibleIds={visibleIds}
            isAnalyzing={isAnalyzing}
            onSelect={setSelectedId}
          />
          <NotePanel
            key={selected.id}
            note={selected}
            linkedNotes={getLinkedNotes(graph, selected.id)}
            onSelect={setSelectedId}
          />
        </div>
      )}
    </Page>
  );
}
