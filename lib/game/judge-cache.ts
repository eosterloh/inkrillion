import fs from "fs";
import path from "path";

export interface JudgeVerdict {
  valid: boolean;
  grade: number;
  canonical?: string;
}

const CACHE_DIR = path.join(process.cwd(), ".data");
const CACHE_FILE = path.join(CACHE_DIR, "judge-cache.json");

type CacheMap = Record<string, JudgeVerdict>;

let memory: CacheMap | null = null;

function load(): CacheMap {
  if (memory) return memory;
  try {
    if (fs.existsSync(CACHE_FILE)) {
      memory = JSON.parse(fs.readFileSync(CACHE_FILE, "utf8")) as CacheMap;
      return memory;
    }
  } catch {
    /* ignore corrupt cache */
  }
  memory = {};
  return memory;
}

function persist(map: CacheMap) {
  memory = map;
  fs.mkdirSync(CACHE_DIR, { recursive: true });
  fs.writeFileSync(CACHE_FILE, JSON.stringify(map, null, 0));
}

export function getCachedVerdict(key: string): JudgeVerdict | null {
  const map = load();
  return map[key] ?? null;
}

export function setCachedVerdict(key: string, verdict: JudgeVerdict) {
  const map = { ...load(), [key]: verdict };
  persist(map);
}