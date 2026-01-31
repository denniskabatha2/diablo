import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import * as fs from "fs/promises";
import * as path from "path";
import { exec } from "child_process";
import util from "util";

const execAsync = util.promisify(exec);

// Workspace setup
const WORKSPACE_ROOT = path.resolve(process.cwd(), "workspace");

// Ensure workspace exists
async function ensureWorkspace() {
  try {
    await fs.mkdir(WORKSPACE_ROOT, { recursive: true });
    // Create a demo file
    await fs.writeFile(path.join(WORKSPACE_ROOT, "welcome.txt"), "Welcome to FanakaLabs!\nThis is your workspace.");
  } catch (err) {
    console.error("Failed to create workspace:", err);
  }
}

// Helper to safely resolve paths
function resolveSafePath(userPath: string): string | null {
  const resolved = path.resolve(WORKSPACE_ROOT, userPath.replace(/^\//, ""));
  if (!resolved.startsWith(WORKSPACE_ROOT)) {
    return null; // Path traversal attempt
  }
  return resolved;
}

// Helper to build file tree
async function buildFileTree(dir: string): Promise<any[]> {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const tree = await Promise.all(entries.map(async (entry) => {
    const fullPath = path.join(dir, entry.name);
    const relativePath = path.relative(WORKSPACE_ROOT, fullPath);
    
    if (entry.isDirectory()) {
      return {
        name: entry.name,
        path: relativePath,
        type: 'directory',
        children: await buildFileTree(fullPath)
      };
    } else {
      return {
        name: entry.name,
        path: relativePath,
        type: 'file'
      };
    }
  }));
  return tree.sort((a, b) => {
    if (a.type === b.type) return a.name.localeCompare(b.name);
    return a.type === 'directory' ? -1 : 1;
  });
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  await ensureWorkspace();

  // === Files API ===
  app.get(api.files.tree.path, async (_req, res) => {
    try {
      const tree = await buildFileTree(WORKSPACE_ROOT);
      res.json(tree);
    } catch (err) {
      res.status(500).json({ message: "Failed to read workspace" });
    }
  });

  app.get(api.files.read.path, async (req, res) => {
    const filePath = req.query.path as string;
    if (!filePath) return res.status(400).json({ message: "Path required" });

    const safePath = resolveSafePath(filePath);
    if (!safePath) return res.status(403).json({ message: "Access denied" });

    try {
      const content = await fs.readFile(safePath, "utf-8");
      res.json({ path: filePath, content });
    } catch (err) {
      res.status(404).json({ message: "File not found" });
    }
  });

  app.post(api.files.save.path, async (req, res) => {
    try {
      const { path: filePath, content } = api.files.save.input.parse(req.body);
      const safePath = resolveSafePath(filePath);
      if (!safePath) return res.status(403).json({ message: "Access denied" });

      await fs.writeFile(safePath, content);
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ message: "Failed to save file" });
    }
  });

  // === Terminal API ===
  app.post(api.terminal.execute.path, async (req, res) => {
    try {
      const { command, cwd } = api.terminal.execute.input.parse(req.body);
      
      // Default to workspace root if no CWD or invalid CWD
      let safeCwd = WORKSPACE_ROOT;
      if (cwd) {
        const resolved = resolveSafePath(cwd);
        if (resolved) safeCwd = resolved;
      }

      // Execute command
      // Note: In a real "local" environment, this runs on the host.
      // In Replit, this runs in the container.
      const { stdout, stderr } = await execAsync(command, { cwd: safeCwd });
      res.json({ output: stdout || stderr, error: stderr });
    } catch (err: any) {
      res.json({ output: "", error: err.message });
    }
  });

  // === AI Chat API (Ollama Bridge) ===
  app.post(api.chat.send.path, async (req, res) => {
    try {
      const { message, conversationId, model } = api.chat.send.input.parse(req.body);
      
      let convId = conversationId;
      if (!convId) {
        const conv = await storage.createConversation(message.substring(0, 30) + "...");
        convId = conv.id;
      }

      // Save user message
      await storage.addMessage(convId, 'user', message);

      // Get history for context
      const history = await storage.getMessages(convId);
      const promptContext = history.map(m => `${m.role}: ${m.content}`).join('\n');

      // Call Ollama
      // We try localhost:11434. If running in Replit, this might fail unless tunnelled.
      // If user exports this code, it works locally.
      let aiResponse = "";
      try {
        const response = await fetch("http://127.0.0.1:11434/api/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            model: model || "dolphin-llama3",
            prompt: `You are FanakaLabs System Architect. Context:\n${promptContext}\nUser: ${message}\nAssistant:`,
            stream: false
          })
        });

        if (!response.ok) {
          throw new Error(`Ollama API error: ${response.status}`);
        }

        const data: any = await response.json();
        aiResponse = data.response;
      } catch (err) {
        console.error("Ollama connection failed:", err);
        aiResponse = "Error: Could not connect to local Ollama instance at http://127.0.0.1:11434. Please ensure Ollama is running locally. \n\n(Note: If you are viewing this on Replit, I cannot access your home computer's localhost without a tunnel. This code is designed to be downloaded and run locally.)";
      }

      // Save AI response
      await storage.addMessage(convId, 'assistant', aiResponse);

      res.json({ response: aiResponse, conversationId: convId });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get(api.chat.list.path, async (_req, res) => {
    const chats = await storage.getConversations();
    res.json(chats);
  });

  app.get(api.chat.history.path, async (req, res) => {
    const id = parseInt(req.params.id);
    const conversation = await storage.getConversation(id);
    if (!conversation) return res.status(404).json({ message: "Chat not found" });
    
    const messages = await storage.getMessages(id);
    res.json({ conversation, messages });
  });

  // Seed a welcome conversation if none exist
  try {
    const existing = await storage.getConversations();
    if (existing.length === 0) {
      const conv = await storage.createConversation("Welcome to FanakaLabs");
      await storage.addMessage(conv.id, "assistant", "Welcome to FanakaLabs! I am your local System Architect. I can help you plan your project, write code, and execute terminal commands.\n\nTo get started, try asking me to create a file or explain the project structure.");
      console.log("Seeded welcome conversation");
    }
  } catch (err) {
    console.error("Failed to seed database:", err);
  }

  return httpServer;
}
