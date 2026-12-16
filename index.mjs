import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const PLUGIN_DIR = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_SKILL_PATH = path.join(PLUGIN_DIR, "skills", "atlas", "SKILL.md");

export const name = "atlas-skill";
export const inject = ["skills"];

/**
 * Parse YAML frontmatter (name, description, whenToUse) from a SKILL.md file
 * without requiring external dependencies so the plugin stays portable across
 * DeepSeek Harness preview releases.
 */
function parseSkillDocument(raw, skillPath) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/u.exec(raw);
  if (!match) {
    throw new Error(`atlas-skill: ${skillPath} is missing YAML frontmatter`);
  }
  const fields = {};
  for (const line of match[1].split(/\r?\n/u)) {
    const entry = /^([A-Za-z0-9_-]+):\s*(.+?)\s*$/u.exec(line);
    if (!entry) continue;
    const key = entry[1];
    const value = entry[2].replace(/^["']|["']$/gu, "");
    fields[key] = value;
  }
  const skillName = fields.name || "atlas";
  const description = fields.description || "";
  if (!description) {
    throw new Error(`atlas-skill: ${skillPath} is missing a description`);
  }
  const content = raw.slice(match[0].length).trim();
  return {
    name: skillName,
    description,
    whenToUse: fields.whenToUse,
    content,
  };
}

function loadBundledAtlasSkill(skillPath = DEFAULT_SKILL_PATH) {
  const resolved = path.resolve(skillPath);
  const raw = fs.readFileSync(resolved, "utf8");
  const parsed = parseSkillDocument(raw, resolved);
  return {
    name: parsed.name,
    description: parsed.description,
    ...(parsed.whenToUse ? { whenToUse: parsed.whenToUse } : {}),
    content: parsed.content,
    path: resolved,
    source: "dsh-atlas",
    provider: "dsh-atlas",
    invocation: {
      modelInvocable: true,
      userInvocable: true,
    },
  };
}

/**
 * Register the bundled Atlas whiteboard authoring skill in DeepSeek Harness.
 * Uses only the injected Cordis `ctx.skills` service with no internal
 * `@deepseek-ai/*` imports.
 */
export function apply(ctx, config = {}) {
  const skillPath =
    typeof config.skillPath === "string" && config.skillPath.trim()
      ? config.skillPath.trim()
      : DEFAULT_SKILL_PATH;

  let skill;
  try {
    skill = loadBundledAtlasSkill(skillPath);
  } catch (error) {
    ctx.logger?.warn?.(`[atlas-skill] failed to load skill: ${String(error)}`);
    return;
  }

  if (typeof ctx.skills?.register === "function") {
    return ctx.skills.register(skill);
  }
  ctx.logger?.warn?.("[atlas-skill] ctx.skills.register is unavailable in this dsh runtime");
}
