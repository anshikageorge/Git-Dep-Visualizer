import express from "express";
import { createServer as createViteServer } from "vite";
import axios from "axios";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Route: Fetch and parse dependencies
  app.post("/api/dependencies", async (req, res) => {
    const { owner, repo, branch, filePath, token } = req.body;

    if (!owner || !repo || !filePath) {
      return res.status(400).json({ error: "Missing required fields: owner, repo, filePath" });
    }

    try {
      const headers: Record<string, string> = {
        Accept: "application/vnd.github.v3.raw",
        "User-Agent": "DepVisualizer-App",
      };
      if (token) {
        headers.Authorization = `token ${token}`;
      }

      // Fetch file from GitHub API - only add ref if branch is provided
      const url = `https://api.github.com/repos/${owner}/${repo}/contents/${filePath}${branch ? `?ref=${branch}` : ""}`;
      const response = await axios.get(url, { headers });
      const content = response.data;

      let dependencies: string[] = [];

      if (filePath.endsWith("package.json")) {
        try {
          const pkg = typeof content === "string" ? JSON.parse(content) : content;
          const deps = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) };
          dependencies = Object.keys(deps);
        } catch (e) {
          return res.status(400).json({ error: "Failed to parse package.json. Ensure it is valid JSON." });
        }
      } else if (filePath.endsWith("requirements.txt")) {
        const rawContent = typeof content === "string" ? content : JSON.stringify(content);
        const lines = rawContent.split("\n");
        dependencies = lines
          .map((line: string) => line.split("#")[0].trim()) // Remove comments
          .filter((line: string) => line.length > 0) // Remove empty lines
          .map((line: string) => {
            // Extract package name before any version specifier (==, >=, <=, ~=, <, >)
            const match = line.match(/^([a-zA-Z0-9\-_]+)/);
            return match ? match[1] : null;
          })
          .filter((name: string | null) => name !== null) as string[];
      } else {
        return res.status(400).json({ error: "Unsupported file type. Use package.json or requirements.txt" });
      }

      res.json({
        repo: `${owner}/${repo}`,
        branch,
        filePath,
        count: dependencies.length,
        dependencies,
      });
    } catch (error: any) {
      const errorData = error.response?.data;
      console.error("GitHub API Error:", JSON.stringify(errorData || error.message));
      
      const status = error.response?.status || 500;
      let message = "Failed to fetch from GitHub.";
      
      if (status === 403 && error.response?.headers["x-ratelimit-remaining"] === "0") {
        message = "GitHub API rate limit exceeded. Please provide a GitHub Token to continue.";
      } else if (status === 404) {
        message = `Not Found: The file "${filePath}" was not found in ${owner}/${repo}${branch ? ` on branch "${branch}"` : " (default branch)"}. Please check the owner, repo name, branch, and file path.`;
      } else if (errorData?.message) {
        message = errorData.message;
      }
      
      res.status(status).json({ error: message });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
