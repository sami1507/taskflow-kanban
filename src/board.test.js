import test from 'node:test';
import assert from 'node:assert/strict';
import { adjacentColumns, reducer, seed, stats, matches } from './board.js';

const board = () => {
  const state = { cards: {}, order: { todo: [], doing: [], done: [] } };
  for (const id of ['a', 'b', 'c']) {
    state.cards[id] = { id, title: `Card ${id}`, description: '', priority: 'low', tag: '' };
    state.order.todo.push(id);
  }
  return state;
};

test('seed creates cards that are all placed in a column', () => {
  const state = seed();
  const placed = Object.values(state.order).flat();
  assert.equal(placed.length, Object.keys(state.cards).length);
  assert.ok(placed.length > 0);
});

test('add appends a card to the chosen column', () => {
  const next = reducer(board(), {
    type: 'add',
    column: 'doing',
    card: { title: 'New', description: '', priority: 'high', tag: '' },
  });
  assert.equal(next.order.doing.length, 1);
  assert.equal(next.cards[next.order.doing[0]].title, 'New');
});

test('update changes only the given fields', () => {
  const next = reducer(board(), { type: 'update', id: 'a', changes: { title: 'Renamed' } });
  assert.equal(next.cards.a.title, 'Renamed');
  assert.equal(next.cards.a.priority, 'low');
});

test('delete removes the card everywhere', () => {
  const next = reducer(board(), { type: 'delete', id: 'b' });
  assert.equal(next.cards.b, undefined);
  assert.deepEqual(next.order.todo, ['a', 'c']);
});

test('move to another column inserts at the requested index', () => {
  const state = reducer(board(), { type: 'move', id: 'a', to: 'done', index: 0 });
  assert.deepEqual(state.order.todo, ['b', 'c']);
  assert.deepEqual(state.order.done, ['a']);
});

test('move down inside the same column accounts for the removed card', () => {
  // Dropping "a" before the (original) index 2 means it lands between b and c.
  const next = reducer(board(), { type: 'move', id: 'a', to: 'todo', index: 2 });
  assert.deepEqual(next.order.todo, ['b', 'a', 'c']);
});

test('move to the end of the same column', () => {
  const next = reducer(board(), { type: 'move', id: 'a', to: 'todo', index: 3 });
  assert.deepEqual(next.order.todo, ['b', 'c', 'a']);
});

test('move up inside the same column', () => {
  const next = reducer(board(), { type: 'move', id: 'c', to: 'todo', index: 0 });
  assert.deepEqual(next.order.todo, ['c', 'a', 'b']);
});

test('move ignores unknown cards and columns', () => {
  const state = board();
  assert.equal(reducer(state, { type: 'move', id: 'zzz', to: 'done', index: 0 }), state);
  assert.equal(reducer(state, { type: 'move', id: 'a', to: 'nope', index: 0 }), state);
});

test('stats reports completion percentage', () => {
  const state = reducer(board(), { type: 'move', id: 'a', to: 'done', index: 0 });
  assert.deepEqual(stats(state), { total: 3, done: 1, percent: 33 });
  assert.equal(stats({ cards: {}, order: { done: [] } }).percent, 0);
});

test('matches searches title, description and tag', () => {
  const card = { title: 'Fix login bug', description: 'Happens on Safari', tag: 'Auth' };
  assert.ok(matches(card, ''));
  assert.ok(matches(card, 'LOGIN'));
  assert.ok(matches(card, 'safari'));
  assert.ok(matches(card, 'auth'));
  assert.ok(!matches(card, 'payments'));
});

test('adjacentColumns names the columns either side, and none past the ends', () => {
  assert.deepEqual(
    [adjacentColumns('todo').previous, adjacentColumns('todo').next?.title],
    [undefined, 'In Progress'],
  );
  assert.deepEqual(
    [adjacentColumns('doing').previous?.title, adjacentColumns('doing').next?.title],
    ['To Do', 'Done'],
  );
  assert.deepEqual([adjacentColumns('done').previous?.title, adjacentColumns('done').next], ['In Progress', undefined]);
  assert.deepEqual(adjacentColumns('nope'), { previous: undefined, next: undefined });
});
