export type ContentMode = "preview" | "public";
export type DeploymentEnvironment = "preview" | "production" | "development";

/**
 * Identifies the runtime deployment environment without relying on NODE_ENV
 * alone (for example, Vercel preview deployments run with NODE_ENV=production
 * while setting VERCEL_ENV=preview).
 */
export function resolveDeploymentEnvironment(): DeploymentEnvironment {
  const vercelEnv = process.env.VERCEL_ENV?.trim().toLowerCase();
  if (vercelEnv === "preview") return "preview";
  if (vercelEnv === "development") return "development";
  if (vercelEnv === "production") return "production";

  return process.env.NODE_ENV === "production" ? "production" : "development";
}

/**
 * Resolves the active content visibility mode strictly on the server.
 *
 * Precedence:
 * 1. Explicit override argument (for isolated fixture tests).
 * 2. Server-only `TTD_CONTENT_MODE` (`"preview"` or `"public"`).
 * 3. `VERCEL_ENV` (`preview`/`development` → `"preview"`, `production` → `"public"`).
 * 4. `NODE_ENV` fallback (`production` → `"public"`, otherwise `"preview"`).
 *
 * Never reads URL query parameters or client-writable state.
 */
export function resolveContentMode(explicit?: ContentMode): ContentMode {
  if (explicit === "preview" || explicit === "public") {
    return explicit;
  }

  const envMode = process.env.TTD_CONTENT_MODE?.trim().toLowerCase();
  if (envMode === "preview") return "preview";
  if (envMode === "public") return "public";

  return resolveDeploymentEnvironment() === "production"
    ? "public"
    : "preview";
}

export function isPreviewMode(mode?: ContentMode): boolean {
  return resolveContentMode(mode) === "preview";
}

export function isPublicMode(mode?: ContentMode): boolean {
  return resolveContentMode(mode) === "public";
}
