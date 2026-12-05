// The local Supabase's mailbox (Mailpit), which catches every email that its Auth sends. Its HTTP
// address comes from `npx supabase status -o env` (MAILPIT_URL), set as E2E_MAILBOX_URL.

type Summary = { messages?: { ID: string }[] };
type Message = { Text?: string; HTML?: string };

async function getJson(url: string): Promise<unknown> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`The mailbox answered ${String(response.status)} for ${url}.`);

  return response.json();
}

// The magic link in the newest email to `email`. Waits for the email, looking every 500 ms, and
// deletes it once read, so that the next call for the same address waits for a new one.
export async function magicLink(email: string, timeoutMs = 15_000): Promise<string> {
  const mailbox = process.env.E2E_MAILBOX_URL;
  if (!mailbox) throw new Error("E2E_MAILBOX_URL is not set: see CLAUDE.md.");
  const deadline = Date.now() + timeoutMs;

  while (Date.now() < deadline) {
    const query = encodeURIComponent(`to:"${email}"`);
    const summary = (await getJson(`${mailbox}/api/v1/search?query=${query}`)) as Summary;
    // Newest first.
    const newest = summary.messages?.[0];
    if (newest) {
      const message = (await getJson(`${mailbox}/api/v1/message/${newest.ID}`)) as Message;
      const links = `${message.Text ?? ""}\n${message.HTML ?? ""}`.match(/https?:\/\/[^\s"'<>]+/g);
      const link = (links ?? [])
        .map((found) => found.replaceAll("&amp;", "&"))
        .find((found) => found.includes("/auth/v1/verify"));
      if (link) {
        const deleted = await fetch(`${mailbox}/api/v1/messages`, {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ IDs: [newest.ID] }),
        });
        if (!deleted.ok) throw new Error(`The mailbox kept the email to ${email}.`);
        return link;
      }
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }

  throw new Error(`No magic link reached ${email} within ${String(timeoutMs)} ms.`);
}
