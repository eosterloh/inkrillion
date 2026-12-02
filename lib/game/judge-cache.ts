import fs from "fs";
import os from "os";
import path from "path";

export interface JudgeVerdict {
  valid: boolean;
  grade: number;
  canonical?: string;
}

type CacheMap = Record<string, JudgeVerdict>;

let memory: CacheMap | null = null;

function isServerless(): boolean {
  return Boolean(
    process.env.VERCEL ||
      process.env.AWS_LAMBDA_FUNCTION_NAME ||
      process.env.LAMBDA_TASK_ROOT,
  );
}

function cacheFile(): string {
  const dir = isServerless()
    ? path.join(os.tmpdir(), "inkrillion-judge-cache")
    : path.join(process.cwd(), ".data");
  return path.join(dir, "judge-cache.json");
}

function load(): CacheMap {
  if (memory) return memory;
  try {
    const file = cacheFile();
    if (fs.existsSync(file)) {
      memory = JSON.parse(fs.readFileSync(file, "utf8")) as CacheMap;
      return memory;
    }
  } catch {
    /* ignore corrupt cache or unreadable filesystem */
  }
  memory = {};
  return memory;
}

function persist(map: CacheMap) {
  memory = map;
  try {
    const file = cacheFile();
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify(map, null, 0));
  } catch {
    /* read-only filesystem: keep the in-memory cache only */
  }
}

export function getCachedVerdict(key: string): JudgeVerdict | null {
  const map = load();
  return map[key] ?? null;
}

export function setCachedVerdict(key: string, verdict: JudgeVerdict) {
  const map = { ...load(), [key]: verdict };
  persist(map);
}
