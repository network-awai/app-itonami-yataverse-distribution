// Local tool state must not come back into this public repository.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import test from "node:test";

const LOCAL_STATE = /(^|\/)(\.wrangler|__pycache__|node_modules)\/|\.pyc$|(^|\/)\.dev\.vars|(^|\/)wrangler-account\.json$/;
const root = new URL("..", import.meta.url).pathname;
const git = (...args: string[]): string => execFileSync("git", args, { cwd: root, encoding: "utf8" });

test("no local cache or account file is tracked", () => {
  const tracked = git("ls-files", "-z").split("\0").filter(Boolean);
  assert.ok(tracked.includes("package.json"), "git listed the repository");
  assert.deepEqual(tracked.filter((file) => LOCAL_STATE.test(file)), []);
});

test("git ignores the files wrangler and Python write here", () => {
  for (const file of [".wrangler/cache/wrangler-account.json", "deploy/.wrangler/state/x", "deploy/__pycache__/x.cpython-314.pyc"]) {
    assert.equal(git("check-ignore", "--no-index", file).trim(), file);
    assert.match(file, LOCAL_STATE);
  }
});
