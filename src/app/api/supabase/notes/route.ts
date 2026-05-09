import { type NextRequest } from "next/server";
import { z } from "zod";
import { getSupabaseClient } from "@/lib/supabase";

const unavailable = () =>
  Response.json(
    { error: "Service Unavailable", details: "SUPABASE_URL and SUPABASE_ANON_KEY are not configured" },
    { status: 503 }
  );

const createSchema = z.object({
  title: z.string().min(1, "title is required").max(200),
  content: z.string().max(10000).optional(),
});

export async function GET(request: NextRequest) {
  const supabase = getSupabaseClient();
  if (!supabase) return unavailable();

  const { searchParams } = request.nextUrl;
  const limit = Math.min(parseInt(searchParams.get("limit") ?? "20"), 100);
  const offset = parseInt(searchParams.get("offset") ?? "0");

  const { data, error, count } = await supabase
    .from("notes")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) {
    return Response.json({ error: "Database Error", details: error.message }, { status: 500 });
  }

  return Response.json({ total: count, limit, offset, notes: data });
}

export async function POST(request: NextRequest) {
  const supabase = getSupabaseClient();
  if (!supabase) return unavailable();

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Bad Request", details: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: "Bad Request", details: parsed.error.issues[0].message },
      { status: 400 }
    );
  }

  const { data, error } = await supabase
    .from("notes")
    .insert({ title: parsed.data.title, content: parsed.data.content ?? null })
    .select()
    .single();

  if (error) {
    return Response.json({ error: "Database Error", details: error.message }, { status: 500 });
  }

  return Response.json(data, { status: 201 });
}
