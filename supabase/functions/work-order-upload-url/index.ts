import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3";
import { rateLimit, clientIp } from "../_shared/rate-limit.ts";

const BUCKET = "work-order-photos";
const Body = z.object({
  extension: z.string().transform((s) => s.toLowerCase()).pipe(
    z.enum(["jpg", "jpeg", "png", "gif", "webp", "heic", "heif", "mp4", "mov", "webm", "m4v"]),
  ),
});

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

// Issues a one-time signed upload URL for a server-chosen random file name,
// so the public form no longer writes to the bucket directly.
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  if (!rateLimit(`wo-upload:${clientIp(req)}`, 30, 60_000)) {
    return json({ error: "Rate limit exceeded" }, 429);
  }
  const parsed = Body.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return json({ error: parsed.error.flatten().fieldErrors }, 400);

  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const path = `${crypto.randomUUID()}.${parsed.data.extension}`;
  const { data, error } = await admin.storage.from(BUCKET).createSignedUploadUrl(path);
  if (error || !data) {
    console.error("Signed upload URL error:", error);
    return json({ error: "Could not prepare upload" }, 500);
  }
  return json({ path: data.path, token: data.token });
});
