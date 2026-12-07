import { create } from "zustand";

import type { Session, SessionBilling } from "../types/session";
import { calculateSessionAmount } from "../utils/billing";

export type SessionTiming = SessionBilling;

function secondsBetween(startedAt: string, endedAt: number | string): number {
  const end = typeof endedAt === "number" ? endedAt : new Date(endedAt).getTime();
  const start = new Date(startedAt).getTime();

  return Number.isNaN(start) || Number.isNaN(end)
    ? 0
    : Math.max(0, Math.floor((end - start) / 1000));
}

export function getSessionTiming(
  session: Session,
  now: number,
): SessionTiming {
  // A paused session's updatedAt is set in the same transaction as its pause
  // record, so it is the precise, persisted point at which its timer freezes.
  const endsAt = session.status === "paused" ? session.updatedAt : now;
  const elapsedSeconds = secondsBetween(session.startedAt, endsAt);
  const pausedSeconds = Math.max(0, session.totalPausedSeconds);
  const billableSeconds = Math.max(0, elapsedSeconds - pausedSeconds);

  return {
    elapsedSeconds,
    pausedSeconds,
    billableSeconds,
    totalAmount: calculateSessionAmount(
      session.rateSnapshot,
      elapsedSeconds,
      pausedSeconds,
    ),
  };
}

type SessionTimingState = {
  now: number;
  billing: Record<string, SessionTiming>;
  sessions: Session[];
  syncSessions: (sessions: Session[]) => void;
  tick: () => void;
};

function buildBilling(sessions: Session[], now: number) {
  return Object.fromEntries(
    sessions.map((session) => [session.id, getSessionTiming(session, now)]),
  ) as Record<string, SessionTiming>;
}

function sessionsMatch(current: Session[], next: Session[]): boolean {
  return (
    current.length === next.length &&
    current.every((session, index) => {
      const candidate = next[index];

      return (
        session.id === candidate.id &&
        session.status === candidate.status &&
        session.startedAt === candidate.startedAt &&
        session.updatedAt === candidate.updatedAt &&
        session.totalPausedSeconds === candidate.totalPausedSeconds &&
        session.rateSnapshot === candidate.rateSnapshot &&
        session.notes === candidate.notes
      );
    })
  );
}

export const useSessionTimingStore = create<SessionTimingState>((set, get) => ({
  now: Date.now(),
  billing: {},
  sessions: [],
  syncSessions: (sessions) => {
    if (sessionsMatch(get().sessions, sessions)) {
      return;
    }

    const now = Date.now();
    set({ sessions, now, billing: buildBilling(sessions, now) });
  },
  tick: () => {
    const now = Date.now();
    set({ now, billing: buildBilling(get().sessions, now) });
  },
}));

let clock: ReturnType<typeof setInterval> | null = null;
let subscribers = 0;

export function startSessionTimingClock(): () => void {
  subscribers += 1;

  if (!clock) {
    clock = setInterval(() => useSessionTimingStore.getState().tick(), 1000);
  }

  return () => {
    subscribers -= 1;

    if (subscribers === 0 && clock) {
      clearInterval(clock);
      clock = null;
    }
  };
}
