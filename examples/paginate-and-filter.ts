/**
 * Demonstrates lazy cursor pagination and typed filters.
 *
 * Set CORBIE_TOKEN and CORBIE_WORKSPACE below, then run:
 *   node examples/paginate-and-filter.ts
 */
import { AdminClient, domainStatus } from "@corbie-js/admin";

const CORBIE_TOKEN = "your-access-token";
const CORBIE_WORKSPACE = "my-workspace";

const client = new AdminClient({ token: CORBIE_TOKEN });
const ws = client.workspace(CORBIE_WORKSPACE);

const paged = await ws.domains().list({ status: domainStatus.verified, pageSize: 100 });

// Iteration follows cursor pages lazily; only consumed pages are fetched.
for await (const domain of paged) {
  console.log(domain.domainName);
}

console.log(`first page size=${paged.firstPage.items.length}`);

// Or pull a specific page and walk forwards.
if (paged.firstPage.hasNext) {
  const second = await paged.firstPage.nextPage();
  console.log(`second page size=${second.items.length}`);
}
