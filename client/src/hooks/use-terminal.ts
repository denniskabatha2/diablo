import { useMutation } from "@tanstack/react-query";
import { api } from "@shared/routes";

export function useExecuteCommand() {
  return useMutation({
    mutationFn: async ({ command, cwd }: { command: string; cwd?: string }) => {
      const res = await fetch(api.terminal.execute.path, {
        method: api.terminal.execute.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ command, cwd }),
      });
      if (!res.ok) throw new Error("Failed to execute command");
      return api.terminal.execute.responses[200].parse(await res.json());
    },
  });
}
