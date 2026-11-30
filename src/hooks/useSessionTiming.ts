import { useEffect } from "react";

import type { Session } from "../types/session";
import {
  startSessionTimingClock,
  useSessionTimingStore,
} from "../stores/useSessionTimingStore";

export function useSessionTiming(sessions: Session[]) {
  const now = useSessionTimingStore((state) => state.now);
  const billing = useSessionTimingStore((state) => state.billing);
  const sessionKey = sessions
    .map(
      (session) =>
        `${session.id}:${session.status}:${session.startedAt}:${session.updatedAt}:${session.totalPausedSeconds}:${session.rateSnapshot}`,
    )
    .join("|");

  useEffect(() => {
    const stopClock = startSessionTimingClock();

    return stopClock;
  }, []);

  useEffect(() => {
    useSessionTimingStore.getState().syncSessions(sessions);
    // sessionKey contains every field that affects timing or billing.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionKey]);

  return { now, billing };
}
