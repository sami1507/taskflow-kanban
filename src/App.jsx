import { useCallback, useEffect, useReducer, useState } from 'react';
import { COLUMNS, matches, reducer, stats } from './board.js';
import { loadBoard, loadTheme, saveBoard, saveTheme } from './storage.js';
import Column from './components/Column.jsx';
import CardEditor from './components/CardEditor.jsx';

export default function App() {
  const [board, dispatch] = useReducer(reducer, undefined, loadBoard);
  const [theme, setTheme] = useState(loadTheme);
  const [query, setQuery] = useState('');
  const [editor, setEditor] = useState(null); // { column, card? }
  const [dragId, setDragId] = useState(null);
  const [dropTarget, setDropTarget] = useState(null); // { col, index }
  // A polite status message after each change, and where keyboard focus should
  // land next, so moving or deleting a card never leaves focus on <body>.
  const [announcement, setAnnouncement] = useState('');
  const [focusRequest, setFocusRequest] = useState(null); // { kind: 'card', id, direction } | { kind: 'column', column }
  const clearFocusRequest = useCallback(() => setFocusRequest(null), []);

  useEffect(() => saveBoard(board), [board]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    saveTheme(theme);
  }, [theme]);

  const { total, done, percent } = stats(board);
  const matchCount = query.trim()
    ? Object.values(board.cards).filter((card) => matches(card, query)).length
    : null;

  const endDrag = useCallback(() => {
    setDragId(null);
    setDropTarget(null);
  }, []);

  const handleDrop = useCallback(() => {
    if (dragId && dropTarget) {
      dispatch({ type: 'move', id: dragId, to: dropTarget.col, index: dropTarget.index });
    }
    endDrag();
  }, [dragId, dropTarget, endDrag]);

  const moveByStep = (id, from, step) => {
    const next = COLUMNS[COLUMNS.findIndex((c) => c.id === from) + step];
    if (!next) return;
    dispatch({ type: 'move', id, to: next.id, index: board.order[next.id].length });
    setAnnouncement(`Moved “${board.cards[id].title}” to ${next.title}.`);
    setFocusRequest({ kind: 'card', id, direction: step > 0 ? 'next' : 'previous' });
  };

  const handleDelete = (id, column) => {
    const title = board.cards[id]?.title ?? 'card';
    dispatch({ type: 'delete', id });
    setAnnouncement(`Deleted “${title}”.`);
    setFocusRequest({ kind: 'column', column });
  };

  const handleSave = (values) => {
    if (editor.card) {
      dispatch({ type: 'update', id: editor.card.id, changes: values });
      setAnnouncement(`Saved “${values.title}”.`);
    } else {
      dispatch({ type: 'add', column: editor.column, card: values });
      setAnnouncement(`Added “${values.title}” to ${COLUMNS.find((c) => c.id === editor.column).title}.`);
    }
    setEditor(null);
  };

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="brand-logo" aria-hidden="true">🗂️</span>
          <div>
            <h1>TaskFlow</h1>
            <p>Drag cards, finish work.</p>
          </div>
        </div>

        <div className="toolbar">
          <label className="search">
            <span className="visually-hidden">Search cards</span>
            <input
              type="search"
              placeholder="Search cards…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          <button
            className="icon-btn"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            title="Toggle theme"
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
          <button
            className="ghost-btn"
            onClick={() => window.confirm('Reset the board to the demo data?') && dispatch({ type: 'reset' })}
          >
            Reset
          </button>
        </div>
      </header>

      <section className="progress" aria-label="Progress">
        <div className="progress-text">
          <strong>{percent}%</strong> complete · {done} of {total} tasks done
        </div>
        <div
          className="progress-track"
          role="progressbar"
          aria-label="Tasks done"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuetext={`${percent}%, ${done} of ${total} tasks`}
        >
          <div className="progress-fill" style={{ width: `${percent}%` }} />
        </div>
      </section>

      <main className="board">
        {COLUMNS.map((column) => (
          <Column
            key={column.id}
            column={column}
            cardIds={board.order[column.id]}
            cards={board.cards}
            isMatch={(card) => matches(card, query)}
            dragId={dragId}
            dropTarget={dropTarget}
            onDragStart={setDragId}
            onDragEnd={endDrag}
            onDropTarget={setDropTarget}
            onDrop={handleDrop}
            onAdd={() => setEditor({ column: column.id })}
            onEdit={(card) => setEditor({ column: column.id, card })}
            onDelete={(id) => handleDelete(id, column.id)}
            onMove={moveByStep}
            focusRequest={focusRequest}
            onFocusHandled={clearFocusRequest}
          />
        ))}
      </main>

      <p className="visually-hidden" role="status">
        {matchCount === null ? announcement : `${matchCount} of ${total} cards match “${query.trim()}”.`}
      </p>

      <footer className="footer">
        Built with React + Vite · Your board is saved in this browser
      </footer>

      {editor && <CardEditor card={editor.card} onSave={handleSave} onClose={() => setEditor(null)} />}
    </div>
  );
}
