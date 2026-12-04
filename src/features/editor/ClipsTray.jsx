// The Clips tray: every clip of the project, draggable onto the timeline.
import { useEffect, useRef, useState } from 'react';
import { Plus } from 'lucide-react';
import { cx } from '@shared/utils/classNames.js';
import { formatClipCount } from '@shared/utils/formatting.js';
import ClipTile from './ClipTile.jsx';
import { currentClipDrag, endClipDrag } from './clipDrag.js';
import { useEditor } from './editorContext.js';
import './clips-tray.css';

export default function ClipsTray({ projectId, items, over, busyClipId, onAdd, onAction, onDelete }) {
  const { state, dispatch } = useEditor();
  const [blockOver, setBlockOver] = useState(false);
  const tilesRef = useRef(null);
  const shownCount = useRef(items.length);

  useEffect(() => {
    if (items.length > shownCount.current) {
      const tiles = tilesRef.current;
      if (tiles) tiles.scrollLeft = tiles.scrollWidth;
    }
    shownCount.current = items.length;
  }, [items.length]);

  useEffect(() => {
    const clear = () => setBlockOver(false);
    window.addEventListener('dragend', clear);
    return () => window.removeEventListener('dragend', clear);
  }, []);

  const fromTimeline = () => currentClipDrag()?.from === 'timeline';

  const onDragOver = (event) => {
    if (!fromTimeline()) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    setBlockOver(true);
  };

  const onDragLeave = (event) => {
    if (!event.currentTarget.contains(event.relatedTarget)) setBlockOver(false);
  };

  const onDrop = (event) => {
    const drag = currentClipDrag();
    if (drag?.from !== 'timeline') return;
    event.preventDefault();
    setBlockOver(false);
    dispatch({ type: 'setTimeline', timeline: state.timeline.filter((clipId) => clipId !== drag.clipId) });
    endClipDrag();
  };

  return (
    <section
      className={cx('clips-tray', (over || blockOver) && 'clips-tray--over')}
      aria-label="Clips"
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
    >
      <div className="clips-tray__header">
        <span>Clips</span>
        <span className="clips-tray__muted">{formatClipCount(items.length)}</span>
        <span className="clips-tray__spacer" />
        <span className="clips-tray__muted">Drop video or audio files here</span>
      </div>

      <div className="clips-tray__tiles" ref={tilesRef}>
        {items.map((item) => (
          <ClipTile
            key={item.clip.id}
            projectId={projectId}
            item={item}
            busy={busyClipId === item.clip.id}
            onAction={onAction}
            onDelete={onDelete}
          />
        ))}
        <button type="button" className="clip-tile clip-tile--add" onClick={onAdd}>
          <span className="clip-tile__thumb">
            <Plus className="clip-tile__placeholder" aria-hidden="true" />
          </span>
          <span className="clip-tile__name">Add video or audio</span>
        </button>
      </div>
    </section>
  );
}
