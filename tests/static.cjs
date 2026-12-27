const { once } = require('node:events');
const { createServer } = require('node:http');
const path = require('node:path');
const sirv = require('sirv');

// Use an ephemeral port for tests so they never depend on another checkout.
async function serve(port = 0) {
  const files = sirv(path.join(__dirname, '..'), { dev: true });
  const server = createServer((req, res) => {
    // Keep repository metadata and tooling out of the preview.
    const pathname = req.url.split('?')[0];
    if (/\/\.|\\|%2e|%5c|^\/(node_modules\/|tests\/|package)/i.test(pathname)) {
      res.writeHead(404).end();
      return;
    }
    files(req, res);
  });
  server.listen(port, '127.0.0.1');
  await once(server, 'listening');
  return { server, url: `http://127.0.0.1:${server.address().port}/` };
}

if (require.main === module) {
  serve(8765).then(({ url }) => console.log(`Lexico  ${url}`));
}

module.exports = serve;
