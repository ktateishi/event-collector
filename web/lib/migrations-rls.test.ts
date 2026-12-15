import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// 新しいテーブルを追加した際にRLSの有効化を忘れる（Supabaseの rls_disabled_in_public）
// ことを防ぐための回帰テスト。設計方針は supabase/migrations/0001_init.sql 参照。
const migrationsDir = join(__dirname, "..", "..", "supabase", "migrations");

function readAllMigrations(): string {
  return readdirSync(migrationsDir)
    .filter((f) => f.endsWith(".sql"))
    .sort()
    .map((f) => readFileSync(join(migrationsDir, f), "utf8"))
    .join("\n")
    .replace(/--.*$/gm, "");
}

describe("supabase migrations", () => {
  const sql = readAllMigrations();
  const tables = [
    ...sql.matchAll(/create\s+table\s+(?:if\s+not\s+exists\s+)?(?:public\.)?(\w+)/gi),
  ].map((m) => m[1].toLowerCase());

  it("defines at least one table", () => {
    expect(tables.length).toBeGreaterThan(0);
  });

  it.each(tables)("enables row level security on %s", (table) => {
    const pattern = new RegExp(
      `alter\\s+table\\s+(?:if\\s+exists\\s+)?(?:public\\.)?${table}\\s+enable\\s+row\\s+level\\s+security`,
      "i"
    );
    expect(sql).toMatch(pattern);
  });
});
