import type { TranslateOptions } from "../types.js";
import { translateText } from "./translate.js";
import { reportConsole } from "../reporter/consoleReporter.js";
import { reportJson } from "../reporter/jsonReporter.js";
import { resolveOptionsAsync } from "../config.js";

/**
 * Explain a technical concept.
 * This is essentially translate with mode=explain.
 */
export async function handleExplain(
  text: string,
  partialOptions: Partial<TranslateOptions>
): Promise<void> {
  const options = await resolveOptionsAsync({ ...partialOptions, mode: "explain" });
  const result = await translateText(text, { ...partialOptions, mode: "explain" });

  if (options.json) {
    console.log(reportJson(result));
  } else {
    reportConsole(result, "explain");
  }
}
