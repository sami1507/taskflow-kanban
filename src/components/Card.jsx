import { useEffect, useRef } from 'react';

export default function Card({
  card,
  dimmed,
  dragging,
  previousTitle,
  nextTitle,
  focusDirection,
  onFocusHandled,
  onDragStart,
  onDragEnd,
  onDragOver,
  onEdit,
  onDelete,
  onMove,
}) {
  const previousRef = useRef(null);
  const nextRef = useRef(null);
  const editRef = useRef(null);

  // Right after a move button was used, the card re-mounts in its new column:
  // keep focus on it, going the same way if possible.
  useEffect(() => {
    if (!focusDirection) return;
    const target =
      focusDirection === 'next'
        ? (nextRef.current ?? previousRef.current)
        : (previousRef.current ?? nextRef.current);
    (target ?? editRef.current)?.focus();
    onFocusHandled();
  }, [focusDirection, onFocusHandled]);

  return (
    <article
      className={`card priority-${card.priority}${dragging ? ' is-dragging' : ''}${dimmed ? ' is-dimmed' : ''}`}
      draggable
      onDragStart={(event) => {
        event.dataTransfer.effectAllowed = 'move';
        event.dataTransfer.setData('text/plain', card.id); // required by Firefox
        // Update React state after the browser has captured the drag image.
        setTimeout(onDragStart, 0);
      }}
      onDragEnd={onDragEnd}
      onDragOver={onDragOver}
    >
      <div className="card-top">
        <h3>{card.title}</h3>
      </div>
      {card.description && <p className="card-desc">{card.description}</p>}

      <div className="card-meta">
        <span className={`badge badge-${card.priority}`}>
          <span className="visually-hidden">Priority:</span> {card.priority}
        </span>
        {card.tag && <span className="tag">#{card.tag}</span>}

        <div className="card-actions">
          {previousTitle && (
            <button
              ref={previousRef}
              onClick={() => onMove(-1)}
              aria-label={`Move “${card.title}” to ${previousTitle}`}
              title={`Move to ${previousTitle}`}
            >
              ‹
            </button>
          )}
          {nextTitle && (
            <button
              ref={nextRef}
              onClick={() => onMove(1)}
              aria-label={`Move “${card.title}” to ${nextTitle}`}
              title={`Move to ${nextTitle}`}
            >
              ›
            </button>
          )}
          <button ref={editRef} onClick={onEdit} aria-label={`Edit ${card.title}`} title="Edit">
            ✎
          </button>
          <button className="danger" onClick={onDelete} aria-label={`Delete ${card.title}`} title="Delete">
            ✕
          </button>
        </div>
      </div>
    </article>
  );
}
