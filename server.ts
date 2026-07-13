import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Body parsers
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Simotel Dynamic CORS-Bypassing Proxy
  app.post("/api/simotel/proxy", async (req, res) => {
    const { url, method, data, username, password, token } = req.body;

    if (!url) {
      return res.status(400).json({ error: "Simotel API URL is required" });
    }

    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };

      if (username && password) {
        const basicAuth = Buffer.from(`${username}:${password}`).toString("base64");
        headers["Authorization"] = `Basic ${basicAuth}`;
      }

      if (token) {
        headers["X-APIKEY"] = token;
        headers["X-API-KEY"] = token;
        headers["token"] = token;
        headers["X-Token"] = token;
        headers["Api-Key"] = token;
        if (!headers["Authorization"]) {
          headers["Authorization"] = `Bearer ${token}`;
        }
      }

      const fetchOptions: RequestInit = {
        method: method || "POST",
        headers,
      };

      if (data && (method || "POST") !== "GET") {
        fetchOptions.body = typeof data === "string" ? data : JSON.stringify(data);
      }

      console.log(`[Simotel Proxy] Forwarding ${method || "POST"} to: ${url}`);
      const response = await fetch(url, fetchOptions);
      const responseText = await response.text();

      let responseData;
      try {
        responseData = JSON.parse(responseText);
      } catch {
        responseData = responseText;
      }

      res.status(response.status).json({
        success: response.ok,
        status: response.status,
        data: responseData,
      });
    } catch (error: any) {
      console.error(`[Simotel Proxy Error]:`, error);
      res.status(500).json({
        success: false,
        error: "Failed to connect to Simotel Server",
        details: error.message || String(error),
      });
    }
  });

  // Health check endpoint
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", time: new Date().toISOString() });
  });

  // Serve static assets or use Vite dev server
  if (process.env.NODE_ENV !== "production") {
    console.log("Loading Vite in development mode...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Serving production build from dist/...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});
