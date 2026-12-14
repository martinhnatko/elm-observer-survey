/**
 * The source code of a scenario app, made by scripts/build-apps.mjs as
 * public/apps/<id>.source.json.
 */

export interface ScenarioSource {
  /** The Elm module to start, e.g. "LoggedCart". */
  module: string;
  /** The file name, e.g. "Cart.elm". */
  file: string;
  /** The code shown to the participant. */
  source: string;
  /** The correct answers (1-based line numbers). */
  bugLines: number[];
}

// Each file is loaded only once.
const cache = new Map<string, Promise<ScenarioSource>>();

export function loadSource(appId: string): Promise<ScenarioSource> {
  let promise = cache.get(appId);
  if (!promise) {
    promise = fetch(`apps/${appId}.source.json`).then((response) => {
      if (!response.ok) throw new Error(`Could not load the source of ${appId}.`);
      return response.json() as Promise<ScenarioSource>;
    });
    cache.set(appId, promise);
  }
  return promise;
}
