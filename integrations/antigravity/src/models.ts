import type {
  NewSessionResponse,
  SessionConfigOption,
  SessionConfigSelectOption,
} from '@agentclientprotocol/sdk';
import { ReasoningEffortId } from '@deepseek-ai/dsh-llm';

export type CatalogEntry = { id: string; name: string };
type Group = { id: string; name: string; variants: Map<string, string> };
const effortOrder = ['low', 'medium', 'high', 'xhigh'];

/** Group only explicit, matching ID and display-name suffixes; other models stay distinct. */
export function groupCatalog(entries: readonly CatalogEntry[]): { entries: CatalogEntry[]; groups: Map<string, Group> } {
  const groups = new Map<string, Group>();
  const output: CatalogEntry[] = [];
  const ids = new Set(entries.map(item => item.id));
  for (const item of entries) {
    const id = /^(.*)-(low|medium|high|xhigh)$/.exec(item.id);
    const name = /^(.*) \((Low|Medium|High|XHigh)\)$/i.exec(item.name);
    if (!id || !name || id[2] !== name[2]!.toLowerCase() || ids.has(id[1]!)) {
      output.push(item);
      continue;
    }
    let group = groups.get(id[1]!);
    if (!group) {
      group = { id: id[1]!, name: name[1]!, variants: new Map() };
      groups.set(group.id, group);
      output.push({ id: group.id, name: group.name });
    }
    group.variants.set(id[2]!, item.id);
  }
  return { entries: output, groups };
}

export function groupReasoning(group: Group) {
  const efforts = effortOrder.filter(id => group.variants.has(id)).map(id => ({
    id: ReasoningEffortId(id), name: id === 'xhigh' ? 'XHigh' : id[0]!.toUpperCase() + id.slice(1),
  }));
  return { efforts, defaultEffort: ReasoningEffortId(group.variants.has('medium') ? 'medium' : efforts[0]!.id) };
}

export function selectVariant(group: Group, effort?: string): string {
  const selected = effort ?? groupReasoning(group).defaultEffort;
  const variant = group.variants.get(selected);
  if (!variant) throw new Error(`Unsupported Antigravity effort ${selected} for ${group.name}`);
  return variant;
}
export function selectValues(option: SessionConfigOption): SessionConfigSelectOption[] {
  if (option.type !== 'select') return [];
  return option.options.flatMap((entry) => ('options' in entry ? entry.options : [entry]));
}
export function modelOption(session: NewSessionResponse): SessionConfigOption | undefined {
  return (
    session.configOptions?.find((c) => c.category === 'model') ??
    session.configOptions?.find((c) => c.id === 'model')
  );
}
export function modelCatalog(session: NewSessionResponse): { id: string; name: string }[] {
  const option = modelOption(session);
  if (option) return selectValues(option).map((c) => ({ id: c.value, name: c.name }));
  return []; // Never rely on the deprecated/unstable models extension.
}
