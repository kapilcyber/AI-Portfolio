import type { IncomingMessage } from "node:http";
import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { buildSystemPrompt } from "./api/kapilKnowledge.js";

function readJsonBody(req: IncomingMessage): Promise<Record<string, unknown>> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on("data", (chunk: Buffer | string) => {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    });
    req.on("end", () => {
      try {
        const raw = Buffer.concat(chunks).toString("utf8");
        resolve(raw ? (JSON.parse(raw) as Record<string, unknown>) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on("error", reject);
  });
}

function localChatApi(env: Record<string, string>): Plugin {
  return {
    name: "local-groq-chat-api",
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = req.url?.split("?")[0];
        if (url !== "/api/chat") return next();

        if (req.method === "OPTIONS") {
          res.statusCode = 204;
          res.end();
          return;
        }

        if (req.method !== "POST") {
          res.statusCode = 405;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify({ error: "Method not allowed" }));
          return;
        }

        try {
          const body = await readJsonBody(req);
          const apiKey =
            env.GROQ_API_KEY ||
            env.Groq_api_call ||
            process.env.GROQ_API_KEY ||
            "";

          if (!apiKey) {
            res.statusCode = 500;
            res.setHeader("Content-Type", "application/json");
            res.end(
              JSON.stringify({
                error: "Server configuration error: Missing GROQ_API_KEY",
              })
            );
            return;
          }

          const rawMessages = Array.isArray(body.messages) ? body.messages : [];
          const conversation = rawMessages
            .filter(
              (m: unknown) => {
                if (!m || typeof m !== "object") return false;
                const msg = m as { role?: unknown; content?: unknown };
                return (
                  (msg.role === "user" || msg.role === "assistant") &&
                  typeof msg.content === "string" &&
                  msg.content.trim().length > 0
                );
              }
            )
            .map((m: unknown) => {
              const msg = m as { role: "user" | "assistant"; content: string };
              return {
                role: msg.role,
                content: msg.content.trim(),
              };
            })
            .slice(-24);

          if (conversation.length === 0) {
            res.statusCode = 400;
            res.setHeader("Content-Type", "application/json");
            res.end(JSON.stringify({ error: "No messages provided" }));
            return;
          }

          const groqRes = await fetch(
            "https://api.groq.com/openai/v1/chat/completions",
            {
              method: "POST",
              headers: {
                Authorization: `Bearer ${apiKey}`,
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                model: env.GROQ_MODEL || "openai/gpt-oss-20b",
                temperature: 0.4,
                max_tokens: 700,
                messages: [
                  { role: "system", content: buildSystemPrompt() },
                  ...conversation,
                ],
              }),
            }
          );

          const data = await groqRes.json();
          res.statusCode = groqRes.status;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify(data));
        } catch (error: unknown) {
          const message =
            error instanceof Error ? error.message : "Unknown error";
          console.error("Local chat API error:", error);
          res.statusCode = 500;
          res.setHeader("Content-Type", "application/json");
          res.end(
            JSON.stringify({
              error: "Internal Server Error",
              details: message,
            })
          );
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");

  return {
    plugins: [react(), localChatApi(env)],
    build: {
      rollupOptions: {
        output: {
          manualChunks: {
            three: ["three", "three-stdlib"],
            "react-three": ["@react-three/fiber", "@react-three/drei"],
            gsap: ["gsap"],
            vendor: ["react", "react-dom", "react-router-dom"],
          },
        },
      },
      chunkSizeWarningLimit: 1000,
      minify: "terser",
      terserOptions: {
        compress: {
          drop_console: true,
          drop_debugger: true,
        },
      },
    },
    optimizeDeps: {
      include: ["three", "gsap", "lenis"],
    },
  };
});
