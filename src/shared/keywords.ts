/**
 * Mots-clés proposés dans les paramètres. Pour en ajouter un, il suffit de compléter la liste.
 * `terms` : expressions anglaises cherchées dans le titre et le résumé (au moins une suffit).
 */
export const KEYWORDS = [
  { id: 'agents', label: 'Agents', terms: ['agent'] },
  { id: 'llm', label: 'LLM', terms: ['LLM', 'large language model'] },
  { id: 'rag', label: 'RAG', terms: ['RAG', 'retrieval-augmented'] },
  { id: 'reasoning', label: 'Raisonnement', terms: ['reasoning'] },
  { id: 'rl', label: 'Apprentissage par renforcement', terms: ['reinforcement learning'] },
  { id: 'multimodal', label: 'Multimodal', terms: ['multimodal'] },
  { id: 'diffusion', label: 'Diffusion', terms: ['diffusion'] },
  { id: 'benchmark', label: 'Benchmark', terms: ['benchmark'] },
  { id: 'safety', label: 'Sécurité et alignement', terms: ['safety', 'alignment'] },
  { id: 'fine-tuning', label: 'Fine-tuning', terms: ['fine-tuning'] },
  { id: 'code', label: 'Génération de code', terms: ['code generation', 'coding agent'] },
  { id: 'world-models', label: 'World models', terms: ['world model'] },

  // Agents de code et harness
  { id: 'claude-code', label: 'Claude Code', terms: ['Claude Code'] },
  { id: 'codex', label: 'Codex', terms: ['Codex'] },
  { id: 'hermes-agent', label: 'Hermes Agent', terms: ['Hermes Agent'] },
  {
    id: 'open-agents',
    label: 'OpenHands, OpenCode, OpenClaw',
    terms: ['OpenHands', 'OpenCode', 'OpenClaw'],
  },
  { id: 'harness', label: 'Harness', terms: ['harness'] },
  { id: 'mcp', label: 'MCP', terms: ['MCP', 'Model Context Protocol'] },
  { id: 'agent-skills', label: 'Agent skills', terms: ['agent skills'] },
  { id: 'tool-use', label: "Utilisation d'outils", terms: ['tool use'] },
  { id: 'computer-use', label: 'Computer use', terms: ['computer use'] },
  { id: 'swe-bench', label: 'SWE-bench', terms: ['SWE-bench'] },
] as const;

export type KeywordId = (typeof KEYWORDS)[number]['id'];

export function isKeywordId(value: unknown): value is KeywordId {
  return KEYWORDS.some((keyword) => keyword.id === value);
}
