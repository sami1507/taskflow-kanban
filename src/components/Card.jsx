export default function Card({
  card,
  dimmed,
  dragging,
  canMoveLeft,
  canMoveRight,
  onDragStart,
  onDragEnd,
  onDragOver,
  onEdit,
  onDelete,
  onMove,
}) {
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
        <span className={`badge badge-${card.priority}`}>{card.priority}</span>
        {card.tag && <span className="tag">#{card.tag}</span>}

        <div className="card-actions">
          {canMoveLeft && (
            <button onClick={() => onMove(-1)} aria-label="Move to previous column" title="Move left">
              ‹
            </button>
          )}
          {canMoveRight && (
            <button onClick={() => onMove(1)} aria-label="Move to next column" title="Move right">
              ›
            </button>
          )}
          <button onClick={onEdit} aria-label={`Edit ${card.title}`} title="Edit">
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
