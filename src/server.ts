// Zero-dependency HTTP server: REST API + static frontend.
// Run with Node 22+ (built-in TypeScript type stripping): npm start
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { Tracker, seedDemo } from "./tracker.ts";
import type { Status } from "./tracker.ts";

const tracker = new Tracker();
seedDemo(tracker);
const publicDir = join(dirname(fileURLToPath(import.meta.url)), "..", "public");
const port = Number(process.env.PORT ?? 3002);

function sendJson(res: any, status: number, body: unknown): void {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(body));
}

async function readJson(req: any): Promise<any> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) chunks.push(chunk as Buffer);
  const text = Buffer.concat(chunks).toString("utf8");
  return text ? JSON.parse(text) : {};
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", `http://localhost:${port}`);
  try {
    if (url.pathname === "/api/applications" && req.method === "GET") {
      const status = url.searchParams.get("status") as Status | null;
      return sendJson(res, 200, tracker.list({ status: status ?? undefined, query: url.searchParams.get("q") ?? "" }));
    }
    if (url.pathname === "/api/applications" && req.method === "POST") {
      return sendJson(res, 201, tracker.add(await readJson(req)));
    }
    const statusMatch = url.pathname.match(/^\/api\/applications\/([\w-]+)\/status$/);
    if (statusMatch && req.method === "POST") {
      const body = await readJson(req);
      return sendJson(res, 200, tracker.updateStatus(statusMatch[1], body.status));
    }
    const deleteMatch = url.pathname.match(/^\/api\/applications\/([\w-]+)$/);
    if (deleteMatch && req.method === "DELETE") {
      return sendJson(res, 200, { removed: tracker.remove(deleteMatch[1]) });
    }
    if (url.pathname === "/api/stats" && req.method === "GET") {
      return sendJson(res, 200, tracker.stats());
    }
    if (url.pathname === "/api/follow-ups" && req.method === "GET") {
      const today = url.searchParams.get("today") ?? new Date().toISOString().slice(0, 10);
      return sendJson(res, 200, tracker.followUpsDue(today));
    }
    if (url.pathname === "/" || url.pathname === "/index.html") {
      const html = await readFile(join(publicDir, "index.html"), "utf8");
      res.writeHead(200, { "Content-Type": "text/html" });
      return res.end(html);
    }
    return sendJson(res, 404, { error: "Not found" });
  } catch (err) {
    return sendJson(res, 400, { error: err instanceof Error ? err.message : "Bad request" });
  }
});

server.listen(port, () => {
  console.log(`Job Application Tracker running at http://localhost:${port}`);
});
