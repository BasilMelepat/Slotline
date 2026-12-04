import { useEffect, useRef } from 'react';
import { hue } from '../lib/time.js';

const HOLD_MS = 500;
const MOVE_PX = 10;

/**
 * Filled chip = active project, outlined chip = inactive. Tap the chip to switch.
 * When `onLongPress` is given, holding the chip down opens it for editing instead.
 */
export default function ProjectChip({ project, onToggle, onRemove, onLongPress }) {
  const timer = useRef(0);
  const start = useRef(null);
  const fired = useRef(false);
  useEffect(() => () => clearTimeout(timer.current), []);

  const cancel = () => {
    clearTimeout(timer.current);
    start.current = null;
  };

  const press = onLongPress && {
    onPointerDown: (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      fired.current = false;
      start.current = { x: e.clientX, y: e.clientY };
      clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        fired.current = true;
        start.current = null;
        if (navigator.vibrate) navigator.vibrate(15);
        onLongPress();
      }, HOLD_MS);
    },
    onPointerMove: (e) => {
      const s = start.current;
      if (s && Math.hypot(e.clientX - s.x, e.clientY - s.y) > MOVE_PX) cancel();
    },
    onPointerUp: cancel,
    onPointerLeave: cancel,
    onPointerCancel: cancel,
    onContextMenu: (e) => e.preventDefault(), // stops the phone's own long-press menu
  };

  return (
    <span className={`chip${project.active ? ' on' : ''}`} style={{ '--h': hue(project.name) }}>
      <button
        type="button"
        className={`chip-main${onLongPress ? ' holdable' : ''}`}
        aria-pressed={project.active}
        title={
          (project.active ? 'Active. Tap to make inactive.' : 'Inactive. Tap to make active.') +
          (onLongPress ? ' Press and hold to rename.' : '')
        }
        {...press}
        onClick={(e) => {
          e.stopPropagation();
          if (fired.current) {
            fired.current = false; // the hold already opened the editor, so this click is not a toggle
            return;
          }
          onToggle();
        }}
      >
        <span className="dot" />
        {project.name}
      </button>
      {onRemove && (
        <button type="button" className="chip-x" aria-label={`Remove ${project.name}`} onClick={onRemove}>
          ×
        </button>
      )}
    </span>
  );
}
