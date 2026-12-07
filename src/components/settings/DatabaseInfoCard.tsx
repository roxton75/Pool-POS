import React, { useCallback } from "react";
import { Alert, StyleSheet, View } from "react-native";
import { Share } from "react-native";
import { useDatabase } from "../../database";
import { ThemedButton, ThemedCard, ThemedText } from "../shared";
import { spacing, useTheme } from "../../theme";
import {
  Download,
  Upload,
  Database,
  RefreshCw,
  CheckCircle2,
} from "lucide-react-native";

export default function DatabaseInfoCard() {
  const db = useDatabase();
  const { colors } = useTheme();
  const [exporting, setExporting] = React.useState(false);
  const [importing, setImporting] = React.useState(false);
  const [status, setStatus] = React.useState<string | null>(null);

  const exportDatabase = useCallback(async () => {
    setExporting(true);
    setStatus(null);
    try {
      // Get database file path and share it
      // @ts-ignore - expo-sqlite database has databasePath property
      const uri = "file://" + (db.databasePath || "");
      if (uri) {
        await Share.share({ url: uri, title: "Q-Zone Database Backup" });
        setStatus("Database exported successfully.");
      } else {
        setStatus("Could not locate database file.");
      }
    } catch (error) {
      console.error("[DatabaseInfoCard] Export failed", error);
      setStatus("Export failed. Check permissions.");
    } finally {
      setExporting(false);
    }
  }, [db]);

  const exportAsJSON = useCallback(async () => {
    setExporting(true);
    setStatus(null);
    try {
      // Export all tables as JSON
      const tables = ["resources", "customers", "sessions", "session_pauses", "waitlist", "settings", "food_categories", "food_items", "bills", "bill_items"];
      const data: Record<string, unknown[]> = {};

      for (const table of tables) {
        const rows = await db.getAllAsync(`SELECT * FROM ${table}`);
        data[table] = rows;
      }

      const json = JSON.stringify(data, null, 2);
      await Share.share({
        title: "Q-Zone Data Export",
        message: "Q-Zone database export",
        url: "data:text/json;charset=utf-8," + encodeURIComponent(json)
      });
      setStatus("Data exported as JSON.");
    } catch (error) {
      console.error("[DatabaseInfoCard] JSON export failed", error);
      setStatus("JSON export failed.");
    } finally {
      setExporting(false);
    }
  }, [db]);

  const handleImport = useCallback(async () => {
    // In a real app, this would use a document picker
    Alert.alert(
      "Import Database",
      "Import functionality requires a file picker. For now, replace qzone.db in the app's documents directory and restart the app.",
      [{ text: "OK" }]
    );
  }, []);

  const vacuumDatabase = useCallback(async () => {
    setStatus("Optimizing database...");
    try {
      await db.execAsync("VACUUM");
      await db.execAsync("ANALYZE");
      setStatus("Database optimized successfully.");
    } catch (error) {
      console.error("[DatabaseInfoCard] Vacuum failed", error);
      setStatus("Optimization failed.");
    }
  }, [db]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Database size={24} color={colors.accent} />
        <ThemedText variant="subtitle">Data & Backup</ThemedText>
      </View>

      <ThemedText color="secondary" variant="bodySmall" style={styles.description}>
        Q-Zone uses a local SQLite database (qzone.db). Export for backup, import to restore, or optimize storage.
      </ThemedText>

      <View style={styles.section}>
        <ThemedText variant="label">Export & Backup</ThemedText>
        <View style={styles.buttonRow}>
          <ThemedButton
            title="Export Database File"
            leftIcon={<Download size={16} />}
            variant="secondary"
            size="sm"
            onPress={exportDatabase}
            disabled={exporting}
          />
          <ThemedButton
            title="Export as JSON"
            leftIcon={<Download size={16} />}
            variant="ghost"
            size="sm"
            onPress={exportAsJSON}
            disabled={exporting}
          />
        </View>
      </View>

      <View style={styles.section}>
        <ThemedText variant="label">Import & Restore</ThemedText>
        <View style={styles.buttonRow}>
          <ThemedButton
            title="Import Database"
            leftIcon={<Upload size={16} />}
            variant="secondary"
            size="sm"
            onPress={handleImport}
            disabled={importing}
          />
        </View>
        <ThemedText color="secondary" variant="caption" style={styles.importNote}>
          Place qzone.db in app Documents folder and restart to restore.
        </ThemedText>
      </View>

      <View style={styles.section}>
        <ThemedText variant="label">Maintenance</ThemedText>
        <View style={styles.buttonRow}>
          <ThemedButton
            title="Optimize (VACUUM)"
            leftIcon={<RefreshCw size={16} />}
            variant="ghost"
            size="sm"
            onPress={vacuumDatabase}
            disabled={exporting || importing}
          />
        </View>
      </View>

      {status && (
        <View style={[styles.status, { backgroundColor: colors.surfaceSecondary }]}>
          <CheckCircle2 size={16} color={colors.sage} />
          <ThemedText variant="bodySmall">{status}</ThemedText>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.lg },
  header: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  description: { lineHeight: 20 },
  section: { gap: spacing.sm },
  buttonRow: { flexDirection: "row", gap: spacing.sm, flexWrap: "wrap" },
  importNote: { marginTop: spacing.xs },
  status: { flexDirection: "row", alignItems: "center", gap: spacing.sm, padding: spacing.sm, borderRadius: spacing.sm, marginTop: spacing.sm },
});
