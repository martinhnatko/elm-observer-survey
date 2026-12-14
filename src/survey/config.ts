/**
 * Settings to change before collecting data. See docs/SETUP.sk.md.
 */
export const config = {
  /** Stored with every record; raise it when tasks or questions change. */
  surveyVersion: "3.0.0",

  /**
   * Google Form that receives the data. Fill in the formResponse URL and the
   * entry IDs of the four short-answer / paragraph questions. While `action`
   * is empty, nothing is sent (development mode).
   */
  form: {
    action: "https://docs.google.com/forms/d/e/1FAIpQLSdaxSkF4vo8nZIt8ayXxpOwyLGQEj2a7LGkYgZZC8D0U5LfHQ/formResponse",
    entries: {
      session: "entry.1944683725",
      step: "entry.1191384850",
      payload: "entry.238097965",
      version: "entry.1592276824",
    },
  },

  /** Time limit of one task. */
  taskTimeLimitMs: 5 * 60 * 1000,

  /** Show the correct lines and explanations on the results page. Keep false while collecting data. */
  revealSolutions: false,

  /** Optional link shown on the results page (e.g. a discussion thread or another form). */
  feedbackUrl: "",

  /** Below this window width the welcome page warns that a desktop is needed. */
  minWindowWidth: 1200,
};
