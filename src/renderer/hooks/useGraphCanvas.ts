import { useEffect, useRef } from 'react';
import { createGraphRenderer, type GraphScene } from '../lib/functions/graphRenderer';

/** Relie un canvas au dessin du graphe. Renvoie la ref à donner au `<canvas>`. */
export function useGraphCanvas(scene: GraphScene) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<ReturnType<typeof createGraphRenderer>>(null);

  useEffect(() => {
    const renderer = createGraphRenderer(canvasRef.current!);
    rendererRef.current = renderer;
    return () => renderer.destroy();
  }, []);

  // Après chaque rendu : le dessin lit toujours le dernier état.
  useEffect(() => rendererRef.current?.update(scene));

  return canvasRef;
}
