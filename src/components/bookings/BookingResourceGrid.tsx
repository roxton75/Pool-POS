import { ScrollView, StyleSheet, View } from "react-native";

import { ThemedText } from "../shared";
import { spacing } from "../../theme";

import BookingResourceCardSkeleton from "./BookingResourceCardSkeleton";
import BookingResourceCard, {
  BOOKING_RESOURCE_CARD_HEIGHT,
} from "./BookingResourceCard";
import type { BookingResource, Session, BillingSnapshot } from "./types";

type Props = {
  resources: BookingResource[];
  sessions: Session[];
  billing: Record<string, BillingSnapshot>;
  loading: boolean;
  now: number;
  onResourcePress: (resource: BookingResource) => void;
  onLayout?: (e: { nativeEvent: { layout: { x: number; y: number; width: number; height: number } } }) => void;
};

export default function BookingResourceGrid({
  resources,
  sessions,
  billing,
  loading,
  now,
  onResourcePress,
  onLayout,
}: Props) {
  const activeByResource = new Map(
    sessions.map((session) => [session.resourceId, session]),
  );

  return (
    <View style={styles.container} onLayout={onLayout}>
      <View style={styles.header}>
        <View style={styles.heading}>
          <ThemedText variant="heading2">Resources</ThemedText>
          <ThemedText variant="caption" color="secondary">
            Live availability and session billing.
          </ThemedText>
        </View>

        <ThemedText variant="caption" color="secondary">
          {loading ? "Loading..." : `${resources.length} resources`}
        </ThemedText>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.carouselViewport}
        contentContainerStyle={styles.carousel}
      >
        {loading
          ? Array.from({ length: 5 }).map((_, index) => (
              <BookingResourceCardSkeleton key={`skeleton-${index}`} />
            ))
          : resources.map((resource) => {
              const session = activeByResource.get(resource.id);

              return (
                <BookingResourceCard
                  key={resource.id}
                  resource={resource}
                  session={session}
                  billing={session ? billing[session.id] : undefined}
                  now={now}
                  onPress={() => onResourcePress(resource)}
                />
              );
            })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.md,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: spacing.md,
  },
  heading: {
    flex: 1,
    gap: spacing.xxs,
  },
  carouselViewport: {
    // A horizontal ScrollView defaults to flexGrow: 1. In the vertical
    // workspace that would consume the remaining screen height below the cards.
    flexGrow: 0,
    flexShrink: 0,
    height: BOOKING_RESOURCE_CARD_HEIGHT + spacing.xs,
  },
  carousel: {
    gap: spacing.md,
    paddingBottom: spacing.xs,
  },
});
