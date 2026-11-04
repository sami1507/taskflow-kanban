import Card from './Card.jsx';

export default function Column({
  column,
  cardIds,
  cards,
  isMatch,
  dragId,
  dropTarget,
  onDragStart,
  onDragEnd,
  onDropTarget,
  onDrop,
  onAdd,
  onEdit,
  onDelete,
  onMove,
}) {
  const isOver = dragId && dropTarget?.col === column.id;
  const lineAt = (index) => isOver && dropTarget.index === index;

  // Hovering the empty part of the column means "drop at the end".
  const handleDragOver = (event) => {
    if (!dragId) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    if (!event.target.closest('.card')) onDropTarget({ col: column.id, index: cardIds.length });
  };

  return (
    <section
      className={`column${isOver ? ' is-over' : ''}`}
      data-column={column.id}
      onDragOver={handleDragOver}
      onDrop={(event) => {
        event.preventDefault();
        onDrop();
      }}
    >
      <header className="column-header">
        <h2>
          <span aria-hidden="true">{column.emoji}</span> {column.title}
        </h2>
        <span className="count">{cardIds.length}</span>
      </header>

      <div className="column-body">
        {cardIds.map((id, index) => (
          <div key={id} className="slot">
            {lineAt(index) && <div className="drop-line" />}
            <Card
              card={cards[id]}
              dimmed={!isMatch(cards[id])}
              dragging={dragId === id}
              canMoveLeft={column.id !== 'todo'}
              canMoveRight={column.id !== 'done'}
              onDragStart={() => onDragStart(id)}
              onDragEnd={onDragEnd}
              onDragOver={(event) => {
                if (!dragId) return;
                event.preventDefault();
                event.stopPropagation();
                const rect = event.currentTarget.getBoundingClientRect();
                const after = event.clientY > rect.top + rect.height / 2;
                onDropTarget({ col: column.id, index: after ? index + 1 : index });
              }}
              onEdit={() => onEdit(cards[id])}
              onDelete={() => onDelete(id)}
              onMove={(step) => onMove(id, column.id, step)}
            />
          </div>
        ))}
        {lineAt(cardIds.length) && <div className="drop-line" />}

        {cardIds.length === 0 && !isOver && <p className="empty">Nothing here yet</p>}
      </div>

      <button className="add-btn" onClick={onAdd}>
        + Add a card
      </button>
    </section>
  );
}
