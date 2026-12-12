import { AppState, AppStateStatus } from "react-native";
import type { SQLiteDatabase } from "expo-sqlite";
import { sessionService } from "./session.service";
import { soundService } from "./sound.service";
import { sessionRepository } from "../repositories/session.repository";
import type { Session } from "../types/session";

interface ActiveTimeout {
  sessionId: string;
  timeoutId: ReturnType<typeof setTimeout>;
  endTime: number;
}

type ToastCallback = (bookingNumber: string, resourceId: string) => void;

export class SessionTimeoutService {
  private timeouts: Map<string, ActiveTimeout> = new Map();
  private appStateSubscription: { remove: () => void } | null = null;
  private isInitialized = false;
  private initializationPromise: Promise<void> | null = null;
  private autoEndPromises = new Map<string, Promise<void>>();
  private reconciliationInterval: ReturnType<typeof setInterval> | null = null;
  private showToastCallback: ToastCallback | null = null;
  private db: SQLiteDatabase | null = null;

  /**
   * Register a callback to show toast notifications
   * This must be called from the UI layer to display toasts
   */
  setShowToastCallback(callback: ToastCallback | null): void {
    this.showToastCallback = callback;
  }

  /**
   * Set the database instance
   * Called from React component after useDatabase() hook
   */
  setDatabase(db: SQLiteDatabase): void {
    this.db = db;
  }

  /**
   * Initialize the service with the database instance
   * Should be called from a React component using useDatabase()
   */
  async initialize(db: SQLiteDatabase): Promise<void> {
    if (this.isInitialized) return;
    if (this.initializationPromise) return this.initializationPromise;

    this.db = db;

    this.initializationPromise = (async () => {
      await this.reconcileExpiredSessions();
      this.setupAppStateListener();
      this.startReconciliationInterval();
      this.isInitialized = true;
    })().finally(() => {
      this.initializationPromise = null;
    });

    return this.initializationPromise;
  }

  private setupAppStateListener(): void {
    const subscription = AppState.addEventListener("change", (state: AppStateStatus) => {
      if (state === "active") {
        this.reconcileExpiredSessions();
      }
    });
    this.appStateSubscription = subscription;
  }

  private startReconciliationInterval(): void {
    // Check every 30 seconds for expired sessions
    this.reconciliationInterval = setInterval(() => {
      this.reconcileExpiredSessions();
    }, 30000);
  }

  private getDatabase(): SQLiteDatabase {
    if (!this.db) {
      throw new Error("SessionTimeoutService not initialized with database");
    }
    return this.db;
  }

  async reconcileExpiredSessions(): Promise<void> {
    const db = this.getDatabase();
    const activeSessions = await sessionRepository.getAll(db, ["active"]);
    const now = Date.now();

    for (const session of activeSessions) {
      // Skip pay-as-you-go sessions (durationMinutes === null or 0)
      if (!session.durationMinutes || session.durationMinutes <= 0) {
        this.clearTimeout(session.id);
        continue;
      }

      // Calculate elapsed time accounting for pauses
      const startedAt = new Date(session.startedAt).getTime();
      const elapsedMs = now - startedAt;
      const elapsedMinutes = elapsedMs / 60000;

      // Get paused time from session data
      const pausedMinutes = (session.totalPausedSeconds ?? 0) / 60;
      const activeMinutes = elapsedMinutes - pausedMinutes;

      if (activeMinutes >= session.durationMinutes) {
        // Session has expired - complete it automatically
        await this.autoEndSession(session);
      } else {
        // Set up or update timeout
        this.scheduleAutoEnd(session);
      }
    }
  }

  scheduleAutoEnd(session: Session): void {
    // Clear existing timeout if any
    this.clearTimeout(session.id);

    if (!session.durationMinutes || session.durationMinutes <= 0) {
      return; // Pay-as-you-go, no auto-end
    }

    // Calculate when the session should end
    const startedAt = new Date(session.startedAt).getTime();
    const pausedSeconds = session.totalPausedSeconds ?? 0;
    const endTime =
      startedAt +
      session.durationMinutes * 60000 +
      pausedSeconds * 1000;
    const delay = endTime - Date.now();

    if (delay <= 0) {
      // Already expired, end immediately
      this.autoEndSession(session);
      return;
    }

    const timeoutId = setTimeout(() => {
      this.autoEndSession(session);
    }, delay);

    this.timeouts.set(session.id, {
      sessionId: session.id,
      timeoutId,
      endTime: Date.now() + delay,
    });
  }

  private clearTimeout(sessionId: string): void {
    const timeout = this.timeouts.get(sessionId);
    if (timeout) {
      clearTimeout(timeout.timeoutId);
      this.timeouts.delete(sessionId);
    }
  }

  private async autoEndSession(session: Session): Promise<void> {
    const inFlight = this.autoEndPromises.get(session.id);
    if (inFlight) return inFlight;

    const autoEnd = this.runAutoEndSession(session);
    this.autoEndPromises.set(session.id, autoEnd);

    try {
      await autoEnd;
    } finally {
      this.autoEndPromises.delete(session.id);
    }
  }

  private async runAutoEndSession(session: Session): Promise<void> {
    const db = this.getDatabase();

    // Double-check session still exists and is active
    const sessionData = await sessionRepository.getById(db, session.id);
    if (!sessionData || sessionData.status !== "active") {
      this.clearTimeout(session.id);
      return;
    }

    // Skip if session has durationMinutes = 0 or null (pay-as-you-go)
    if (!session.durationMinutes || session.durationMinutes <= 0) {
      this.clearTimeout(session.id);
      return;
    }

    try {
      // Use the session service to complete the session
      await sessionService.complete(db, session.id, []);

      // Play auto-end sound
      await soundService.play("session_auto_end");

      // Show auto-end toast via callback
      if (this.showToastCallback) {
        this.showToastCallback(session.bookingNumber, session.resourceId);
      } else {
        console.log(`[SessionTimeout] Session ${session.bookingNumber} (${session.resourceId}) auto-ended`);
      }
    } catch (error) {
      console.error(`[SessionTimeout] Failed to auto-end session ${session.id}:`, error);
    } finally {
      this.clearTimeout(session.id);
    }
  }

  cleanup(): void {
    if (this.appStateSubscription) {
      this.appStateSubscription.remove();
      this.appStateSubscription = null;
    }
    if (this.reconciliationInterval) {
      clearInterval(this.reconciliationInterval);
      this.reconciliationInterval = null;
    }
    for (const [sessionId] of this.timeouts) {
      this.clearTimeout(sessionId);
    }
    this.isInitialized = false;
  }

  // Public method to get active timeouts for debugging
  getActiveTimeouts(): ActiveTimeout[] {
    return Array.from(this.timeouts.values());
  }
}

export const sessionTimeoutService = new SessionTimeoutService();
