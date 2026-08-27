function renderInternalMarkdown(product, tree, depth = 0) {
  const lines = [];
  if (depth === 0) {
    lines.push(`# ${product.name} - Internal Spec`);
    if (product.description) {
      lines.push("", product.description, "");
    }
  }

  for (const feature of tree) {
    const headerLevel = Math.min(depth + 2, 6);
    lines.push(`${"#".repeat(headerLevel)} ${feature.name}`);
    lines.push(`- Status: ${feature.status}`);
    lines.push(`- Priority: ${feature.priority}`);
    if (feature.description) {
      lines.push(`- Description: ${feature.description}`);
    }
    lines.push("");
    if (feature.children && feature.children.length > 0) {
      lines.push(renderInternalMarkdown(product, feature.children, depth + 1));
    }
  }

  return lines.join("\n");
}

function renderCustomerMarkdown(product, tree, depth = 0) {
  const lines = [];
  if (depth === 0) {
    lines.push(`# ${product.name} - Customer Facing Summary`);
    lines.push("");
  }

  for (const feature of tree) {
    if (feature.status !== "done") {
      if (feature.children && feature.children.length > 0) {
        lines.push(renderCustomerMarkdown(product, feature.children, depth + 1));
      }
      continue;
    }
    const bulletPrefix = `${"  ".repeat(depth)}- `;
    lines.push(`${bulletPrefix}${feature.name}`);
    if (feature.description) {
      lines.push(`${"  ".repeat(depth + 1)}${feature.description}`);
    }
    if (feature.children && feature.children.length > 0) {
      lines.push(renderCustomerMarkdown(product, feature.children, depth + 1));
    }
  }

  return lines.join("\n");
}

function markdownToHtml(markdown) {
  const escaped = markdown
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
  return `<html><body><pre>${escaped}</pre></body></html>`;
}

function generateDocBody({ product, tree, type, format }) {
  const markdown =
    type === "internal"
      ? renderInternalMarkdown(product, tree)
      : renderCustomerMarkdown(product, tree);

  if (format === "markdown") {
    return markdown;
  }

  return markdownToHtml(markdown);
}

module.exports = {
  generateDocBody
};
