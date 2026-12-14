import { useEffect, useMemo } from "react";

import type { Session } from "../types/session";
import {
  startSessionTimingClock,
  useSessionTimingStore,
} from "../stores/useSessionTimingStore";

export function useSessionTiming(sessions: Session[]) {
  const now = useSessionTimingStore((state) => state.now);
  const billing = useSessionTimingStore((state) => state.billing);

  const sessionKey = useMemo(
    () =>
      sessions
        .map((session) =>
          [
            session.id,
            session.status,
            session.startedAt,
            session.updatedAt,
            session.totalPausedSeconds,
            session.rateSnapshot,
            session.gracePeriodSnapshot,
            session.durationMinutes,
            session.notes,
          ].join(":"),
        )
        .join("|"),
    [sessions],
  );

  useEffect(() => {
    return startSessionTimingClock();
  }, []);

  useEffect(() => {
    useSessionTimingStore.getState().syncSessions(sessions);
    // sessionKey represents all fields affecting timing or billing.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionKey]);

  return { now, billing };
}
