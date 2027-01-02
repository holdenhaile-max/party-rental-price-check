import assert from "node:assert/strict";
import test from "node:test";
import { checkedPhrase, checkedSpan } from "../src/lib/format.ts";

test("checked phrase uses the row date", () => {
  assert.equal(checkedPhrase("2026-11-19"), "Checked Nov 19, 2026");
  assert.equal(checkedPhrase("2026-11-20"), "Checked Nov 20, 2026");
  assert.equal(checkedPhrase("2026-11-21"), "Checked Nov 21, 2026");
});

test("checked span names one day or the first and last checked day", () => {
  assert.equal(checkedSpan(["2026-11-19"]), "Nov 19, 2026");
  assert.equal(checkedSpan(["2026-11-20"]), "Nov 20, 2026");
  assert.equal(checkedSpan(["2026-11-21"]), "Nov 21, 2026");
  assert.equal(checkedSpan(["2026-11-20", "2026-11-19", "2026-11-19"]), "Nov 19 to Nov 20, 2026");
  assert.equal(checkedSpan(["2026-11-21", "2026-11-19"]), "Nov 19 to Nov 21, 2026");
  assert.equal(checkedSpan(["2026-11-21", "2026-11-20"]), "Nov 20 to Nov 21, 2026");
  assert.equal(checkedSpan(["2026-11-22", "2027-01-01"]), "Nov 22, 2026 to Jan 1, 2027");
  assert.equal(checkedSpan(["2026-12-24", "2027-01-01"]), "Dec 24, 2026 to Jan 1, 2027");
  assert.equal(checkedSpan(["2026-11-22", "2027-01-02"]), "Nov 22, 2026 to Jan 2, 2027");
  assert.equal(checkedSpan(["2026-12-24", "2027-01-02"]), "Dec 24, 2026 to Jan 2, 2027");
});
