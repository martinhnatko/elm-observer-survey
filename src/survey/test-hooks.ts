/**
 * Values the end-to-end tests (tests/*.spec.ts) set on window before the
 * page loads. In normal use they are undefined.
 */

declare global {
  interface Window {
    /** A fake Google Form URL; the tests capture the response sent to it. */
    __SURVEY_TEST_FORM__?: string;
    /** A shorter task time limit, to test the timeout. */
    __SURVEY_TEST_TIME_LIMIT__?: number;
  }
}

export const testFormUrl = (): string | undefined => window.__SURVEY_TEST_FORM__;
export const testTimeLimit = (): number | undefined => window.__SURVEY_TEST_TIME_LIMIT__;
