import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const admin = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  const { data, error } = await admin.auth.admin.updateUserById(
    "4a5e77e1-2ff7-4285-b294-0658730eeade",
    { password: "admin123" },
  );

  return new Response(
    JSON.stringify({ ok: !error, error: error?.message, id: data?.user?.id }),
    { headers: { ...corsHeaders, "Content-Type": "application/json" } },
  );
});
