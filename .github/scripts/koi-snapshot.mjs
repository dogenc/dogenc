// Adapt the profile's aggregates to git-koi v1.0.2. No repo names or real IDs.
import { readFileSync, writeFileSync } from "node:fs";

const [calendar, palette, output] = process.argv.slice(2);
const { account_id, days } = JSON.parse(readFileSync(calendar, "utf8"));
const languages = JSON.parse(readFileSync(palette, "utf8"));
if (!account_id || !days.length || days.some((d, i) => i &&
    Date.parse(d.date) - Date.parse(days[i - 1].date) !== 86400000))
  throw new Error("Unvollständiger Aktivitätskalender");

// The renderer counts one vote per repository. Allocate synthetic votes
// proportionally to bytes, rounding cumulative boundaries to avoid drift.
const repositories = [];
const language_colors = {};
const total = languages.reduce((sum, l) => sum + l.size, 0);
let cumulative = 0;
for (const { name, size, color } of languages) {
  language_colors[name] = color;
  cumulative += size;
  const end = total ? Math.round(cumulative / total * 10000) : 0;
  while (repositories.length < end) {
    repositories.push({ repository_id: repositories.length + 1, visibility: "public",
      is_fork: false, primary_language: name });
  }
}
writeFileSync(output, JSON.stringify({
  schema_version: 3, account_id, repositories, language_colors,
  contribution_history: { observed_on: days.at(-1).date, days },
}));
