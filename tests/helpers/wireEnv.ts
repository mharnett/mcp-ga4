import { mkdtempSync } from "fs";
import { tmpdir } from "os";
import { join } from "path";

import { FAKE_ENV } from "./fakeGoogleAnalytics.js";

/** FAKE_ENV plus a throwaway HOME, so a spawned server reads no real token store or config. */
export function wireEnv(): Record<string, string> {
  const home = mkdtempSync(join(tmpdir(), "mcp-ga4-wire-"));
  return { ...FAKE_ENV, HOME: home, USERPROFILE: home };
}
