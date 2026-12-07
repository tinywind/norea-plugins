import { after } from 'node:test';
import { createServer } from 'vite';

let sharedServerPromise = null;

after(async () => {
  const pending = sharedServerPromise;
  sharedServerPromise = null;
  if (pending) {
    const server = await pending;
    await server.close();
  }
});

export async function getSharedViteServer() {
  if (!sharedServerPromise) {
    sharedServerPromise = createServer({
      appType: 'custom',
      logLevel: 'silent',
      server: { middlewareMode: true, watch: null },
    });
  }
  return sharedServerPromise;
}

export async function withPlugin(modulePath, run, options = {}) {
  const { fresh = true } = options;
  const server = await getSharedViteServer();
  const originalFetch = globalThis.fetch;
  if (fresh) {
    const existing = await server.moduleGraph.getModuleByUrl(modulePath);
    if (existing) {
      server.moduleGraph.invalidateModule(existing);
    }
  }
  try {
    const loaded = await server.ssrLoadModule(modulePath);
    return await run(loaded.default, loaded, server);
  } finally {
    globalThis.fetch = originalFetch;
  }
}
