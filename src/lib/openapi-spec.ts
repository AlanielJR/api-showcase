export const openApiSpec = {
  openapi: "3.0.0",
  info: {
    title: "API Showcase",
    version: "1.0.0",
    description:
      "REST API portfolio project integrating GitHub, Anthropic Claude AI, Stripe and Supabase. Built with Next.js 16 and deployed on Vercel.",
    contact: {
      email: "alaniel31@gmail.com",
    },
  },
  servers: [
    {
      url: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000",
      description: "Server",
    },
  ],
  tags: [
    {
      name: "GitHub",
      description: "GitHub REST API integration — public user profiles and repository data",
    },
    {
      name: "Claude AI",
      description: "Anthropic Claude AI integration — conversational chat and text summarization",
    },
    {
      name: "Stripe",
      description: "Stripe payments integration — checkout sessions, products and webhook events",
    },
    {
      name: "Supabase",
      description: "Supabase database integration — full CRUD over a notes table with PostgreSQL",
    },
  ],
  paths: {
    "/api/github/user": {
      get: {
        tags: ["GitHub"],
        summary: "Get GitHub user profile",
        description:
          "Returns public profile information for any GitHub user by username.",
        operationId: "getGitHubUser",
        parameters: [
          {
            name: "username",
            in: "query",
            required: true,
            description: "GitHub username",
            schema: { type: "string" },
            example: "octocat",
          },
        ],
        responses: {
          "200": {
            description: "User profile retrieved successfully",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/GitHubUser" },
              },
            },
          },
          "400": { $ref: "#/components/responses/BadRequest" },
          "404": { $ref: "#/components/responses/NotFound" },
          "500": { $ref: "#/components/responses/InternalError" },
        },
      },
    },
    "/api/github/repos": {
      get: {
        tags: ["GitHub"],
        summary: "List user repositories",
        description:
          "Returns a list of public repositories for a GitHub user. Supports sorting and pagination.",
        operationId: "listGitHubRepos",
        parameters: [
          {
            name: "username",
            in: "query",
            required: true,
            schema: { type: "string" },
            example: "vercel",
          },
          {
            name: "sort",
            in: "query",
            required: false,
            description: "Sort repositories by field",
            schema: {
              type: "string",
              enum: ["stars", "updated", "name", "forks"],
              default: "updated",
            },
          },
          {
            name: "limit",
            in: "query",
            required: false,
            description: "Maximum number of repositories to return (1–30)",
            schema: { type: "integer", minimum: 1, maximum: 30, default: 10 },
          },
        ],
        responses: {
          "200": {
            description: "List of repositories",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    total: { type: "integer" },
                    repos: {
                      type: "array",
                      items: { $ref: "#/components/schemas/GitHubRepo" },
                    },
                  },
                },
              },
            },
          },
          "400": { $ref: "#/components/responses/BadRequest" },
          "404": { $ref: "#/components/responses/NotFound" },
          "500": { $ref: "#/components/responses/InternalError" },
        },
      },
    },
    "/api/github/repo": {
      get: {
        tags: ["GitHub"],
        summary: "Get repository details",
        description:
          "Returns detailed information for a single GitHub repository including stats and topics.",
        operationId: "getGitHubRepo",
        parameters: [
          {
            name: "owner",
            in: "query",
            required: true,
            schema: { type: "string" },
            example: "vercel",
          },
          {
            name: "repo",
            in: "query",
            required: true,
            schema: { type: "string" },
            example: "next.js",
          },
        ],
        responses: {
          "200": {
            description: "Repository details",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/GitHubRepo" },
              },
            },
          },
          "400": { $ref: "#/components/responses/BadRequest" },
          "404": { $ref: "#/components/responses/NotFound" },
          "500": { $ref: "#/components/responses/InternalError" },
        },
      },
    },
    "/api/ai/chat": {
      post: {
        tags: ["Claude AI"],
        summary: "Chat with Claude",
        description:
          "Send a message to Anthropic Claude and receive a conversational response. Supports optional system prompt and token limit.",
        operationId: "aiChat",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/ChatRequest" },
              example: {
                message: "Explain REST APIs in simple terms",
                system: "You are a helpful, concise developer assistant",
                maxTokens: 512,
              },
            },
          },
        },
        responses: {
          "200": {
            description: "Claude AI response",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ChatResponse" },
              },
            },
          },
          "400": { $ref: "#/components/responses/BadRequest" },
          "503": { $ref: "#/components/responses/ServiceUnavailable" },
        },
      },
    },
    "/api/ai/summarize": {
      post: {
        tags: ["Claude AI"],
        summary: "Summarize text",
        description:
          "Summarize any text using Claude AI. Supports target word count and output language.",
        operationId: "aiSummarize",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/SummarizeRequest" },
              example: {
                text: "Next.js is a React framework for building full-stack web applications. You use React Components to build user interfaces, and Next.js for additional features and optimizations. Under the hood, Next.js also abstracts and automatically configures tooling needed for React, like bundling, compiling, and more.",
                maxLength: 30,
                language: "Spanish",
              },
            },
          },
        },
        responses: {
          "200": {
            description: "Summary result",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/SummarizeResponse" },
              },
            },
          },
          "400": { $ref: "#/components/responses/BadRequest" },
          "503": { $ref: "#/components/responses/ServiceUnavailable" },
        },
      },
    },
    "/api/stripe/products": {
      get: {
        tags: ["Stripe"],
        summary: "List active products",
        description: "Returns all active Stripe products with their associated prices.",
        operationId: "stripeListProducts",
        responses: {
          "200": {
            description: "List of products",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/StripeProductsResponse" },
              },
            },
          },
          "503": { $ref: "#/components/responses/ServiceUnavailable" },
        },
      },
    },
    "/api/stripe/checkout": {
      post: {
        tags: ["Stripe"],
        summary: "Create a checkout session",
        description: "Creates a Stripe Checkout session and returns the redirect URL.",
        operationId: "stripeCreateCheckout",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/StripeCheckoutRequest" },
              example: {
                items: [{ name: "Pro Plan", amount: 2900, quantity: 1, currency: "usd" }],
              },
            },
          },
        },
        responses: {
          "200": {
            description: "Checkout session created",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/StripeCheckoutResponse" },
              },
            },
          },
          "400": { $ref: "#/components/responses/BadRequest" },
          "503": { $ref: "#/components/responses/ServiceUnavailable" },
        },
      },
    },
    "/api/stripe/webhook": {
      post: {
        tags: ["Stripe"],
        summary: "Stripe webhook receiver",
        description:
          "Receives Stripe webhook events (checkout.session.completed, payment_intent.succeeded, etc.). Configure this URL in your Stripe dashboard.",
        operationId: "stripeWebhook",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { type: "object", description: "Raw Stripe event object" },
            },
          },
        },
        responses: {
          "200": {
            description: "Event received",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    received: { type: "boolean" },
                    type: { type: "string", example: "checkout.session.completed" },
                  },
                },
              },
            },
          },
          "400": { $ref: "#/components/responses/BadRequest" },
        },
      },
    },
    "/api/supabase/notes": {
      get: {
        tags: ["Supabase"],
        summary: "List notes",
        description: "Returns a paginated list of notes ordered by creation date.",
        operationId: "supabaseListNotes",
        parameters: [
          {
            name: "limit",
            in: "query",
            schema: { type: "integer", minimum: 1, maximum: 100, default: 20 },
          },
          {
            name: "offset",
            in: "query",
            schema: { type: "integer", minimum: 0, default: 0 },
          },
        ],
        responses: {
          "200": {
            description: "Paginated list of notes",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/NoteListResponse" },
              },
            },
          },
          "503": { $ref: "#/components/responses/ServiceUnavailable" },
        },
      },
      post: {
        tags: ["Supabase"],
        summary: "Create a note",
        description: "Inserts a new note into the database and returns the created record.",
        operationId: "supabaseCreateNote",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/NoteCreate" },
              example: { title: "Meeting notes", content: "Discuss API design..." },
            },
          },
        },
        responses: {
          "201": {
            description: "Note created",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/Note" } },
            },
          },
          "400": { $ref: "#/components/responses/BadRequest" },
          "503": { $ref: "#/components/responses/ServiceUnavailable" },
        },
      },
    },
    "/api/supabase/notes/{id}": {
      get: {
        tags: ["Supabase"],
        summary: "Get note by ID",
        operationId: "supabaseGetNote",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
        responses: {
          "200": {
            description: "Note found",
            content: { "application/json": { schema: { $ref: "#/components/schemas/Note" } } },
          },
          "404": { $ref: "#/components/responses/NotFound" },
          "503": { $ref: "#/components/responses/ServiceUnavailable" },
        },
      },
      patch: {
        tags: ["Supabase"],
        summary: "Update a note",
        operationId: "supabaseUpdateNote",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/NoteUpdate" },
              example: { title: "Updated title" },
            },
          },
        },
        responses: {
          "200": {
            description: "Note updated",
            content: { "application/json": { schema: { $ref: "#/components/schemas/Note" } } },
          },
          "400": { $ref: "#/components/responses/BadRequest" },
          "404": { $ref: "#/components/responses/NotFound" },
          "503": { $ref: "#/components/responses/ServiceUnavailable" },
        },
      },
      delete: {
        tags: ["Supabase"],
        summary: "Delete a note",
        operationId: "supabaseDeleteNote",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
        responses: {
          "204": { description: "Note deleted successfully" },
          "503": { $ref: "#/components/responses/ServiceUnavailable" },
        },
      },
    },
  },
  components: {
    schemas: {
      GitHubUser: {
        type: "object",
        properties: {
          login: { type: "string", example: "octocat" },
          name: { type: "string", nullable: true, example: "The Octocat" },
          bio: { type: "string", nullable: true },
          avatar_url: { type: "string", format: "uri" },
          html_url: { type: "string", format: "uri" },
          public_repos: { type: "integer", example: 8 },
          followers: { type: "integer", example: 14000 },
          following: { type: "integer", example: 9 },
          location: { type: "string", nullable: true },
          blog: { type: "string", nullable: true },
          company: { type: "string", nullable: true },
          created_at: { type: "string", format: "date-time" },
        },
      },
      GitHubRepo: {
        type: "object",
        properties: {
          name: { type: "string", example: "next.js" },
          full_name: { type: "string", example: "vercel/next.js" },
          description: { type: "string", nullable: true },
          html_url: { type: "string", format: "uri" },
          stargazers_count: { type: "integer", example: 120000 },
          forks_count: { type: "integer", example: 26000 },
          watchers_count: { type: "integer" },
          language: { type: "string", nullable: true, example: "TypeScript" },
          topics: { type: "array", items: { type: "string" } },
          open_issues_count: { type: "integer" },
          updated_at: { type: "string", format: "date-time" },
          created_at: { type: "string", format: "date-time" },
          private: { type: "boolean", example: false },
          fork: { type: "boolean" },
          license: {
            type: "object",
            nullable: true,
            properties: {
              spdx_id: { type: "string", example: "MIT" },
              name: { type: "string" },
            },
          },
        },
      },
      ChatRequest: {
        type: "object",
        required: ["message"],
        properties: {
          message: {
            type: "string",
            description: "User message to send to Claude",
            example: "Explain REST APIs in simple terms",
          },
          system: {
            type: "string",
            description: "Optional system prompt to set Claude's behavior",
            example: "You are a helpful developer assistant. Be concise.",
          },
          maxTokens: {
            type: "integer",
            description: "Maximum tokens in the response (1–4096)",
            minimum: 1,
            maximum: 4096,
            default: 1024,
          },
        },
      },
      ChatResponse: {
        type: "object",
        properties: {
          response: {
            type: "string",
            description: "Claude's text response",
          },
          model: { type: "string", example: "claude-haiku-4-5-20251001" },
          usage: {
            type: "object",
            properties: {
              input_tokens: { type: "integer" },
              output_tokens: { type: "integer" },
            },
          },
        },
      },
      SummarizeRequest: {
        type: "object",
        required: ["text"],
        properties: {
          text: {
            type: "string",
            description: "Text to summarize (min 50 chars)",
            minLength: 50,
          },
          maxLength: {
            type: "integer",
            description: "Target summary length in words",
            minimum: 10,
            maximum: 500,
            default: 100,
          },
          language: {
            type: "string",
            description: "Output language for the summary",
            example: "Spanish",
            default: "English",
          },
        },
      },
      SummarizeResponse: {
        type: "object",
        properties: {
          summary: { type: "string" },
          wordCount: { type: "integer" },
          model: { type: "string" },
        },
      },
      Error: {
        type: "object",
        properties: {
          error: { type: "string" },
          details: { type: "string" },
        },
      },
      StripeCheckoutRequest: {
        type: "object",
        required: ["items"],
        properties: {
          items: {
            type: "array",
            minItems: 1,
            items: {
              type: "object",
              required: ["name", "amount"],
              properties: {
                name: { type: "string", example: "Pro Plan" },
                amount: { type: "integer", description: "Price in cents", example: 2900 },
                quantity: { type: "integer", minimum: 1, default: 1 },
                currency: { type: "string", default: "usd", example: "usd" },
              },
            },
          },
          successUrl: { type: "string", format: "uri", description: "Redirect URL on success" },
          cancelUrl: { type: "string", format: "uri", description: "Redirect URL on cancel" },
        },
      },
      StripeCheckoutResponse: {
        type: "object",
        properties: {
          sessionId: { type: "string", example: "cs_test_..." },
          url: { type: "string", format: "uri", description: "Stripe hosted checkout URL" },
          amount_total: { type: "integer", example: 2900 },
          currency: { type: "string", example: "usd" },
          status: { type: "string", example: "open" },
        },
      },
      StripeProductsResponse: {
        type: "object",
        properties: {
          total: { type: "integer" },
          products: {
            type: "array",
            items: {
              type: "object",
              properties: {
                id: { type: "string" },
                name: { type: "string" },
                description: { type: "string", nullable: true },
                active: { type: "boolean" },
                images: { type: "array", items: { type: "string" } },
                prices: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      id: { type: "string" },
                      currency: { type: "string" },
                      unit_amount: { type: "integer", nullable: true },
                      recurring: { type: "object", nullable: true },
                    },
                  },
                },
              },
            },
          },
        },
      },
      Note: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          title: { type: "string", example: "Meeting notes" },
          content: { type: "string", nullable: true },
          created_at: { type: "string", format: "date-time" },
          updated_at: { type: "string", format: "date-time" },
        },
      },
      NoteCreate: {
        type: "object",
        required: ["title"],
        properties: {
          title: { type: "string", minLength: 1, maxLength: 200, example: "Meeting notes" },
          content: { type: "string", maxLength: 10000, example: "Discuss API design..." },
        },
      },
      NoteUpdate: {
        type: "object",
        properties: {
          title: { type: "string", minLength: 1, maxLength: 200 },
          content: { type: "string", maxLength: 10000 },
        },
      },
      NoteListResponse: {
        type: "object",
        properties: {
          total: { type: "integer" },
          limit: { type: "integer" },
          offset: { type: "integer" },
          notes: { type: "array", items: { $ref: "#/components/schemas/Note" } },
        },
      },
    },
    responses: {
      BadRequest: {
        description: "Invalid request parameters",
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/Error" },
            example: { error: "Bad Request", details: "username is required" },
          },
        },
      },
      NotFound: {
        description: "Resource not found",
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/Error" },
            example: { error: "Not Found", details: "User 'xyz' does not exist" },
          },
        },
      },
      InternalError: {
        description: "Internal server error",
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/Error" },
          },
        },
      },
      ServiceUnavailable: {
        description: "AI service unavailable — ANTHROPIC_API_KEY not configured",
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/Error" },
            example: {
              error: "Service Unavailable",
              details: "ANTHROPIC_API_KEY is not configured",
            },
          },
        },
      },
    },
  },
};
