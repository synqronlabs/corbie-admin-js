/**
 * Creates, reads, updates, and deletes sending domains for a workspace.
 *
 * Set CORBIE_TOKEN and CORBIE_WORKSPACE below, then run:
 *   node examples/manage-domains.ts
 */
import { AdminClient } from "@corbie-js/admin";

const CORBIE_TOKEN = "your-access-token";
const CORBIE_WORKSPACE = "my-workspace";

const client = new AdminClient({ token: CORBIE_TOKEN });
const ws = client.workspace(CORBIE_WORKSPACE);

const domain = await ws.domains().create("example.com");
const replaced = await domain.replace("dmarc@example.com");

for await (const grant of await replaced.listenerGrants()) {
  console.log(`listener=${grant.listenerId} scope=${grant.subdomainScope}`);
}

for await (const each of await ws.domains().list()) {
  console.log(`${each.domainName} status=${each.status} dkimVerified=${each.dkimVerified}`);
}

await replaced.delete();
