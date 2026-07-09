/**
 * WO-04: Translation service with pluggable providers.
 *
 * Design goals:
 *   - The application NEVER breaks because translation is unavailable.
 *   - Adding a real provider (DeepL, AWS Translate, etc.) later requires
 *     only implementing `TranslationProvider` and swapping the export in
 *     `getTranslationProvider()` — no business-logic changes.
 *   - Callers use `TranslationService.translateToGerman(text)` and treat a
 *     `null` result as "no translation available; store null".
 *
 * Current provider: `NoOpTranslationProvider` — always returns null.
 * DeepL is intentionally NOT wired up in this work order.
 */
export interface TranslationProvider {
  /** Provider identifier for logs. */
  readonly name: string;
  /**
   * Translate `text` from English to German. Implementations MUST NOT throw
   * for expected failures (network errors, missing credentials, quota, empty
   * input) — return `null` instead so callers can safely fall back.
   */
  translateEnToDe(text: string): Promise<string | null>;
}

/**
 * Default provider. Translation is disabled — German fields stay NULL.
 * When DeepL (or another provider) is enabled, replace this in
 * `getTranslationProvider()`; no other file needs to change.
 */
export class NoOpTranslationProvider implements TranslationProvider {
  readonly name = 'noop';
  async translateEnToDe(_text: string): Promise<string | null> {
    return null;
  }
}

let cachedProvider: TranslationProvider | null = null;

/**
 * Provider factory. Currently hard-codes NoOp. A future WO enabling DeepL
 * will branch here on `process.env.DEEPL_API_KEY` (or similar) and return a
 * `DeepLTranslationProvider` instance. Business logic stays the same.
 */
export function getTranslationProvider(): TranslationProvider {
  if (!cachedProvider) {
    cachedProvider = new NoOpTranslationProvider();
  }
  return cachedProvider;
}

/** Test-only hook: allow overriding the provider from unit tests. */
export function __setTranslationProviderForTests(provider: TranslationProvider | null) {
  cachedProvider = provider;
}

export class TranslationService {
  /**
   * Translate English → German. Returns `null` whenever a translation cannot
   * be produced for ANY reason (no provider, empty input, provider failure).
   * NEVER throws — callers can await it unconditionally inside create/update
   * flows without try/catch guards.
   */
  static async translateToGerman(text: string | null | undefined): Promise<string | null> {
    if (!text || !text.trim()) return null;
    const provider = getTranslationProvider();
    try {
      const result = await provider.translateEnToDe(text);
      return result && result.trim() ? result : null;
    } catch (err) {
      // Log internally; NEVER propagate — the user must not see a translation
      // error break their event/profile mutation.
      console.warn(
        `[TranslationService] provider "${provider.name}" failed; storing null. ${(err as Error).message}`
      );
      return null;
    }
  }
}
