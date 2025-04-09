import { GameLog } from "./types";


interface GameLogMetadata {
  coordinates?: {
    start?: { row: number; col: number };
    end?: { row: number; col: number };
  };
  score?: number;
  warningType?: "YELLOW" | "RED";
  message: string;
}

export const addGameLog = (
  currentLogs: GameLog[],
  action: GameLog["action"],
  player: number,
  details: GameLog["details"]
): GameLog[] => {
  const newLog: GameLog = {
    timestamp: new Date().toISOString(),
    action,
    player,
    details,
  };
  return [...currentLogs, newLog];
};

export const exportGameLogs = (logs: GameLog[]) => {
  const content = logs
    .map((log) => {
      const timestamp = new Date(log.timestamp).toLocaleString();
      return `[${timestamp}] Player ${log.player} - ${log.action}: ${log.details.message}`;
    })
    .join("\n");

  const blob = new Blob([content], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `game-logs-${new Date().toISOString()}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};