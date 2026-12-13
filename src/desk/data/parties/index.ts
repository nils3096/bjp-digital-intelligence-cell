import { ACTIVE_PARTY_VOICE_PACK_ID } from "../../config/activeParty";
import { BJP_NATIONAL_VOICE_PACK } from "./bjpNational";
import type { PartyLeader, PartyVoicePack } from "./types";

const VOICE_PACKS: Record<string, PartyVoicePack> = {
  [BJP_NATIONAL_VOICE_PACK.id]: BJP_NATIONAL_VOICE_PACK,
};

export function partyVoicePack(id: string): PartyVoicePack | undefined {
  return VOICE_PACKS[id];
}

export function activePartyVoicePack(): PartyVoicePack {
  const pack = VOICE_PACKS[ACTIVE_PARTY_VOICE_PACK_ID];
  if (!pack) {
    throw new Error(`Unknown party voice pack: ${ACTIVE_PARTY_VOICE_PACK_ID}`);
  }
  return pack;
}

export function activePartyLeaders(): readonly PartyLeader[] {
  return activePartyVoicePack().leaders;
}

export { BJP_NATIONAL_VOICE_PACK };
export type { PartyLeader, PartyVoice, PartyVoicePack } from "./types";