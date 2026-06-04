import { readFile } from "node:fs/promises";
import { parse } from "yaml";
import { z } from "zod";
import type { Glossary } from "../types.js";
import { defaultGlossary } from "./defaultGlossary.js";
import { fileExists } from "../utils/fs.js";

const GlossarySchema = z.object({
  preserve: z.array(z.string()).optional().default([]),
  translate: z.record(z.string()).optional().default({}),
  explain: z.record(z.string()).optional().default({}),
});

export async function loadGlossary(glossaryPath?: string): Promise<Glossary> {
  if (!glossaryPath) {
    return defaultGlossary;
  }

  const exists = await fileExists(glossaryPath);
  if (!exists) {
    return defaultGlossary;
  }

  try {
    const content = await readFile(glossaryPath, "utf-8");
    const raw = parse(content);
    const parsed = GlossarySchema.parse(raw);

    // Merge with defaults: user glossary overrides defaults
    return {
      preserve: [...new Set([...defaultGlossary.preserve, ...parsed.preserve])],
      translate: { ...defaultGlossary.translate, ...parsed.translate },
      explain: { ...defaultGlossary.explain, ...parsed.explain },
    };
  } catch {
    return defaultGlossary;
  }
}
