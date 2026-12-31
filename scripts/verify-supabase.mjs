import fs from "node:fs";
import path from "node:path";

/**
 * Lightweight local Supabase connection verification script.
 *
 * - Reads environment variables from process.env and .env.local (if present).
 * - Never prints, logs, or modifies credential values.
 * - Uses documented, non-destructive endpoints only.
 * - Distinguishes:
 *     1. Environment validation
 *     2. Auth settings connectivity & publishable key acceptance (/auth/v1/settings)
 *     3. PostgREST endpoint reachability (/rest/v1/) without claiming CRUD verification
 */

function loadDotEnvLocal() {
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;

  const content = fs.readFileSync(envPath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;

    const eqIndex = line.indexOf("=");
    if (eqIndex <= 0) continue;

    const key = line.slice(0, eqIndex).trim();
    let value = line.slice(eqIndex + 1).trim();

    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    if (!(key in process.env)) {
      process.env[key] = value;
    }
  }
}

function validateUrl(name, rawValue, requireHttps = false) {
  if (!rawValue) {
    return { ok: false, message: `${name}: MISSING` };
  }

  try {
    const parsed = new URL(rawValue);
    if (requireHttps && parsed.protocol !== "https:") {
      return { ok: false, message: `${name}: INVALID (expected https:// URL)` };
    }
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return {
        ok: false,
        message: `${name}: INVALID (expected http(s):// URL)`,
      };
    }
    return {
      ok: true,
      value: parsed.origin,
      message: `${name}: VALID (${parsed.host})`,
    };
  } catch {
    return { ok: false, message: `${name}: INVALID URL` };
  }
}

async function fetchWithTimeout(url, headers = {}, timeoutMs = 15000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await fetch(url, {
      method: "GET",
      headers,
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timer);
  }
}

async function main() {
  loadDotEnvLocal();

  console.log("=== Supabase Local Connection Verification ===\n");

  const siteUrlCheck = validateUrl(
    "NEXT_PUBLIC_SITE_URL",
    process.env.NEXT_PUBLIC_SITE_URL,
    false,
  );
  const supabaseUrlCheck = validateUrl(
    "NEXT_PUBLIC_SUPABASE_URL",
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    true,
  );
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  const keyPresent = Boolean(
    publishableKey && publishableKey.trim().length > 0,
  );
  const keyFormatOk =
    keyPresent &&
    (publishableKey.startsWith("sb_publishable_") ||
      publishableKey.startsWith("eyJ"));

  console.log("1. Environment Validation");
  console.log(`   - ${siteUrlCheck.message}`);
  console.log(`   - ${supabaseUrlCheck.message}`);
  console.log(
    `   - NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: ${
      !keyPresent
        ? "MISSING"
        : keyFormatOk
          ? `SET (format valid, ${publishableKey.length} chars)`
          : `SET (unrecognized format, ${publishableKey.length} chars)`
    }`,
  );

  if (!supabaseUrlCheck.ok || !keyPresent) {
    console.error(
      "\nFAIL: Required Supabase environment variables are missing or invalid.",
    );
    process.exitCode = 1;
    return;
  }

  const baseUrl = supabaseUrlCheck.value;
  const authHeaders = {
    apikey: publishableKey,
    Accept: "application/json",
  };

  console.log("\n2. Connectivity & Credential Validation (/auth/v1/settings)");
  let authOk = false;
  try {
    const res = await fetchWithTimeout(
      `${baseUrl}/auth/v1/settings`,
      authHeaders,
    );

    if (res.ok) {
      authOk = true;
      console.log(
        `   - PASS: HTTP ${res.status} (project reachable, publishable key accepted)`,
      );
    } else if (res.status === 401 || res.status === 403) {
      console.log(`   - FAIL: HTTP ${res.status} (publishable key rejected)`);
    } else {
      console.log(
        `   - FAIL: HTTP ${res.status} (unexpected Auth endpoint response)`,
      );
    }
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "unknown network error";
    console.log(`   - FAIL: Unreachable (${message})`);
  }

  console.log("\n3. Database API Reachability (/rest/v1/)");
  let restStatus = "SKIPPED";
  try {
    const res = await fetchWithTimeout(`${baseUrl}/rest/v1/`, authHeaders);
    const contentType = res.headers.get("content-type") || "";
    const body = contentType.includes("application/json")
      ? await res.json()
      : null;
    const message = typeof body?.message === "string" ? body.message : "";

    if (res.ok) {
      restStatus = "REACHABLE";
      console.log(
        `   - PASS: HTTP ${res.status} (PostgREST OpenAPI root reachable)`,
      );
    } else if (
      res.status === 401 &&
      message.toLowerCase().includes("secret api key required")
    ) {
      restStatus = "REACHABLE (schema root gated)";
      console.log(
        `   - PASS: HTTP ${res.status} (PostgREST reachable; OpenAPI schema root requires a secret key as expected for publishable keys)`,
      );
    } else if (res.status === 401 || res.status === 403) {
      restStatus = "FAIL";
      console.log(
        `   - FAIL: HTTP ${res.status} (publishable key rejected by PostgREST${message ? `: ${message}` : ""})`,
      );
    } else {
      restStatus = "WARN";
      console.log(
        `   - WARN: HTTP ${res.status} (endpoint reachable, non-200 response)`,
      );
    }
  } catch (err) {
    restStatus = "FAIL";
    const message =
      err instanceof Error ? err.message : "unknown network error";
    console.log(`   - FAIL: Unreachable (${message})`);
  }

  console.log(
    "   - NOTE: Database table/CRUD access was NOT tested (no schema tables exist yet).",
  );

  console.log("\nSummary:");
  console.log(
    `   - Env Vars:       ${siteUrlCheck.ok && supabaseUrlCheck.ok && keyPresent ? "OK" : "CHECK"}`,
  );
  console.log(`   - Auth/Key Check: ${authOk ? "OK" : "FAIL"}`);
  console.log(`   - PostgREST API:  ${restStatus}`);
  console.log(
    "   - DB CRUD:        NOT TESTED (schema/tables not created yet)",
  );

  if (!authOk || restStatus === "FAIL") {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error(
    "Unexpected verification error:",
    err instanceof Error ? err.message : err,
  );
  process.exitCode = 1;
});
