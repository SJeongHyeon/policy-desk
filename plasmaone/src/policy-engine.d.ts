export type PolicyMatch = { id: string; title: string; body: string; score: number };
export function searchPolicies(question: string, context: { hasPhoto: boolean }): PolicyMatch[];
export function getClarificationMessage(question: string, matches: PolicyMatch[], context: { hasPhoto: boolean }): string;
export function getNoMatchMessage(question: string): string;
