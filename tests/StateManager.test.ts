import { StateManager } from '../src/StateManager';

describe('StateManager', () => {
  test('should set and get values', () => {
    const state = new StateManager();
    state.set('key', 'value');
    expect(state.get('key')).toBe('value');
  });

  test('should return undefined for missing keys', () => {
    const state = new StateManager();
    expect(state.get('missing')).toBeUndefined();
  });

  test('should getAll as copy', () => {
    const state = new StateManager();
    state.set('a', 1);
    state.set('b', 2);
    expect(state.getAll()).toEqual({ a: 1, b: 2 });
    // ensure it's a copy
    state.set('c', 3);
    expect(state.getAll()).not.toHaveProperty('d');
  });
});
