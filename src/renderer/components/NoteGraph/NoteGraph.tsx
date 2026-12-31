import { useGraphCanvas } from '../../hooks/useGraphCanvas';
import type { GraphScene } from '../../lib/functions/graphRenderer';
import styles from './NoteGraph.module.css';

/** Graphe en 3D : glisser pour tourner, molette pour zoomer, clic pour ouvrir une fiche. */
export function NoteGraph(scene: GraphScene) {
  const canvasRef = useGraphCanvas(scene);

  return (
    <div className={styles.frame}>
      <canvas
        ref={canvasRef}
        className={styles.canvas}
        role="img"
        aria-label={`Graphe de ${scene.graph.notes.length} fiches et ${scene.graph.links.length} liens`}
      />
    </div>
  );
}
