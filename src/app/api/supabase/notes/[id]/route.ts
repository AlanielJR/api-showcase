import { type NextRequest } from "next/server";
import { z } from "zod";
import { getSupabaseClient } from "@/lib/supabase";

const unavailable = () =>
  Response.json(
    { error: "Service Unavailable", details: "SUPABASE_URL and SUPABASE_ANON_KEY are not configured" },
    { status: 503 }
  );

const updateSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  content: z.string().max(10000).optional(),
}).refine((d) => d.title !== undefined || d.content !== undefined, {
  message: "At least one field (title or content) is required",
});

export async function GET(
  _request: NextRequest,
  ctx: RouteContext<"/api/supabase/notes/[id]">
) {
  const supabase = getSupabaseClient();
  if (!supabase) return unavailable();

  const { id } = await ctx.params;

  const { data, error } = await supabase.from("notes").select("*").eq("id", id).single();

  if (error?.code === "PGRST116") {
    return Response.json({ error: "Not Found", details: `Note '${id}' not found` }, { status: 404 });
  }
  if (error) {
    return Response.json({ error: "Database Error", details: error.message }, { status: 500 });
  }

  return Response.json(data);
}

export async function PATCH(
  request: NextRequest,
  ctx: RouteContext<"/api/supabase/notes/[id]">
) {
  const supabase = getSupabaseClient();
  if (!supabase) return unavailable();

  const { id } = await ctx.params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Bad Request", details: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: "Bad Request", details: parsed.error.issues[0].message },
      { status: 400 }
    );
  }

  const { data, error } = await supabase
    .from("notes")
    .update({ ...parsed.data, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select()
    .single();

  if (error?.code === "PGRST116") {
    return Response.json({ error: "Not Found", details: `Note '${id}' not found` }, { status: 404 });
  }
  if (error) {
    return Response.json({ error: "Database Error", details: error.message }, { status: 500 });
  }

  return Response.json(data);
}

export async function DELETE(
  _request: NextRequest,
  ctx: RouteContext<"/api/supabase/notes/[id]">
) {
  const supabase = getSupabaseClient();
  if (!supabase) return unavailable();

  const { id } = await ctx.params;

  const { error } = await supabase.from("notes").delete().eq("id", id);

  if (error) {
    return Response.json({ error: "Database Error", details: error.message }, { status: 500 });
  }

  return new Response(null, { status: 204 });
}
