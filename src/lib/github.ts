const GITHUB_API = "https://api.github.com";

function githubHeaders(): HeadersInit {
  const headers: HeadersInit = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (process.env.GITHUB_TOKEN) {
    headers["Authorization"] = `Bearer ${process.env.GITHUB_TOKEN}`;
  }
  return headers;
}

export async function fetchGitHubUser(username: string) {
  const res = await fetch(`${GITHUB_API}/users/${username}`, {
    headers: githubHeaders(),
    next: { revalidate: 300 },
  });

  if (res.status === 404) {
    return { error: "Not Found", details: `User '${username}' does not exist` };
  }
  if (res.status === 403) {
    return { error: "Rate Limited", details: "GitHub API rate limit exceeded. Add a GITHUB_TOKEN to increase the limit." };
  }
  if (!res.ok) {
    return { error: "GitHub API Error", details: `Status ${res.status}` };
  }

  return res.json();
}

export async function fetchGitHubRepos(
  username: string,
  sort: string = "updated",
  limit: number = 10
) {
  const sortParam = sort === "stars" ? "stargazers" : sort === "name" ? "full_name" : sort;
  const url = `${GITHUB_API}/users/${username}/repos?sort=${sortParam}&per_page=${limit}&type=public`;

  const res = await fetch(url, {
    headers: githubHeaders(),
    next: { revalidate: 300 },
  });

  if (res.status === 404) {
    return { error: "Not Found", details: `User '${username}' does not exist` };
  }
  if (res.status === 403) {
    return { error: "Rate Limited", details: "GitHub API rate limit exceeded." };
  }
  if (!res.ok) {
    return { error: "GitHub API Error", details: `Status ${res.status}` };
  }

  const repos = await res.json();
  return { total: repos.length, repos };
}

export async function fetchGitHubRepo(owner: string, repo: string) {
  const res = await fetch(`${GITHUB_API}/repos/${owner}/${repo}`, {
    headers: githubHeaders(),
    next: { revalidate: 300 },
  });

  if (res.status === 404) {
    return { error: "Not Found", details: `Repository '${owner}/${repo}' does not exist` };
  }
  if (res.status === 403) {
    return { error: "Rate Limited", details: "GitHub API rate limit exceeded." };
  }
  if (!res.ok) {
    return { error: "GitHub API Error", details: `Status ${res.status}` };
  }

  return res.json();
}
