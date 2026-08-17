import { test } from "node:test";
import assert from "node:assert/strict";

import { validatePollInput, validateVoteInput } from "../src/validation.js";

test("accepts a well-formed poll", () => {
  assert.equal(validatePollInput({ question: "Tabs or spaces?", options: ["Tabs", "Spaces"] }), null);
});

test("rejects a missing question", () => {
  assert.equal(validatePollInput({ options: ["A", "B"] }), "question is required");
});

test("rejects a blank question", () => {
  assert.equal(validatePollInput({ question: "   ", options: ["A", "B"] }), "question is required");
});

test("rejects fewer than two options", () => {
  assert.equal(validatePollInput({ question: "Q?", options: ["A"] }), "at least two options are required");
});

test("rejects a missing options array", () => {
  assert.equal(validatePollInput({ question: "Q?" }), "at least two options are required");
});

test("rejects a blank option", () => {
  assert.equal(validatePollInput({ question: "Q?", options: ["A", "   "] }), "options must be non-empty strings");
});

test("accepts a well-formed vote", () => {
  assert.equal(validateVoteInput({ optionId: 5 }), null);
});

test("rejects a non-integer optionId", () => {
  assert.equal(validateVoteInput({ optionId: "5" }), "optionId is required");
});

test("rejects a missing optionId", () => {
  assert.equal(validateVoteInput({}), "optionId is required");
});
