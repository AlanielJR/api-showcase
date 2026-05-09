import Link from "next/link";

const endpoints = [
  {
    group: "GitHub",
    color: "violet",
    icon: "⬡",
    description: "Public GitHub data — users and repositories",
    items: [
      { method: "GET", path: "/api/github/user", description: "Get a user's public profile" },
      { method: "GET", path: "/api/github/repos", description: "List public repositories with sorting" },
      { method: "GET", path: "/api/github/repo", description: "Get detailed repository info" },
    ],
  },
  {
    group: "Claude AI",
    color: "orange",
    icon: "◈",
    description: "Anthropic Claude AI — text generation and processing",
    items: [
      { method: "POST", path: "/api/ai/chat", description: "Conversational chat with Claude" },
      { method: "POST", path: "/api/ai/summarize", description: "Summarize text with target length and language" },
    ],
  },
  {
    group: "Stripe",
    color: "blue",
    icon: "◇",
    description: "Stripe payments — checkout sessions and webhooks",
    items: [
      { method: "GET", path: "/api/stripe/products", description: "List active products and prices" },
      { method: "POST", path: "/api/stripe/checkout", description: "Create a hosted checkout session" },
      { method: "POST", path: "/api/stripe/webhook", description: "Receive payment event webhooks" },
    ],
  },
  {
    group: "Supabase",
    color: "green",
    icon: "◉",
    description: "Supabase PostgreSQL — full CRUD over notes table",
    items: [
      { method: "GET", path: "/api/supabase/notes", description: "List notes with pagination" },
      { method: "POST", path: "/api/supabase/notes", description: "Create a new note" },
      { method: "GET", path: "/api/supabase/notes/:id", description: "Get note by ID" },
      { method: "PATCH", path: "/api/supabase/notes/:id", description: "Update a note" },
      { method: "DELETE", path: "/api/supabase/notes/:id", description: "Delete a note" },
    ],
  },
];

const methodColors: Record<string, string> = {
  GET: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
  POST: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  PATCH: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  DELETE: "bg-red-500/20 text-red-400 border-red-500/30",
};

const groupColors: Record<string, { border: string; bg: string; text: string; badge: string }> = {
  violet: {
    border: "border-violet-500/30",
    bg: "bg-violet-500/10",
    text: "text-violet-400",
    badge: "bg-violet-500/20 text-violet-300 border-violet-500/30",
  },
  orange: {
    border: "border-orange-500/30",
    bg: "bg-orange-500/10",
    text: "text-orange-400",
    badge: "bg-orange-500/20 text-orange-300 border-orange-500/30",
  },
  blue: {
    border: "border-blue-500/30",
    bg: "bg-blue-500/10",
    text: "text-blue-400",
    badge: "bg-blue-500/20 text-blue-300 border-blue-500/30",
  },
  green: {
    border: "border-emerald-500/30",
    bg: "bg-emerald-500/10",
    text: "text-emerald-400",
    badge: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
  },
};

