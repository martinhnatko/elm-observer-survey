/** The survey page (index.html). The flow is in survey/survey.ts. */

import "./styles/survey/index.css";
import { startSurvey } from "./survey/survey";

startSurvey(document.getElementById("app")!);
