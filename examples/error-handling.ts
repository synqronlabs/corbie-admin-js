/**
 * Shows how control-plane failures surface as typed exceptions.
 *
 * Set CORBIE_TOKEN and CORBIE_WORKSPACE below, then run:
 *   node examples/error-handling.ts
 */
import {
  AdminClient,
  ApiException,
  NotFoundException,
  RateLimitException,
  ValidationException,
} from "@corbie-js/admin";

const CORBIE_TOKEN = "your-access-token";
const CORBIE_WORKSPACE = "my-workspace";

const client = new AdminClient({ token: CORBIE_TOKEN });
const ws = client.workspace(CORBIE_WORKSPACE);

try {
  await ws.domains().get("missing-id");
} catch (error) {
  if (error instanceof NotFoundException) {
    console.log(`not found: ${error.detail} (trace ${error.traceId})`);
  } else if (error instanceof ValidationException) {
    for (const issue of error.errors) {
      console.log(`${issue.pointer}: ${issue.detail}`);
    }
  } else if (error instanceof RateLimitException) {
    console.log(`rate limited, retry after ${error.retryAfterMs}ms`);
  } else if (error instanceof ApiException) {
    console.log(`HTTP ${error.status} ${error.code}: ${error.detail}`);
  } else {
    throw error;
  }
}
