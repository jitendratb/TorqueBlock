export function normalizeFaqs(faqs) {
  if (!faqs) return [];
  const items = Array.isArray(faqs) ? faqs : typeof faqs === "object" ? [faqs] : [];
  const list = [];

  for (const item of items) {
    if (!item || typeof item !== "object") continue;

    const question = item.question || item.name || item.q;
    const answer = item.answer || item.acceptedAnswer?.text || item.a;
    if (question && answer) {
      list.push({ question, answer });
      continue;
    }

    for (const [key, value] of Object.entries(item)) {
      if (key === "_id" || typeof value !== "string" || !key.trim() || !value.trim()) continue;
      list.push({ question: key.trim(), answer: value.trim() });
    }
  }

  return list;
}
