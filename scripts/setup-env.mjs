import { copyFile, access } from "node:fs/promises";
import { resolve } from "node:path";

const root = process.cwd();
const files = [
  ["backend/.env.example", "backend/.env"],
  ["frontend/.env.example", "frontend/.env.local"],
];

for (const [source, target] of files) {
  const sourcePath = resolve(root, source);
  const targetPath = resolve(root, target);

  try {
    await access(targetPath);
    console.log(`Keeping existing ${target}`);
  } catch {
    await copyFile(sourcePath, targetPath);
    console.log(`Created ${target} from ${source}`);
  }
}

console.log("Local environment files are ready.");
