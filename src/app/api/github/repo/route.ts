import { type NextRequest } from "next/server";
import { z } from "zod";
import { fetchGitHubRepo } from "@/lib/github";

const querySchema = z.object({
  owner: z.string().min(1, "owner is required").max(39),
  repo: z.string().min(1, "repo is required").max(100),
});

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const parsed = querySchema.safeParse({
    owner: searchParams.get("owner"),
    repo: searchParams.get("repo"),
  });

  if (!parsed.success) {
    return Response.json(
      { error: "Bad Request", details: parsed.error.issues[0].message },
      { status: 400 }
    );
  }

  const { owner, repo } = parsed.data;
  const data = await fetchGitHubRepo(owner, repo);

  if ("error" in data) {
    const status = data.error === "Not Found" ? 404 : data.error === "Rate Limited" ? 429 : 500;
    return Response.json(data, { status });
  }

  return Response.json({
    name: data.name,
    full_name: data.full_name,
    description: data.description,
    html_url: data.html_url,
    stargazers_count: data.stargazers_count,
    forks_count: data.forks_count,
    watchers_count: data.watchers_count,
    language: data.language,
    topics: data.topics,
    open_issues_count: data.open_issues_count,
    updated_at: data.updated_at,
    created_at: data.created_at,
    private: data.private,
    fork: data.fork,
    license: data.license
      ? { spdx_id: data.license.spdx_id, name: data.license.name }
      : null,
  });
}
