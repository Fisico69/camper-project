import {
  sellerChecklist,
  riskRules,
  buyingRules,
  marketRules,
} from ".";

export function buildKnowledge(): string {
  return `
CHECKLIST VENDITORE
${sellerChecklist.map(i => "- " + i).join("\n")}

RISCHI
${riskRules.map(i => "- " + i).join("\n")}

REGOLE ACQUISTO
${buyingRules.map(i => "- " + i).join("\n")}

REGOLE MERCATO
${marketRules.map(i => "- " + i).join("\n")}
`;
}
