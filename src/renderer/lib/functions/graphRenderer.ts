import type { GraphNote, NoteGraph } from '../../../shared/notes';
import { GRAPH } from '../constants/graph';
import { getPositions, type Point3D } from './graph';

/** Ce que le graphe doit montrer. */
export interface GraphScene {
  graph: NoteGraph;
  selectedId: number | null;
  /** Fiches trouvées par la recherche : les autres sont estompées. */
  visibleIds: Set<number>;
  isAnalyzing: boolean;
  onSelect: (id: number) => void;
}

/** Fiche placée à l'écran. */
interface Dot {
  note: GraphNote;
  x: number;
  y: number;
  /** Profondeur : positive au fond. */
  z: number;
  scale: number;
  isVisible: boolean;
}

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

const mean = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;

/**
 * Dessine le graphe en continu dans un canvas, hors de React : 60 images par seconde
 * ne doivent pas provoquer 60 rendus. Utilisé par hooks/useGraphCanvas.ts.
 */
export function createGraphRenderer(canvas: HTMLCanvasElement) {
  const context = canvas.getContext('2d')!;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const listeners = new AbortController();

  let scene: GraphScene | null = null;
  let targets = new Map<number, Point3D>();
  const positions = new Map<number, Point3D>();
  let dots: Dot[] = [];

  let rotation = 0.5;
  let tilt = -0.12;
  let zoom = 1;
  let hoveredId: number | null = null;
  let drag: { x: number; y: number; distance: number } | null = null;

  /** Rapproche chaque fiche de sa place : une fiche tout juste rangée glisse vers son groupe. */
  function movePositions() {
    const speed = reducedMotion.matches ? 1 : GRAPH.moveSpeed;
    for (const [id, target] of targets) {
      const current = positions.get(id) ?? [0, 0, 0];
      positions.set(id, current.map((v, axis) => v + (target[axis]! - v) * speed) as Point3D);
    }
  }

  function project(note: GraphNote, width: number, height: number): Dot {
    const [x, y, z] = positions.get(note.id)!;
    const size = (Math.min(width, height) / GRAPH.viewSize) * zoom;
    const turnedX = x * Math.cos(rotation) + z * Math.sin(rotation);
    const turnedZ = z * Math.cos(rotation) - x * Math.sin(rotation);
    const tiltedY = y * Math.cos(tilt) - turnedZ * Math.sin(tilt);
    const depth = y * Math.sin(tilt) + turnedZ * Math.cos(tilt);
    const scale = GRAPH.perspective / (GRAPH.perspective + depth);
    return {
      note,
      x: width / 2 + turnedX * scale * size,
      y: height / 2 + tiltedY * scale * size,
      z: depth,
      scale,
      isVisible: scene!.visibleIds.has(note.id),
    };
  }

  function drawFrame(time: number) {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!scene || !width || !height) return;

    const { graph, selectedId, isAnalyzing } = scene;
    const pixels = window.devicePixelRatio;
    if (canvas.width !== Math.round(width * pixels)) canvas.width = Math.round(width * pixels);
    if (canvas.height !== Math.round(height * pixels)) canvas.height = Math.round(height * pixels);
    context.setTransform(pixels, 0, 0, pixels, 0, 0);
    context.clearRect(0, 0, width, height);

    // Relu à chaque image : suit le changement de thème.
    const style = getComputedStyle(canvas);
    const text = style.color;
    const muted = style.getPropertyValue('--text-muted');
    const background = style.getPropertyValue('--bg');
    const lightness = style.getPropertyValue('--group-lightness');
    const getColor = ({ group }: GraphNote, alpha = 1) =>
      group
        ? `oklch(${lightness} 0.15 ${group.hue} / ${alpha})`
        : `rgb(from ${muted} r g b / ${alpha})`;

    if (!reducedMotion.matches && !drag && hoveredId === null) rotation += GRAPH.spinSpeed;
    movePositions();
    dots = graph.notes.map((note) => project(note, width, height));
    const dotById = new Map(dots.map((dot) => [dot.note.id, dot]));
    const linkedIds = new Set<number>();

    for (const { sourceId, targetId } of graph.links) {
      const source = dotById.get(sourceId);
      const target = dotById.get(targetId);
      if (!source || !target) continue;

      const isActive = sourceId === selectedId || targetId === selectedId;
      if (isActive) linkedIds.add(sourceId === selectedId ? targetId : sourceId);

      const gradient = context.createLinearGradient(source.x, source.y, target.x, target.y);
      gradient.addColorStop(0, getColor(source.note));
      gradient.addColorStop(1, getColor(target.note));
      const alpha = isActive ? 0.95 : 0.3;
      context.globalAlpha = source.isVisible && target.isVisible ? alpha : 0.06;
      context.strokeStyle = gradient;
      context.lineWidth = isActive ? 1.8 : 1;
      context.beginPath();
      context.moveTo(source.x, source.y);
      context.lineTo(target.x, target.y);
      context.stroke();

      if (isActive && !reducedMotion.matches) {
        const progress = (time / GRAPH.pulseMs + targetId * 0.21) % 1;
        const x = source.x + (target.x - source.x) * progress;
        const y = source.y + (target.y - source.y) * progress;
        fillCircle({ x, y }, 2, text);
      }
    }

    // Du fond vers l'avant.
    for (const dot of dots.toSorted((a, b) => b.z - a.z)) {
      const isSelected = dot.note.id === selectedId;
      const isLinked = linkedIds.has(dot.note.id);
      const radius = (isSelected ? 11 : isLinked ? 8 : 6) * dot.scale * Math.sqrt(zoom);
      const haloRadius = radius * (isSelected ? 4 : 3);

      const halo = context.createRadialGradient(dot.x, dot.y, 0, dot.x, dot.y, haloRadius);
      halo.addColorStop(0, getColor(dot.note, isSelected ? 0.5 : 0.28));
      halo.addColorStop(1, getColor(dot.note, 0));
      context.globalAlpha = dot.isVisible ? clamp(1 - dot.z / 420, 0.4, 1) : 0.12;
      fillCircle(dot, haloRadius, halo);
      fillCircle(dot, radius, getColor(dot.note));

      if (isSelected) strokeArc(dot, radius + 4, text, 0, Math.PI * 2);
      else if (isAnalyzing && !dot.note.group) {
        const start = reducedMotion.matches ? 0 : time / 260;
        strokeArc(dot, radius + 5, text, start, start + 4);
      }
    }

    drawLabels(linkedIds, dotById, { text, background, getColor, font: style.fontFamily, width });
  }

  function fillCircle(
    { x, y }: Pick<Dot, 'x' | 'y'>,
    radius: number,
    fill: string | CanvasGradient,
  ) {
    context.fillStyle = fill;
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fill();
  }

  function strokeArc({ x, y }: Dot, radius: number, color: string, start: number, end: number) {
    context.strokeStyle = color;
    context.lineWidth = 2;
    context.beginPath();
    context.arc(x, y, radius, start, end);
    context.stroke();
  }

  /** Noms des groupes, de la fiche ouverte et de ses voisines. Un nom qui en gêne un autre est décalé, sinon omis. */
  function drawLabels(
    linkedIds: Set<number>,
    dotById: Map<number, Dot>,
    options: {
      text: string;
      background: string;
      getColor: (note: GraphNote) => string;
      font: string;
      width: number;
    },
  ) {
    const { text, background, getColor, font, width } = options;
    const taken: { left: number; right: number; y: number }[] = [];

    function drawLabel(label: string, centerX: number, y: number, size: number, color: string) {
      context.font = `600 ${size}px ${font}`;
      const labelWidth = context.measureText(label).width;
      const left = clamp(centerX - labelWidth / 2, 8, Math.max(8, width - labelWidth - 8));
      const right = left + labelWidth;
      const isFree = (labelY: number) =>
        labelY > size &&
        !taken.some(
          (other) =>
            left < other.right + 8 &&
            right > other.left - 8 &&
            Math.abs(labelY - other.y) < GRAPH.labelGap,
        );
      const top = [y, y - GRAPH.labelGap, y + GRAPH.labelGap, y - 2 * GRAPH.labelGap].find(isFree);
      if (top === undefined) return;

      taken.push({ left, right, y: top });
      // Contour de la couleur du fond : le nom reste lisible par-dessus les liens.
      context.lineWidth = 4;
      context.lineJoin = 'round';
      context.strokeStyle = background;
      context.strokeText(label, left, top);
      context.fillStyle = color;
      context.fillText(label, left, top);
    }

    const namedIds = new Set<number>();
    function drawNoteLabel(id: number | null) {
      if (id === null || namedIds.has(id)) return;
      namedIds.add(id);
      const dot = dotById.get(id);
      if (dot?.isVisible) drawLabel(dot.note.title, dot.x, dot.y + 30 * dot.scale, 13, text);
    }

    context.globalAlpha = 1;
    drawNoteLabel(scene!.selectedId);
    drawNoteLabel(hoveredId);

    const visibleDots = dots.filter(({ isVisible, note }) => isVisible && note.group);
    for (const groupDots of Map.groupBy(visibleDots, ({ note }) => note.group!.id).values()) {
      const { note } = groupDots[0]!;
      const top = Math.min(...groupDots.map(({ y }) => y));
      drawLabel(note.group!.name, mean(groupDots.map(({ x }) => x)), top - 18, 16, getColor(note));
    }

    linkedIds.forEach(drawNoteLabel);
  }

  /** Fiche sous la souris. */
  function findNoteId({ offsetX, offsetY }: MouseEvent): number | null {
    const [closest] = dots
      .filter(({ isVisible }) => isVisible)
      .map(({ note, x, y }) => ({ id: note.id, distance: Math.hypot(x - offsetX, y - offsetY) }))
      .sort((a, b) => a.distance - b.distance);
    return closest && closest.distance < GRAPH.clickRadius ? closest.id : null;
  }

  function listen<Type extends keyof HTMLElementEventMap>(
    type: Type,
    listener: (event: HTMLElementEventMap[Type]) => void,
  ) {
    canvas.addEventListener(type, listener, { signal: listeners.signal });
  }

  listen('pointerdown', (event) => {
    drag = { x: event.clientX, y: event.clientY, distance: 0 };
    canvas.setPointerCapture(event.pointerId);
  });
  listen('pointermove', (event) => {
    if (!drag) {
      hoveredId = findNoteId(event);
      canvas.style.cursor = hoveredId === null ? 'grab' : 'pointer';
      return;
    }
    const x = event.clientX - drag.x;
    const y = event.clientY - drag.y;
    rotation -= x * GRAPH.dragSpeed;
    tilt = clamp(tilt + y * GRAPH.dragSpeed, -GRAPH.maxTilt, GRAPH.maxTilt);
    drag = { x: event.clientX, y: event.clientY, distance: drag.distance + Math.hypot(x, y) };
  });
  listen('pointerup', (event) => {
    const isClick = drag !== null && drag.distance < GRAPH.clickTolerance;
    drag = null;
    const id = isClick ? findNoteId(event) : null;
    if (id !== null) scene?.onSelect(id);
  });
  listen('pointercancel', () => {
    drag = null;
  });
  listen('pointerleave', () => {
    hoveredId = null;
  });
  listen('wheel', (event) => {
    event.preventDefault();
    zoom = clamp(zoom * Math.exp(-event.deltaY * 0.001), GRAPH.minZoom, GRAPH.maxZoom);
  });

  let frame = requestAnimationFrame(function loop(time) {
    drawFrame(time);
    frame = requestAnimationFrame(loop);
  });

  return {
    update(next: GraphScene) {
      if (scene?.graph !== next.graph) targets = getPositions(next.graph.notes);
      scene = next;
    },
    destroy() {
      cancelAnimationFrame(frame);
      listeners.abort();
    },
  };
}
