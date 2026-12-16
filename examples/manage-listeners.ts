/**
 * Creates and manages listeners, and reaches the child clients that hang off a
 * listener.
 *
 * Set CORBIE_TOKEN and CORBIE_WORKSPACE below, then run:
 *   node examples/manage-listeners.ts
 */
import { AdminClient } from "@corbie-js/admin";

const CORBIE_TOKEN = "your-access-token";
const CORBIE_WORKSPACE = "my-workspace";

const client = new AdminClient({ token: CORBIE_TOKEN });
const ws = client.workspace(CORBIE_WORKSPACE);

const listener = await ws.listeners().create({
  displayName: "Outbound transactional",
  listenerType: "submission",
  streamType: "transactional",
});

for await (const each of await ws.listeners().list()) {
  console.log(`${each.id} ${each.displayName} ${each.listenerType}`);
}

await listener.rename("Outbound primary");
await listener.updateRspamdScanning(true);

// Child clients scoped to this listener:
const script = listener.routingScript();
const draft = await script.createRevision(
  "function handle(mail, corbie)\n  return corbie.deliver:shared()\nend\n",
);
if (draft.publishable) {
  await script.publish(draft.revision);
}

for await (const key of await listener.credentials().list()) {
  console.log(`key ${key.id} ${key.username}`);
}

await listener.delete();
