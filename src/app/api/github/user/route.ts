import { type NextRequest } from "next/server";
import { z } from "zod";
import { fetchGitHubUser } from "@/lib/github";

const querySchema = z.object({
  username: z.string().min(1, "username is required").max(39),
});

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const parsed = querySchema.safeParse({ username: searchParams.get("username") });

  if (!parsed.success) {
    return Response.json(
      { error: "Bad Request", details: parsed.error.issues[0].message },
      { status: 400 }
    );
  }

  const data = await fetchGitHubUser(parsed.data.username);

  if ("error" in data) {
    const status = data.error === "Not Found" ? 404 : data.error === "Rate Limited" ? 429 : 500;
    return Response.json(data, { status });
  }

  return Response.json({
    login: data.login,
    name: data.name,
    bio: data.bio,
    avatar_url: data.avatar_url,
    html_url: data.html_url,
    public_repos: data.public_repos,
    followers: data.followers,
    following: data.following,
    location: data.location,
    blog: data.blog,
    company: data.company,
    created_at: data.created_at,
  });
}
