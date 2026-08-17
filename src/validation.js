export function validatePollInput(body) {
  const { question, options } = body ?? {};
  if (typeof question !== "string" || question.trim() === "") {
    return "question is required";
  }
  if (!Array.isArray(options) || options.length < 2) {
    return "at least two options are required";
  }
  if (options.some((o) => typeof o !== "string" || o.trim() === "")) {
    return "options must be non-empty strings";
  }
  return null;
}

export function validateVoteInput(body) {
  const { optionId } = body ?? {};
  if (!Number.isInteger(optionId)) {
    return "optionId is required";
  }
  return null;
}
