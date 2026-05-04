const fs = require("fs");
const path = require("path");

const IGNORE_DIRS = ["node_modules", ".git", "dist", "build", ".next", "assets", "public"];
const IGNORE_FILES = ["package-lock.json", "yarn.lock", ".env", ".gitignore", "dump.js", "codebase_report.md", "project_report.md"];

function getTree(dir, prefix = "") {
  let output = "";
  const files = fs.readdirSync(dir);
  files.forEach((file, index) => {
    if (IGNORE_DIRS.includes(file) || IGNORE_FILES.includes(file)) return;
    
    const isLast = index === files.length - 1;
    const fullPath = path.join(dir, file);
    const stats = fs.statSync(fullPath);
    
    output += prefix + (isLast ? "+-- " : "+-- ") + file + "\n";
    
    if (stats.isDirectory()) {
      output += getTree(fullPath, prefix + (isLast ? "    " : "¦   "));
    }
  });
  return output;
}

function getContents(dir) {
  let output = "";
  const files = fs.readdirSync(dir);
  files.forEach((file) => {
    if (IGNORE_DIRS.includes(file) || IGNORE_FILES.includes(file)) return;
    
    const fullPath = path.join(dir, file);
    const stats = fs.statSync(fullPath);
    
    if (stats.isDirectory()) {
      output += getContents(fullPath);
    } else {
      const ext = path.extname(file).substring(1);
      const content = fs.readFileSync(fullPath, "utf-8");
      output += `\n### File: ${fullPath.replace(/\\/g, "/")}\n\n\`\`\`${ext}\n${content}\n\`\`\`\n`;
    }
  });
  return output;
}

const root = process.cwd();
let report = "# Codebase Directory Structure\n\n```\n" + getTree(root) + "```\n\n";
report += "# File Contents\n" + getContents(root);

fs.writeFileSync("codebase_report.md", report);
console.log("Report generated at codebase_report.md");

