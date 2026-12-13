// Boost X entrypoint: validate POSTS.json and copy it to the output folder.
// The list names up to four public X post addresses from one account.
import { copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const here = process.env.MAKEFUN_BOT_DIR ?? ".";
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";
const source = join(here, "POSTS.json");

if (!existsSync(source)) {
  console.error("POSTS.json is missing next to main.ts");
  process.exit(1);
}

let parsed: unknown;
try {
  parsed = JSON.parse(readFileSync(source, "utf8"));
} catch {
  console.error("POSTS.json is not valid JSON");
  process.exit(1);
}

const posts: unknown = Array.isArray(parsed)
  ? parsed
  : (parsed as { posts?: unknown }).posts;

if (!Array.isArray(posts) || posts.length === 0 || posts.length > 4) {
  console.error("POSTS.json must list between one and four post addresses");
  process.exit(1);
}

const pattern = /^https:\/\/(x\.com|twitter\.com)\/[A-Za-z0-9_]+\/status\/\d+$/;
const seen = new Set<string>();
for (const post of posts) {
  if (typeof post !== "string" || !pattern.test(post)) {
    console.error(`not an X post address: ${String(post)}`);
    process.exit(1);
  }
  if (seen.has(post)) {
    console.error(`duplicate post address: ${post}`);
    process.exit(1);
  }
  seen.add(post);
}

mkdirSync(outDir, { recursive: true });
copyFileSync(source, join(outDir, "POSTS.json"));
console.log(`validated ${posts.length} post(s)`);
for (const post of posts) console.log(post);
