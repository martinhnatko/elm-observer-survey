/**
 * Settings to change before collecting data. See docs/SETUP.sk.md.
 */
export const config = {
  /** Raise it when tasks or questions change. */
  surveyVersion: "4.0.0",

  /**
   * The Google Form that receives one response per participant. `action` is
   * the form's formResponse URL; `entries` are the field IDs of the form
   * questions, which are named like the columns in row.ts. Fill them with
   * `node scripts/form-entries.mjs <form link>`. While they are empty,
   * nothing is sent (development mode). See docs/SETUP.sk.md.
   */
  form: {
    action: "https://docs.google.com/forms/d/e/1FAIpQLSdWExZ8ylhEJpK_hMjQCjt_IoDiajobwyz7rzXvuTzgxuxcvQ/formResponse",
    entries: {
      group: "entry.1678110859",
      lang: "entry.169366205",
      source: "entry.696529876",
      role: "entry.168287442",
      programmingYears: "entry.1095700500",
      elmExperience: "entry.601475011",
      mvuExperience: "entry.614895174",
      debugHabits: "entry.1206818420",
      usedElmObserver: "entry.1483526634",
      task1_tool: "entry.1454426832",
      task1_result: "entry.754108911",
      task1_seconds: "entry.765805578",
      task1_difficulty: "entry.1455765663",
      task2_tool: "entry.1720947933",
      task2_result: "entry.370423825",
      task2_seconds: "entry.1743883034",
      task2_difficulty: "entry.23808253",
      preferTool: "entry.464032978",
      usefulFeatures: "entry.1780323362",
      // New questions: fill in with scripts/form-entries.mjs
      wouldUse: "entry.434212956",
      liked: "entry.400937951",
      improve: "entry.818055405",
    } as Record<string, string>,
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
