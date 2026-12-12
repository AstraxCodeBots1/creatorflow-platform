import { getCurrentUser, type SessionUser } from "@/lib/auth";
import { UUID_RE, isObj, type Obj } from "@/lib/validation";

export function jsonError(message: string, status = 400): Response {
  return Response.json({ error: message }, { status });
}

export async function readJson(req: Request): Promise<Obj | null> {
  try {
    const body: unknown = await req.json();
    return isObj(body) ? body : null;
  } catch {
    return null;
  }
}

/** Protection CSRF complémentaire : un Origin présent doit correspondre à l'hôte de la requête. */
function sameOrigin(req: Request): boolean {
  if (req.method === "GET" || req.method === "HEAD") return true;
  const origin = req.headers.get("origin");
  if (!origin) return true;
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export function guardOrigin(req: Request): Response | null {
  return sameOrigin(req) ? null : jsonError("Requête refusée.", 403);
}

export function clientIp(req: Request): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}

// Limiteur en mémoire (par instance serveur). Suffisant pour freiner les abus simples ;
// à remplacer par Upstash/Redis pour une limite globale en production à grande échelle.
const buckets = new Map<string, { count: number; reset: number }>();

export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  if (buckets.size > 5000) {
    for (const [k, v] of buckets) if (v.reset < now) buckets.delete(k);
  }
  const b = buckets.get(key);
  if (!b || b.reset < now) {
    buckets.set(key, { count: 1, reset: now + windowMs });
    return true;
  }
  b.count += 1;
  return b.count <= limit;
}

function wrapErrors(fn: () => Promise<Response>): Promise<Response> {
  return fn().catch((e) => {
    console.error(e);
    return jsonError("Erreur serveur.", 500);
  });
}

/** Route authentifiée sans paramètre. */
export function authed(handler: (req: Request, user: SessionUser) => Promise<Response>) {
  return async (req: Request): Promise<Response> => {
    const blocked = guardOrigin(req);
    if (blocked) return blocked;
    return wrapErrors(async () => {
      const user = await getCurrentUser();
      if (!user) return jsonError("Session expirée, reconnecte-toi.", 401);
      return handler(req, user);
    });
  };
}

/** Route authentifiée avec un paramètre dynamique [id]. */
export function authedWithId(handler: (req: Request, user: SessionUser, id: string) => Promise<Response>) {
  return async (req: Request, ctx: { params: Promise<{ id: string }> }): Promise<Response> => {
    const blocked = guardOrigin(req);
    if (blocked) return blocked;
    return wrapErrors(async () => {
      const user = await getCurrentUser();
      if (!user) return jsonError("Session expirée, reconnecte-toi.", 401);
      const { id } = await ctx.params;
      if (!UUID_RE.test(id)) return jsonError("Introuvable.", 404);
      return handler(req, user, id);
    });
  };
}
