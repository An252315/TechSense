import type { TranslateOptions, TranslateResult, Glossary, Domain, Translator } from "../types.js";

export type { Translator };

export abstract class BaseTranslator implements Translator {
  abstract translate(
    text: string,
    options: TranslateOptions,
    glossary: Glossary,
    domain: Domain
  ): Promise<TranslateResult>;
}