const stack = ["Next.js 16", "TypeScript", "Zod", "Anthropic SDK", "Stripe", "Supabase", "Vercel"];

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/60 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-mono font-bold text-slate-100 text-lg">api-showcase</span>
            <span className="px-2 py-0.5 text-xs rounded-full bg-slate-700 text-slate-400 border border-slate-600">
              v1.0.0
            </span>
          </div>
          <Link
            href="/api-docs"
            className="px-4 py-2 rounded-lg bg-emerald-500 text-slate-950 font-semibold text-sm hover:bg-emerald-400 transition-colors"
          >
            Open Swagger UI
          </Link>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-16">
        {/* Hero */}
        <section className="mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-800 border border-slate-700 text-slate-400 text-xs font-mono mb-6">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            REST API · OpenAPI 3.0 · Serverless
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold text-slate-100 mb-4 leading-tight">
            Modern API<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-blue-400">
              Integrations
            </span>
          </h1>
          <p className="text-slate-400 text-lg max-w-2xl mb-8">
            A production-ready REST API built with Next.js, integrating GitHub,
            Claude AI, Stripe payments and Supabase. Full OpenAPI 3.0 docs with
            interactive Swagger UI.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/api-docs"
              className="px-5 py-2.5 rounded-lg bg-emerald-500 text-slate-950 font-semibold hover:bg-emerald-400 transition-colors"
            >
              View API Docs →
            </Link>
            <a
              href="/api/openapi"
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-2.5 rounded-lg border border-slate-700 text-slate-300 hover:border-slate-500 hover:text-slate-100 transition-colors font-mono text-sm"
            >
              GET /api/openapi
            </a>
          </div>
        </section>

        {/* Endpoint Groups */}
        <section className="mb-16 space-y-8">
          <h2 className="text-xl font-semibold text-slate-200">Endpoints</h2>
          {endpoints.map((group) => {
            const colors = groupColors[group.color];
            return (
              <div
                key={group.group}
                className={`rounded-xl border ${colors.border} ${colors.bg} overflow-hidden`}
              >
                <div className="px-6 py-4 border-b border-slate-800/60 flex items-center gap-3">
                  <span className={`text-lg ${colors.text}`}>{group.icon}</span>
                  <span className={`font-semibold ${colors.text}`}>{group.group}</span>
                  <span className={`px-2 py-0.5 text-xs rounded-full border ${colors.badge}`}>
                    {group.items.length} endpoints
                  </span>
                  <span className="text-slate-500 text-sm ml-auto">{group.description}</span>
                </div>
                <div className="divide-y divide-slate-800/40">
                  {group.items.map((ep) => (
                    <div key={ep.path} className="px-6 py-4 flex flex-col sm:flex-row sm:items-center gap-2">
                      <span
                        className={`px-2 py-0.5 text-xs font-mono font-bold rounded border w-fit ${methodColors[ep.method]}`}
                      >
                        {ep.method}
                      </span>
                      <span className="font-mono text-slate-200 text-sm">{ep.path}</span>
                      <span className="text-slate-500 text-sm sm:ml-auto">{ep.description}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </section>

        {/* Quick Start */}
        <section className="mb-16">
          <h2 className="text-xl font-semibold text-slate-200 mb-4">Quick Start</h2>
          <div className="rounded-xl border border-slate-800 bg-slate-900 overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-2 border-b border-slate-800 bg-slate-900/80">
              <div className="flex gap-1.5">
                <span className="w-3 h-3 rounded-full bg-red-500/50" />
                <span className="w-3 h-3 rounded-full bg-yellow-500/50" />
                <span className="w-3 h-3 rounded-full bg-green-500/50" />
              </div>
              <span className="text-slate-500 text-xs font-mono ml-2">terminal</span>
            </div>
            <pre className="p-6 text-sm font-mono text-slate-300 overflow-x-auto leading-relaxed">
              <span className="text-slate-500"># GitHub — get user profile{"\n"}</span>
              <span className="text-emerald-400">curl</span>
              {' "https://your-app.vercel.app/api/github/user?username=octocat"'}{"\n\n"}
              <span className="text-slate-500"># GitHub — list top repos{"\n"}</span>
              <span className="text-emerald-400">curl</span>
              {' "https://your-app.vercel.app/api/github/repos?username=vercel&sort=stars&limit=5"'}{"\n\n"}
              <span className="text-slate-500"># Claude AI — chat{"\n"}</span>
              <span className="text-emerald-400">curl</span>
              {" -X POST \\\n"}
              {"  -H 'Content-Type: application/json' \\\n"}
              {'  -d \'{"message":"Explain REST in 2 sentences"}\' \\\n'}
              {"  https://your-app.vercel.app/api/ai/chat"}
            </pre>
          </div>
        </section>

        {/* Stack */}
        <section>
          <h2 className="text-xl font-semibold text-slate-200 mb-4">Tech Stack</h2>
          <div className="flex flex-wrap gap-2">
            {stack.map((item) => (
              <span
                key={item}
                className="px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-800/50 text-slate-300 text-sm font-mono"
              >
                {item}
              </span>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-800 mt-16 py-8 text-center text-slate-600 text-sm font-mono">
        api-showcase · Built with Next.js 16 · Deployed on Vercel
      </footer>
    </div>
  );
}
