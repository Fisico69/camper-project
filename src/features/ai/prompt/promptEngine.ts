import { buildKnowledge } from "@/knowledge";

export function createPrompt(
  role: string,
  schema: string,
  data: string,
) {
  return `
${buildKnowledge()}

RUOLO

${role}

------------------------

OUTPUT

${schema}

------------------------

DATI

${data}
`.trim();
}
