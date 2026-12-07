// Pure board logic: no React, no browser APIs, so it is trivially testable with `node --test`.

export const COLUMNS = [
  { id: 'todo', title: 'To Do', emoji: '📝' },
  { id: 'doing', title: 'In Progress', emoji: '🚀' },
  { id: 'done', title: 'Done', emoji: '✅' },
];

export const PRIORITIES = ['low', 'medium', 'high'];

/** The columns either side of `id`, used to name the ‹ › buttons ("Move … to Done"). */
export function adjacentColumns(id) {
  const position = COLUMNS.findIndex((c) => c.id === id);
  if (position === -1) return { previous: undefined, next: undefined };
  return { previous: COLUMNS[position - 1], next: COLUMNS[position + 1] };
}

let counter = 0;
export const uid = () =>
  `${Date.now().toString(36)}${(counter++).toString(36)}${Math.random().toString(36).slice(2, 6)}`;

const emptyOrder = () => Object.fromEntries(COLUMNS.map((c) => [c.id, []]));

/** Demo data shown on first launch (and after "Reset"). */
export function seed() {
  const demo = [
    ['todo', 'Design the landing page', 'Sketch the hero, features and pricing sections.', 'high', 'design'],
    ['todo', 'Write the launch blog post', 'Announce the beta to the newsletter list.', 'medium', 'marketing'],
    ['todo', 'Set up error monitoring', '', 'low', 'devops'],
    ['doing', 'Build the drag & drop board', 'Cards can be reordered and moved across columns.', 'high', 'dev'],
    ['doing', 'Review pull requests', 'Two PRs waiting for review.', 'medium', 'dev'],
    ['done', 'Create the project repo', 'Vite + React + GitHub Actions.', 'low', 'devops'],
    ['done', 'Pick a color palette', 'Violet and cyan accents, light and dark.', 'low', 'design'],
  ];

  const state = { cards: {}, order: emptyOrder() };
  for (const [column, title, description, priority, tag] of demo) {
    const id = uid();
    state.cards[id] = { id, title, description, priority, tag, createdAt: Date.now() };
    state.order[column].push(id);
  }
  return state;
}

export function reducer(state, action) {
  switch (action.type) {
    case 'add': {
      const id = uid();
      const card = { id, createdAt: Date.now(), ...action.card };
      return {
        cards: { ...state.cards, [id]: card },
        order: { ...state.order, [action.column]: [...state.order[action.column], id] },
      };
    }

    case 'update': {
      const current = state.cards[action.id];
      if (!current) return state;
      return { ...state, cards: { ...state.cards, [action.id]: { ...current, ...action.changes } } };
    }

    case 'delete': {
      const { [action.id]: _removed, ...cards } = state.cards;
      const order = {};
      for (const col of Object.keys(state.order)) {
        order[col] = state.order[col].filter((id) => id !== action.id);
      }
      return { cards, order };
    }

    case 'move': {
      const { id, to } = action;
      if (!state.cards[id] || !state.order[to]) return state;

      const from = Object.keys(state.order).find((col) => state.order[col].includes(id));
      let index = action.index;
      // Dropping further down the same column: the removal shifts everything up by one.
      if (from === to && state.order[from].indexOf(id) < index) index -= 1;

      const order = {};
      for (const col of Object.keys(state.order)) {
        order[col] = state.order[col].filter((x) => x !== id);
      }
      const list = [...order[to]];
      list.splice(Math.max(0, Math.min(index, list.length)), 0, id);
      order[to] = list;
      return { ...state, order };
    }

    case 'reset':
      return seed();

    default:
      return state;
  }
}

export function stats(state) {
  const total = Object.keys(state.cards).length;
  const done = state.order.done?.length ?? 0;
  return { total, done, percent: total === 0 ? 0 : Math.round((done / total) * 100) };
}

/** Case-insensitive search across title, description and tag. An empty query matches everything. */
export function matches(card, query) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return [card.title, card.description, card.tag].some((field) => field?.toLowerCase().includes(q));
}
