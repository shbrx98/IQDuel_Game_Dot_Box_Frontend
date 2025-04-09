export interface GameLog {
  timestamp: string;
  action: 'MOVE' | 'COMPLETE_BOX' | 'WARNING' | 'TIMER_END' | 'GAME_END';
  player: number;
  details: {
    coordinates?: {
      start?: { row: number; col: number };
      end?: { row: number; col: number };
    };
    score?: number;
    warningType?: 'YELLOW' | 'RED';
    message: string;
  };
}


// types.ts
interface Coordinates {
  row: number;
  col: number;
}

interface Line {
  start: Coordinates;
  end: Coordinates;
  player: PlayerNumber;
}

interface Box {
  topLeft: Coordinates;
  player: PlayerNumber;
  id: string;
}



export interface StoredGameState {
  lines: Line[];
  boxes: Box[];
  scores: {
    player1: number;
    player2: number;
  };
  playerNames: {
    player1: string;
    player2: string;
  };
  timestamp: number;
  version: string;
}





interface Warnings {
  yellow: number;
  red: number;
}

interface GameState {
  lines: Line[];
  boxes: Box[];
  currentPlayer: number;
  scores: {
    player1: number;
    player2: number;
  };
  warnings: {
    player1: Warnings;
    player2: Warnings;
  };
  gameStatus: "active" | "ended";
  winner: number | null;
  isPaused: boolean;
  isSettingsOpen: boolean;
  warningModal: {
    isOpen: boolean;
    message: string;
  };
  timeLeft: number;
  soundEnabled: boolean;
  showHint: boolean;
  gameLogs: any[]; // You might want to define a more specific type for logs
  playerNames: {
    player1: string;
    player2: string;
  };
  actionModal: {
    isOpen: boolean;
    message: string;
  };
  showIntro: boolean;
  
}

type PlayerNumber = 1 | 2;
type PlayerKey = `player${PlayerNumber}`;

interface Scores {
  player1: number;
  player2: number;
}

// Update your GameState interface to use these types


// Add a type helper function
function getPlayerKey(number: PlayerNumber): PlayerKey {
  return `player${number}`;
}

export type { GameState, Coordinates, Line, Box, PlayerNumber, PlayerKey };
export { getPlayerKey };