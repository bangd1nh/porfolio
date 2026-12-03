/** Folds spelling differences ("Express.js" / "Express", "LLM tooling" / "LLM"). */
const ALIASES: Record<string, string> = {
  llmtooling: "llm",
  vectordatabases: "vectorsearch",
}

export function normalizeTech(name: string) {
  const key = name.toLowerCase().replace(/\.js$/, "").replace(/[\s.]+/g, "")
  return ALIASES[key] ?? key
}
