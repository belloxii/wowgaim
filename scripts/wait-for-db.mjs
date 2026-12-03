import net from "node:net";

const host = process.env.DB_HOST ?? "127.0.0.1";
const port = Number(process.env.DB_PORT ?? 5433);
const timeoutMs = 60_000;
const startedAt = Date.now();

function canConnect() {
  return new Promise((resolve) => {
    const socket = net.createConnection({ host, port });
    socket.setTimeout(1_000);
    socket.once("connect", () => {
      socket.destroy();
      resolve(true);
    });
    socket.once("error", () => resolve(false));
    socket.once("timeout", () => {
      socket.destroy();
      resolve(false);
    });
  });
}

while (Date.now() - startedAt < timeoutMs) {
  if (await canConnect()) {
    console.log(`PostgreSQL is accepting connections at ${host}:${port}`);
    process.exit(0);
  }
  await new Promise((resolve) => setTimeout(resolve, 1_000));
}

console.error(`PostgreSQL did not become available at ${host}:${port} within 60 seconds.`);
process.exit(1);
