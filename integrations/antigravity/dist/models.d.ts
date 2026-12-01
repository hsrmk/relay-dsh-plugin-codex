import type { NewSessionResponse, SessionConfigOption, SessionConfigSelectOption } from '@agentclientprotocol/sdk';
import { ReasoningEffortId } from '@deepseek-ai/dsh-llm';
export type CatalogEntry = {
    id: string;
    name: string;
};
type Group = {
    id: string;
    name: string;
    variants: Map<string, string>;
};
/** Group only explicit, matching ID and display-name suffixes; other models stay distinct. */
export declare function groupCatalog(entries: readonly CatalogEntry[]): {
    entries: CatalogEntry[];
    groups: Map<string, Group>;
};
export declare function groupReasoning(group: Group): {
    efforts: {
        id: ReasoningEffortId;
        name: string;
    }[];
    defaultEffort: ReasoningEffortId;
};
export declare function selectVariant(group: Group, effort?: string): string;
export declare function selectValues(option: SessionConfigOption): SessionConfigSelectOption[];
export declare function modelOption(session: NewSessionResponse): SessionConfigOption | undefined;
export declare function modelCatalog(session: NewSessionResponse): {
    id: string;
    name: string;
}[];
export {};
