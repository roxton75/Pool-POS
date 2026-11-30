// import { asc, inArray, desc } from "drizzle-orm";
// import { useLiveQuery } from "drizzle-orm/expo-sqlite";
// import { useDrizzle } from "../database";
// import { resources, sessions } from "../database/schema";

// export function useLiveBookingResources() {
//   const db = useDrizzle();
//   return useLiveQuery(
//     db.select().from(resources).orderBy(asc(resources.displayOrder)),
//   );
// }

// export function useLiveActiveSessions() {
//   const db = useDrizzle();
//   return useLiveQuery(
//     db
//       .select()
//       .from(sessions)
//       .where(inArray(sessions.status, ["active", "paused"]))
//       .orderBy(asc(sessions.startedAt)),
//   );
// }

// // Add alongside your existing live-query hooks.
// export function useLiveAllSessions() {
//   const db = useDrizzle();

//   return useLiveQuery(
//     db.select().from(sessions).orderBy(desc(sessions.startedAt)),
//   );
// }

import { useEffect } from "react";
import { asc, desc, inArray } from "drizzle-orm";
import { useLiveQuery } from "drizzle-orm/expo-sqlite";

import { useDrizzle } from "../database";
import { resources, sessions } from "../database/schema";

type ResourceRow = typeof resources.$inferSelect;
type SessionRow = typeof sessions.$inferSelect;

let cachedResources: ResourceRow[] | undefined;
let cachedActiveSessions: SessionRow[] | undefined;
let cachedAllSessions: SessionRow[] | undefined;

export function useLiveBookingResources() {
  const db = useDrizzle();

  const query = useLiveQuery(
    db.select().from(resources).orderBy(asc(resources.displayOrder)),
  );

  useEffect(() => {
    if (query.updatedAt !== undefined) {
      cachedResources = query.data;
    }
  }, [query.data, query.updatedAt]);

  return {
    ...query,
    data: query.updatedAt !== undefined ? query.data : cachedResources,
  };
}

export function useLiveActiveSessions() {
  const db = useDrizzle();

  const query = useLiveQuery(
    db
      .select()
      .from(sessions)
      .where(inArray(sessions.status, ["active", "paused"]))
      .orderBy(asc(sessions.startedAt)),
  );

  useEffect(() => {
    if (query.updatedAt !== undefined) {
      cachedActiveSessions = query.data;
    }
  }, [query.data, query.updatedAt]);

  return {
    ...query,
    data: query.updatedAt !== undefined ? query.data : cachedActiveSessions,
  };
}

export function useLiveAllSessions() {
  const db = useDrizzle();

  const query = useLiveQuery(
    db.select().from(sessions).orderBy(desc(sessions.startedAt)),
  );

  useEffect(() => {
    if (query.updatedAt !== undefined) {
      cachedAllSessions = query.data;
    }
  }, [query.data, query.updatedAt]);

  return {
    ...query,
    data: query.updatedAt !== undefined ? query.data : cachedAllSessions,
  };
}
