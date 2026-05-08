import Link from "next/link";
import SwaggerUIWrapper from "@/components/SwaggerUIWrapper";

export const metadata = {
  title: "API Docs — API Showcase",
  description: "Interactive OpenAPI documentation for the API Showcase project",
};

export default function ApiDocsPage() {
  const specUrl =
    (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000") + "/api/openapi";

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="text-slate-400 hover:text-slate-200 transition-colors text-sm">
              ← Home
            </Link>
            <span className="text-slate-700">|</span>
            <span className="font-mono font-semibold text-slate-100">API Docs</span>
            <span className="px-2 py-0.5 text-xs rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              OpenAPI 3.0
            </span>
          </div>
          <a
            href="/api/openapi"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-slate-500 hover:text-slate-300 font-mono transition-colors"
          >
            /api/openapi ↗
          </a>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-6 p-4 rounded-lg bg-blue-500/10 border border-blue-500/20 text-sm text-blue-300">
          <strong>Tip:</strong> Use <span className="font-mono bg-blue-500/20 px-1 rounded">Try it out</span> on any
          endpoint to send live requests. GitHub endpoints work without keys. AI
          endpoints require <span className="font-mono bg-blue-500/20 px-1 rounded">ANTHROPIC_API_KEY</span> in your
          environment.
        </div>

        <SwaggerUIWrapper url={specUrl} />
      </main>
    </div>
  );
}
