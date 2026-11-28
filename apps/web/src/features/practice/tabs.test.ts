import { strict as assert } from "node:assert";
import { describe, it } from "node:test";
import { practiceTab, rhythmHref } from "./tabs";

const tab = (q: string) => practiceTab(new URLSearchParams(q));

describe("practice tabs from the URL", () => {
  it("existing links keep working: /practice and ?exercise= open the exercises tab", () => {
    assert.equal(tab(""), "exercises");
    assert.equal(tab("exercise=s1-open-strings"), "exercises");
  });
  it("?tab=notes and ?tab=rhythm", () => {
    assert.equal(tab("tab=notes"), "notes");
    assert.equal(tab("tab=rhythm"), "rhythm");
  });
  it("?pattern= alone means rhythm; an unknown tab falls back to exercises", () => {
    assert.equal(tab("pattern=rhythm-quarter"), "rhythm");
    assert.equal(tab("tab=nope"), "exercises");
  });
  it("lesson link to a pattern", () => {
    assert.equal(rhythmHref("rhythm-waltz"), "/practice?tab=rhythm&pattern=rhythm-waltz");
    assert.equal(tab(rhythmHref("rhythm-waltz").split("?")[1]!), "rhythm");
  });
});
