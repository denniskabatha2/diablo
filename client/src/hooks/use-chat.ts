import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";

export function useChatHistory(conversationId: number | null) {
  return useQuery({
    queryKey: [api.chat.history.path, conversationId],
    queryFn: async () => {
      if (!conversationId) return null;
      const url = buildUrl(api.chat.history.path, { id: conversationId });
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch chat history");
      return api.chat.history.responses[200].parse(await res.json());
    },
    enabled: !!conversationId,
  });
}

export function useChatConversations() {
  return useQuery({
    queryKey: [api.chat.list.path],
    queryFn: async () => {
      const res = await fetch(api.chat.list.path);
      if (!res.ok) throw new Error("Failed to fetch conversations");
      return api.chat.list.responses[200].parse(await res.json());
    },
  });
}

export function useSendMessage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ message, conversationId, model }: { message: string; conversationId?: number; model?: string }) => {
      const res = await fetch(api.chat.send.path, {
        method: api.chat.send.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, conversationId, model }),
      });
      if (!res.ok) throw new Error("Failed to send message");
      return api.chat.send.responses[200].parse(await res.json());
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [api.chat.history.path, data.conversationId] });
      queryClient.invalidateQueries({ queryKey: [api.chat.list.path] });
    },
  });
}
