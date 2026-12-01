import { describe, expect, it } from 'vitest';
import { groupCatalog, groupReasoning, selectVariant } from '../src/models.js';

describe('dynamic Antigravity effort variants', () => {
  const catalog = [
    { id: 'model-high', name: 'Model (High)' },
    { id: 'model-low', name: 'Model (Low)' },
    { id: 'model-xhigh', name: 'Model (XHigh)' },
    { id: 'orchestrator-neon', name: 'Orchestrator (Neon)' },
  ];
  it('groups only matching effort suffixes and selects the actual provider ID', () => {
    const { entries, groups } = groupCatalog(catalog);
    expect(entries).toEqual([{ id: 'model', name: 'Model' }, catalog[3]]);
    const group = groups.get('model')!;
    expect(groupReasoning(group)).toEqual({ efforts: [
      { id: 'low', name: 'Low' }, { id: 'high', name: 'High' }, { id: 'xhigh', name: 'XHigh' },
    ], defaultEffort: 'low' });
    expect(selectVariant(group, 'xhigh')).toBe('model-xhigh');
    expect(() => selectVariant(group, 'medium')).toThrow();
  });
  it('keeps a standalone model distinct when its ID collides with a group', () => {
    const entries = [...catalog, { id: 'model', name: 'Standalone' }];
    expect(groupCatalog(entries).entries).toEqual(entries);
  });
});
