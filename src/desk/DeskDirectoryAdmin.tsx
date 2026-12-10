import { useState } from "react";
import { Box } from "./components";
import { DeskMembersDialog } from "./DeskMembersDialog";
import { DeskPoliticalProfileForm, type PoliticalProfileDraft } from "./DeskPoliticalProfileForm";
import { useDesk } from "./deskStore";

export function DeskDirectoryAdmin() {
  const { directory, addPersonRecord, bundle, currentDesk } = useDesk();
  const d = bundle.view.directory;
  const defaultDeskId = currentDesk?.id ?? directory.desks[0]?.id ?? "";
  const [membersOpen, setMembersOpen] = useState(false);

  const onSaveProfile = (draft: PoliticalProfileDraft) => {
    const result = addPersonRecord(draft);
    if (!result.ok) return result;
    return { ok: true as const };
  };

  return (
    <div className="desk-directory">
      <Box>
        <div className="desk-directory-toolbar">
          <h2>{d.addPerson}</h2>
          <button type="button" className="primary" onClick={() => setMembersOpen(true)}>
            {d.members.button}
          </button>
        </div>
        <DeskPoliticalProfileForm bundle={bundle} directory={directory} defaultDeskId={defaultDeskId} onSave={onSaveProfile} />
      </Box>
      <DeskMembersDialog open={membersOpen} onClose={() => setMembersOpen(false)} />
    </div>
  );
}