import {
  FIXTURE_THEMES,
  OPPOSITION_POSITION_ID,
  PAST_POSITION_ID,
  RECORDED_STAND_ID,
} from "./maharashtra";

export type TopicBlockId = "sentiment" | "stand" | "past" | "direction" | "opposition";

export const EMPTY_STATES: Record<TopicBlockId, string> = {
  sentiment: "Not enough coverage this window.",
  stand: "No recorded stand on file.",
  past: "No earlier stand on file.",
  direction: "No senior direction on file.",
  opposition: "No opposition position on file.",
};

export type BlockContent = { id: TopicBlockId; title: string; body: string; empty: boolean; fixtureId?: string };

export function topicBlocksForCase(
  caseIndex: number,
  titles: readonly [string, string, string, string, string],
): BlockContent[] {
  const theme = FIXTURE_THEMES[caseIndex];
  const ids: TopicBlockId[] = ["sentiment", "stand", "past", "direction", "opposition"];

  const bodies: Record<TopicBlockId, { body: string; empty: boolean; fixtureId?: string }> = {
    sentiment: { body: "Stance split for this window is on the Sentiment page.", empty: false },
    stand: {
      body: caseIndex === 0 ? "Party stand from the 18 May 2024 note." : "",
      empty: caseIndex !== 0,
      fixtureId: caseIndex === 0 ? RECORDED_STAND_ID : undefined,
    },
    past: {
      body: caseIndex <= 1 ? "Earlier stand from the 2023 chronology." : "",
      empty: caseIndex > 1,
      fixtureId: caseIndex <= 1 ? PAST_POSITION_ID : undefined,
    },
    direction: { body: "", empty: true },
    opposition: {
      body: caseIndex !== 1 ? "Opposition snapshot from Congress reporting." : "",
      empty: caseIndex === 1,
      fixtureId: caseIndex !== 1 ? OPPOSITION_POSITION_ID : undefined,
    },
  };

  return ids.map((id, i) => ({
    id,
    title: titles[i]!,
    body: bodies[id].empty ? EMPTY_STATES[id] : bodies[id].body || theme?.lens || "",
    empty: bodies[id].empty,
    fixtureId: bodies[id].fixtureId,
  }));
}