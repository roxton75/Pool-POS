import React, { useState, createContext, useContext, ReactNode, useRef, useEffect } from "react";
import { Animated, View, Text, StyleSheet, Easing } from "react-native";
import { useTheme } from "../theme";

interface Toast {
  id: string;
  message: string;
  duration?: number;
  type?: "info" | "success" | "error" | "warning";
}

interface ToastContextValue {
  show: (message: string, options?: { duration?: number; type?: "info" | "success" | "error" | "warning" }) => void;
  hide: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast() {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }

  return context;
}

interface ToastProviderProps {
  children: ReactNode;
}

export function ToastProvider({ children }: ToastProviderProps) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const show = (message: string, options?: { duration?: number; type?: "info" | "success" | "error" | "warning" }) => {
    const id = Math.random().toString(36).substring(2, 9);
    const duration = options?.duration ?? 3000;

    const toast: Toast = {
      id,
      message,
      duration,
      type: options?.type ?? "info",
    };

    setToasts((prev) => [...prev, toast]);

    setTimeout(() => {
      hide(id);
    }, duration);
  };

  const hide = (id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  };

  return (
    <ToastContext.Provider value={{ show, hide }}>
      {children}
      <View style={styles.container} pointerEvents="none">
        {toasts.map((toast) => (
          <Toast key={toast.id} toast={toast} onClose={() => hide(toast.id)} />
        ))}
      </View>
    </ToastContext.Provider>
  );
}

function Toast({ toast, onClose }: { toast: Toast; onClose: (id: string) => void }) {
  const { colors } = useTheme();

  const fadeAnim = React.useRef(new Animated.Value(0)).current;
  const slideAnim = React.useRef(new Animated.Value(50)).current;

  React.useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 250,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const fadeOut = () => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 200,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: -50,
        duration: 200,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start(() => {
      // The parent will handle removal
    });
  };

  const backgroundColors = {
    info: "#2196F3",
    success: "#4CAF50",
    error: "#F44336",
    warning: "#FF9800",
  };

  const backgroundColor = toast.type && backgroundColors[toast.type as keyof typeof backgroundColors] ? backgroundColors[toast.type as keyof typeof backgroundColors] : backgroundColors.info;

  return (
    <View style={styles.toastWrapper}>
      <Animated.View
        style={[
          styles.toast,
          {
            backgroundColor,
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          },
        ]}
      >
        <Text style={styles.text} numberOfLines={3}>
          {toast.message}
        </Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    bottom: 100,
    left: 16,
    right: 16,
    zIndex: 9999,
    flexDirection: "column",
    gap: 8,
    alignItems: "flex-end",
    pointerEvents: "none",
  },
  toastWrapper: {
    minWidth: 200,
    maxWidth: "85%",
  },
  toast: {
    minWidth: 200,
    maxWidth: "85%",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
  text: {
    color: "#FFFFFF",
    fontSize: 14,
    fontFamily: "GoogleSans-Medium",
    lineHeight: 20,
  },
});