import { z } from 'zod';
import { insertConversationSchema, insertMessageSchema, conversations, messages } from './schema';

// ============================================
// SHARED ERROR SCHEMAS
// ============================================
export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

// ============================================
// API CONTRACT
// ============================================
export const api = {
  // File System Operations
  files: {
    tree: {
      method: 'GET' as const,
      path: '/api/files/tree',
      responses: {
        200: z.custom<{ name: string; path: string; type: 'file' | 'directory'; children?: any[] }[]>(), 
      },
    },
    read: {
      method: 'GET' as const,
      path: '/api/files/content', // Query param: ?path=...
      input: z.object({ path: z.string() }),
      responses: {
        200: z.object({ path: z.string(), content: z.string() }),
        404: errorSchemas.notFound,
      },
    },
    save: {
      method: 'POST' as const,
      path: '/api/files/save',
      input: z.object({ path: z.string(), content: z.string() }),
      responses: {
        200: z.object({ success: z.boolean() }),
        500: errorSchemas.internal,
      },
    },
  },

  // Terminal Operations
  terminal: {
    execute: {
      method: 'POST' as const,
      path: '/api/terminal/execute',
      input: z.object({ command: z.string(), cwd: z.string().optional() }),
      responses: {
        200: z.object({ output: z.string(), error: z.string().optional() }),
      },
    },
  },

  // AI / Chat Operations
  chat: {
    send: {
      method: 'POST' as const,
      path: '/api/chat',
      input: z.object({ 
        message: z.string(), 
        conversationId: z.number().optional(),
        model: z.string().optional().default('dolphin-llama3')
      }),
      responses: {
        200: z.object({ response: z.string(), conversationId: z.number() }),
        500: errorSchemas.internal,
      },
    },
    history: {
      method: 'GET' as const,
      path: '/api/chat/:id',
      responses: {
        200: z.object({
          conversation: z.custom<typeof conversations.$inferSelect>(),
          messages: z.array(z.custom<typeof messages.$inferSelect>()),
        }),
        404: errorSchemas.notFound,
      },
    },
    list: {
      method: 'GET' as const,
      path: '/api/chat',
      responses: {
        200: z.array(z.custom<typeof conversations.$inferSelect>()),
      }
    }
  },
};

// ============================================
// HELPER
// ============================================
export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
