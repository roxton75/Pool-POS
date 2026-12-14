import { create } from "zustand";

import type { Session, SessionBilling } from "../types/session";
import { calculateSessionAmount } from "../utils/billing";

export type SessionTiming = SessionBilling;

function secondsBetween(startedAt: string, endedAt: number | string): number {
  const end =
    typeof endedAt === "number" ? endedAt : new Date(endedAt).getTime();

  const start = new Date(startedAt).getTime();

  if (Number.isNaN(start) || Number.isNaN(end)) return 0;

  return Math.max(0, Math.floor((end - start) / 1000));
}

export function getSessionTiming(session: Session, now: number): SessionTiming {
  const endsAt = session.status === "paused" ? session.updatedAt : now;
  const elapsedSeconds = secondsBetween(session.startedAt, endsAt);
  const pausedSeconds = Math.max(0, session.totalPausedSeconds);
  const activeSeconds = Math.max(0, elapsedSeconds - pausedSeconds);

  return {
    elapsedSeconds,
    pausedSeconds,
    billableSeconds: activeSeconds,
    totalAmount: calculateSessionAmount(
      session.rateSnapshot,
      elapsedSeconds,
      pausedSeconds,
      session.gracePeriodSnapshot,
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

function buildBilling(
  sessions: Session[],
  now: number,
): Record<string, SessionTiming> {
  return Object.fromEntries(
    sessions.map((session) => [session.id, getSessionTiming(session, now)]),
  );
}

function sessionsMatch(current: Session[], next: Session[]): boolean {
  if (current.length !== next.length) return false;

  const currentById = new Map(current.map((session) => [session.id, session]));

  return next.every((candidate) => {
    const session = currentById.get(candidate.id);

    return (
      !!session &&
      session.status === candidate.status &&
      session.startedAt === candidate.startedAt &&
      session.updatedAt === candidate.updatedAt &&
      session.totalPausedSeconds === candidate.totalPausedSeconds &&
      session.rateSnapshot === candidate.rateSnapshot &&
      session.gracePeriodSnapshot === candidate.gracePeriodSnapshot &&
      session.durationMinutes === candidate.durationMinutes &&
      session.notes === candidate.notes
    );
  });
}

export const useSessionTimingStore = create<SessionTimingState>((set, get) => ({
  now: Date.now(),
  billing: {},
  sessions: [],

  syncSessions: (sessions) => {
    if (sessionsMatch(get().sessions, sessions)) return;

    const now = Date.now();

    set({
      sessions: [...sessions],
      now,
      billing: buildBilling(sessions, now),
    });
  },

  tick: () => {
    const { sessions } = get();

    // No need to update Zustand if there are no active sessions.
    if (!sessions.some((session) => session.status === "active")) return;

    const now = Date.now();

    set({
      now,
      billing: buildBilling(sessions, now),
    });
  },
}));

let clock: ReturnType<typeof setInterval> | null = null;
let subscribers = 0;

export function startSessionTimingClock(): () => void {
  subscribers += 1;

  if (!clock) {
    clock = setInterval(() => {
      useSessionTimingStore.getState().tick();
    }, 1000);
  }

  let released = false;

  return () => {
    if (released) return;
    released = true;

    subscribers = Math.max(0, subscribers - 1);

    if (subscribers === 0 && clock) {
      clearInterval(clock);
      clock = null;
    }
  };
}
