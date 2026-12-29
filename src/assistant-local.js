// Loaded only when the backend is asleep or unreachable.
import { createAssistant } from "../assistant/core.mjs";
import { buildKnowledge } from "../assistant/knowledge.mjs";
export const engine = createAssistant(buildKnowledge());
