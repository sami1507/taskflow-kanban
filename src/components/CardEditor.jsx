import { useEffect, useRef, useState } from 'react';
import { PRIORITIES } from '../board.js';

/** Modal form used both for creating and editing a card (native <dialog>). */
export default function CardEditor({ card, onSave, onClose }) {
  const dialogRef = useRef(null);
  const [title, setTitle] = useState(card?.title ?? '');
  const [description, setDescription] = useState(card?.description ?? '');
  const [priority, setPriority] = useState(card?.priority ?? 'medium');
  const [tag, setTag] = useState(card?.tag ?? '');

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  const submit = (event) => {
    event.preventDefault();
    if (!title.trim()) return;
    // Close the native dialog first so the browser hands focus back to the
    // button that opened it; unmounting an open dialog drops focus on <body>.
    dialogRef.current?.close();
    onSave({
      title: title.trim(),
      description: description.trim(),
      priority,
      tag: tag.trim().replace(/^#/, ''),
    });
  };

  return (
    <dialog
      ref={dialogRef}
      className="editor"
      aria-labelledby="editor-title"
      onClose={onClose}
      onClick={(event) => event.target === dialogRef.current && dialogRef.current.close()}
    >
      <form onSubmit={submit}>
        <h2 id="editor-title">{card ? 'Edit card' : 'New card'}</h2>

        <label>
          Title
          <input
            autoFocus
            required
            maxLength={80}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="What needs to be done?"
          />
        </label>

        <label>
          Description
          <textarea
            rows={3}
            maxLength={240}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Optional details"
          />
        </label>

        <div className="row">
          <label>
            Priority
            <select value={priority} onChange={(e) => setPriority(e.target.value)}>
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </label>
          <label>
            Tag
            <input maxLength={20} value={tag} onChange={(e) => setTag(e.target.value)} placeholder="e.g. design" />
          </label>
        </div>

        <div className="editor-actions">
          <button type="button" className="ghost-btn" onClick={() => dialogRef.current.close()}>
            Cancel
          </button>
          <button type="submit" className="primary-btn">
            {card ? 'Save changes' : 'Add card'}
          </button>
        </div>
      </form>
    </dialog>
  );
}
