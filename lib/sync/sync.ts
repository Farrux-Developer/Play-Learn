// One round of synchronisation between this browser and an account.

import { type ProgressData, mergeProgress } from "@/lib/progress/data";
import { type ProgressRows, missingRows } from "@/lib/sync/rows";

// The account's side.
export type ProgressRemote = {
  load: () => Promise<ProgressData>;
  // Adds facts. Ones that already exist are left as they are.
  save: (rows: ProgressRows) => Promise<void>;
};

// This browser's side: the progress store.
export type LocalProgress = {
  read: () => ProgressData & { ownerId: string | null };
  adopt: (userId: string, remote: ProgressData) => void;
};

export async function syncProgress(
  remote: ProgressRemote,
  local: LocalProgress,
  userId: string,
  // Turns false once this account is no longer the one signed in.
  isCurrent: () => boolean = () => true,
): Promise<void> {
  const known = await remote.load();
  if (!isCurrent()) return;

  const here = local.read();
  // Progress that belongs to another account is never uploaded into this one.
  if (here.ownerId === null || here.ownerId === userId) {
    const upload = missingRows(known, mergeProgress(known, here));
    if (upload.completions.length > 0 || upload.days.length > 0) await remote.save(upload);
    if (!isCurrent()) return;
  }

  // The store joins this with whatever the learner did in the meantime.
  local.adopt(userId, known);
}
