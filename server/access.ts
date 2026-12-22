import { createRemoteJWKSet, jwtVerify } from "jose";

export type AccessEnv = { ACCESS_TEAM_DOMAIN?: string; ACCESS_AUD?: string };

let keys: { domain: string; set: ReturnType<typeof createRemoteJWKSet> } | undefined;

/** True once Cloudflare Access protects the admin, which means that someone can read the enquiries. */
export const accessReady = (env: AccessEnv) => Boolean(env.ACCESS_TEAM_DOMAIN && env.ACCESS_AUD);

/** The email address that Cloudflare Access has confirmed, or null. The signed token is checked here too, so the admin stays closed if Access is ever switched off. */
export async function signedInEmail(request: Request, env: AccessEnv) {
  const token = request.headers.get("cf-access-jwt-assertion");
  if (!token || !env.ACCESS_TEAM_DOMAIN || !env.ACCESS_AUD) return null;
  const domain = env.ACCESS_TEAM_DOMAIN;
  if (keys?.domain !== domain) keys = { domain, set: createRemoteJWKSet(new URL("/cdn-cgi/access/certs", domain)) };
  try {
    const { payload } = await jwtVerify(token, keys.set, { issuer: domain, audience: env.ACCESS_AUD, algorithms: ["RS256"] });
    return typeof payload.email === "string" && payload.email ? payload.email.toLowerCase() : null;
  } catch (error) {
    console.error("Access token refused:", error instanceof Error ? error.message : "unknown error");
    return null;
  }
}
