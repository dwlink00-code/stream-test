const http = require("http");

const PORT = process.env.PORT || 3001;

function createObjects() {
  return [
    {
      id: 1,
      bot: true,
      name: "alpha",
      message: "Automated status update",
    },
    {
      id: 2,
      bot: false,
      name: "sara",
      message: "Manual reply from user",
    },
    {
      id: 3,
      bot: true,
      name: "beta",
      message: "Background job completed",
    },
  ];
}

function writeJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
  });
  res.end(JSON.stringify(payload, null, 2));
}

const server = http.createServer((req, res) => {
  if (req.url === "/") {
    return writeJson(res, 200, {
      ok: true,
      endpoints: {
        objects: "/objects",
        stream: "/stream",
      },
      sample: createObjects()[0],
    });
  }

  if (req.url === "/objects") {
    return writeJson(res, 200, createObjects());
  }

  if (req.url === "/stream") {
    res.writeHead(200, {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
      "Access-Control-Allow-Origin": "*",
    });

    res.write(`event: connected\n`);
    res.write(`data: ${JSON.stringify({ ok: true, message: "stream started" })}\n\n`);

    const sendBatch = () => {
      const payload = createObjects();
      res.write(`event: objects\n`);
      res.write(`data: ${JSON.stringify(payload)}\n\n`);
    };

    sendBatch();
    const timer = setInterval(sendBatch, 2000);

    req.on("close", () => {
      clearInterval(timer);
      res.end();
    });

    return;
  }

  writeJson(res, 404, { ok: false, message: "Not found" });
});

server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`JSON endpoint: http://localhost:${PORT}/objects`);
  console.log(`SSE endpoint: http://localhost:${PORT}/stream`);
});
