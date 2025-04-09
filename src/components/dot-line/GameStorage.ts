// GameStorage.ts
import { StoredGameState } from '../types';

export class GameStorage {
  private readonly storageKey: string;
  private readonly logger: (message: string, data?: any) => void;

  constructor(gameId: string) {
    this.storageKey = `dots_game_${gameId}`;
    this.logger = (message: string, data?: any) => {
      console.log(`[GameStorage][${new Date().toISOString()}] ${message}`, data || '');
    };
    this.logger('Initialized storage with key:', this.storageKey);
  }

  saveState(state: Omit<StoredGameState, 'version' | 'timestamp'>): void {
    try {
      const dataToStore: StoredGameState = {
        ...state,
        timestamp: Date.now(),
        version: '1.1'
      };
      localStorage.setItem(this.storageKey, JSON.stringify(dataToStore));
      this.logger('State saved successfully', { key: this.storageKey });
    } catch (error) {
      this.logger('Error saving state:', error);
    }
  }

  loadState(): StoredGameState | null {
    try {
      const savedData = localStorage.getItem(this.storageKey);
      if (!savedData) {
        this.logger('No saved state found');
        return null;
      }
  
      const parsedData = JSON.parse(savedData);
      
      if (this.isValidGameState(parsedData)) {
        return parsedData;
      }
      
      this.logger('Invalid state structure, clearing');
      this.clearState();
      return null;
    } catch (error) {
      this.logger('Error loading state:', error);
      return null;
    }
  }

  clearState(): void {
    localStorage.removeItem(this.storageKey);
    this.logger('State cleared');
  }

  private isValidGameState(state: any): state is StoredGameState {
    return (
      state &&
      Array.isArray(state.lines) &&
      Array.isArray(state.boxes) &&
      typeof state.scores === 'object' &&
      typeof state.scores.player1 === 'number' &&
      typeof state.scores.player2 === 'number' &&
      typeof state.playerNames === 'object' &&
      typeof state.timestamp === 'number' &&
      typeof state.version === 'string'
    );
  }
}