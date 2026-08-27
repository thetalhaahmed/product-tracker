const VALID_ROLES = ["admin", "editor", "viewer"];
const VALID_STATUS = ["idea", "planned", "in_progress", "done", "deprecated"];
const VALID_PRIORITY = ["low", "medium", "high"];
const VALID_DOC_TYPE = ["internal", "customer_facing"];
const VALID_DOC_FORMAT = ["markdown", "html"];

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

module.exports = {
  VALID_ROLES,
  VALID_STATUS,
  VALID_PRIORITY,
  VALID_DOC_TYPE,
  VALID_DOC_FORMAT,
  isNonEmptyString
};
