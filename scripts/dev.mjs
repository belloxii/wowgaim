import { spawn } from "node:child_process";

const isWindows = process.platform === "win32";
const npm = isWindows ? "npm.cmd" : "npm";

function run(command, args, label) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { stdio: "inherit", shell: isWindows });
    child.once("error", reject);
    child.once("exit", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`${label} exited with code ${code ?? "unknown"}`));
    });
  });
}

try {
  await run(process.execPath, ["scripts/setup-env.mjs"], "Environment setup");
  await run("docker", ["compose", "-f", "infra/docker-compose.yml", "up", "-d", "postgres"], "PostgreSQL startup");
  await run(process.execPath, ["scripts/wait-for-db.mjs"], "Database readiness check");
  await run(npm, ["run", "db:migrate"], "Database migrations");
  await run(npm, ["run", "dev:stack"], "WOWgAIm development servers");
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
