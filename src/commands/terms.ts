import pc from "picocolors";
import { readFileContent } from "../utils/fs.js";
import { loadGlossary } from "../glossary/loadGlossary.js";
import { extractTerms } from "../glossary/extractTerms.js";
import { reportJson } from "../reporter/jsonReporter.js";

/**
 * Extract and display terms from a file or text.
 */
export async function handleTerms(
  input: string,
  options: { glossaryPath?: string; json?: boolean }
): Promise<void> {
  const glossary = await loadGlossary(options.glossaryPath);

  let text: string;
  try {
    text = await readFileContent(input);
  } catch {
    // If file doesn't exist, treat input as text
    text = input;
  }

  const terms = extractTerms(text, glossary);

  if (options.json) {
    console.log(JSON.stringify(terms, null, 2));
    return;
  }

  if (terms.length === 0) {
    console.log(pc.dim("未发现技术术语"));
    return;
  }

  console.log();
  console.log(pc.cyan(`📖 发现 ${terms.length} 个技术术语：`));
  console.log();

  for (const term of terms) {
    const termLabel = term.translation
      ? `${pc.bold(term.term)} → ${term.translation}`
      : pc.bold(term.term);
    console.log(`  • ${termLabel}`);
    if (term.explanation) {
      console.log(`    ${pc.dim(term.explanation)}`);
    }
  }

  console.log();
}
