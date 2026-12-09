/**
 * Reads workspace identity and hold state.
 *
 * Set CORBIE_TOKEN and CORBIE_WORKSPACE below, then run:
 *   node examples/workspace-overview.ts
 */
import { AdminClient } from "@corbie-js/admin";

const CORBIE_TOKEN = "your-access-token";
const CORBIE_WORKSPACE = "my-workspace";

const client = new AdminClient({ token: CORBIE_TOKEN });
const ws = client.workspace(CORBIE_WORKSPACE);

const tenant = await ws.tenant();
console.log(
  `slug=${tenant.slug} status=${tenant.status} held.access=${tenant.held.access} held.outbound=${tenant.held.outbound}`,
);
