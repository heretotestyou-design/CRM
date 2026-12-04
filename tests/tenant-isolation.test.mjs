import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { PGlite } from "@electric-sql/pglite";

test("CRM reads and relationships stay within a workspace", async () => {
  const db = new PGlite();
  try {
    // Minimal stand-in for the roles and identity function provided by Supabase.
    await db.exec(`
      create role anon;
      create role authenticated;
      create schema auth;
      create table auth.users (id uuid primary key);
      grant usage on schema auth to authenticated;
      create function auth.uid() returns uuid language sql stable as
        $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    `);
    await db.exec(await readFile(
      new URL("../supabase/migrations/20261204000000_crm_foundation.sql", import.meta.url),
      "utf8",
    ));
    await db.exec(`
      insert into auth.users values
        ('00000000-0000-0000-0000-000000000001'),
        ('00000000-0000-0000-0000-000000000002');
      insert into workspaces (id, slug, name) values
        ('10000000-0000-0000-0000-000000000001', 'stone', 'Stone Tiles'),
        ('10000000-0000-0000-0000-000000000002', 'clay', 'Clay Tiles');
      insert into workspace_members (workspace_id, user_id, role)
        select w.id, u.id, 'owner' from workspaces w
        join auth.users u on right(w.id::text, 1) = right(u.id::text, 1);
      insert into customers (workspace_id, id, name)
        select id, gen_random_uuid(), name from workspaces;
      insert into projects (workspace_id, customer_id, name)
        select workspace_id, id, name from customers;
      insert into leads (workspace_id, customer_id, project_id, title)
        select workspace_id, customer_id, id, name from projects;
    `);

    await assert.rejects(db.exec(`
      insert into leads (workspace_id, customer_id, project_id, title)
        select c.workspace_id, c.id, p.id, 'Invalid link'
        from customers c cross join projects p where c.workspace_id <> p.workspace_id
    `), { code: "23503" });

    await db.exec("set role authenticated");
    const tables = ["workspaces", "workspace_members", "customers", "projects", "leads"];
    for (const workspaceNumber of [1, 2]) {
      const userId = `00000000-0000-0000-0000-00000000000${workspaceNumber}`;
      const workspaceId = `10000000-0000-0000-0000-00000000000${workspaceNumber}`;
      await db.query("select set_config('request.jwt.claim.sub', $1, false)", [userId]);
      for (const table of tables) {
        const column = table === "workspaces" ? "id" : "workspace_id";
        const { rows } = await db.query(`select ${column} as workspace_id from ${table}`);
        assert.deepEqual(rows, [{ workspace_id: workspaceId }], table);
      }
    }
    await assert.rejects(db.exec("update leads set title = 'Changed'"), { code: "42501" });
    await db.exec("reset role; set role anon");
    await assert.rejects(db.query("select * from leads"), { code: "42501" });
  } finally {
    await db.close();
  }
});
