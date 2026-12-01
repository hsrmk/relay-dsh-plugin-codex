import { ReasoningEffortId } from '@deepseek-ai/dsh-llm';
const effortOrder = ['low', 'medium', 'high', 'xhigh'];
/** Group only explicit, matching ID and display-name suffixes; other models stay distinct. */
export function groupCatalog(entries) {
    const groups = new Map();
    const output = [];
    const ids = new Set(entries.map(item => item.id));
    for (const item of entries) {
        const id = /^(.*)-(low|medium|high|xhigh)$/.exec(item.id);
        const name = /^(.*) \((Low|Medium|High|XHigh)\)$/i.exec(item.name);
        if (!id || !name || id[2] !== name[2].toLowerCase() || ids.has(id[1])) {
            output.push(item);
            continue;
        }
        let group = groups.get(id[1]);
        if (!group) {
            group = { id: id[1], name: name[1], variants: new Map() };
            groups.set(group.id, group);
            output.push({ id: group.id, name: group.name });
        }
        group.variants.set(id[2], item.id);
    }
    return { entries: output, groups };
}
export function groupReasoning(group) {
    const efforts = effortOrder.filter(id => group.variants.has(id)).map(id => ({
        id: ReasoningEffortId(id), name: id === 'xhigh' ? 'XHigh' : id[0].toUpperCase() + id.slice(1),
    }));
    return { efforts, defaultEffort: ReasoningEffortId(group.variants.has('medium') ? 'medium' : efforts[0].id) };
}
export function selectVariant(group, effort) {
    const selected = effort ?? groupReasoning(group).defaultEffort;
    const variant = group.variants.get(selected);
    if (!variant)
        throw new Error(`Unsupported Antigravity effort ${selected} for ${group.name}`);
    return variant;
}
export function selectValues(option) {
    if (option.type !== 'select')
        return [];
    return option.options.flatMap((entry) => ('options' in entry ? entry.options : [entry]));
}
export function modelOption(session) {
    return (session.configOptions?.find((c) => c.category === 'model') ??
        session.configOptions?.find((c) => c.id === 'model'));
}
export function modelCatalog(session) {
    const option = modelOption(session);
    if (option)
        return selectValues(option).map((c) => ({ id: c.value, name: c.name }));
    return []; // Never rely on the deprecated/unstable models extension.
}
