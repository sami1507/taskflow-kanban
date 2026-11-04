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

  useEffect(() => saveBoard(board), [board]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    saveTheme(theme);
  }, [theme]);

  const { total, done, percent } = stats(board);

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
    if (next) dispatch({ type: 'move', id, to: next.id, index: board.order[next.id].length });
  };

  const handleSave = (values) => {
    if (editor.card) dispatch({ type: 'update', id: editor.card.id, changes: values });
    else dispatch({ type: 'add', column: editor.column, card: values });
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
        <div className="progress-track" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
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
            onDelete={(id) => dispatch({ type: 'delete', id })}
            onMove={moveByStep}
          />
        ))}
      </main>

      <footer className="footer">
        Built with React + Vite · Your board is saved in this browser
      </footer>

      {editor && <CardEditor card={editor.card} onSave={handleSave} onClose={() => setEditor(null)} />}
    </div>
  );
}
