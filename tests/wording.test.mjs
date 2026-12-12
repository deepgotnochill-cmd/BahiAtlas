import test from "node:test";
import assert from "node:assert/strict";
import { pluralize, transactionCount } from "../lib/finance.ts";

test("ledger counts use singular only for one", () => {
  for (const n of [0, 1, 2, 11, 101]) {
    assert.equal(transactionCount(n), n + (n === 1 ? " transaction" : " transactions"));
    assert.equal(pluralize(n, "category", "categories"), n === 1 ? "category" : "categories");
  }
});
