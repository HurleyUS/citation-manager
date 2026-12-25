#!/usr/bin/env bun
/** Starts Next.js for local development. The previous localhost wrapper was missing on master. */
const proc = Bun.spawn(["bunx", "--bun", "next", "dev", ...process.argv.slice(2)], {
  cwd: process.cwd(),
  env: process.env,
  stdin: "inherit",
  stdout: "inherit",
  stderr: "inherit",
});

process.exit(await proc.exited);
