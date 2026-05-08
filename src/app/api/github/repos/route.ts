import { type NextRequest } from "next/server";
import { z } from "zod";
import { fetchGitHubRepos } from "@/lib/github";

const querySchema = z.object({
  username: z.string().min(1, "username is required").max(39),
  sort: z.enum(["stars", "updated", "name", "forks"]).optional().default("updated"),
  limit: z.coerce.number().int().min(1).max(30).optional().default(10),
});

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const parsed = querySchema.safeParse({
    username: searchParams.get("username"),
    sort: searchParams.get("sort") ?? undefined,
    limit: searchParams.get("limit") ?? undefined,
  });

  if (!parsed.success) {
    return Response.json(
      { error: "Bad Request", details: parsed.error.issues[0].message },
      { status: 400 }
    );
  }

  const { username, sort, limit } = parsed.data;
  const data = await fetchGitHubRepos(username, sort, limit);

  if ("error" in data) {
    const status = data.error === "Not Found" ? 404 : data.error === "Rate Limited" ? 429 : 500;
    return Response.json(data, { status });
  }

  return Response.json({
    total: data.total,
    repos: (data.repos as Record<string, unknown>[]).map((r) => ({
      name: r.name,
      full_name: r.full_name,
      description: r.description,
      html_url: r.html_url,
      stargazers_count: r.stargazers_count,
      forks_count: r.forks_count,
      watchers_count: r.watchers_count,
      language: r.language,
      topics: r.topics,
      open_issues_count: r.open_issues_count,
      updated_at: r.updated_at,
      created_at: r.created_at,
      private: r.private,
      fork: r.fork,
      license: r.license
        ? { spdx_id: (r.license as Record<string, unknown>).spdx_id, name: (r.license as Record<string, unknown>).name }
        : null,
    })),
  });
}
