/* eslint-disable @typescript-eslint/no-redeclare */
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { Animated, Easing, StyleSheet, Text, View } from "react-native";

interface Toast {
  id: string;
  message: string;
  duration?: number;
  type?: "info" | "success" | "error" | "warning";
}

interface ToastContextValue {
  show: (
    message: string,
    options?: {
      duration?: number;
      type?: "info" | "success" | "error" | "warning";
    },
  ) => void;
  hide: (id: string) => void;
}

interface ToastProviderProps {
  children: ReactNode;
}

const ToastContext = createContext<ToastContextValue | null>(null);

// Module-level counter avoids generating random IDs during rendering.
let toastIdCounter = 0;

export function useToast() {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }

  return context;
}

export function ToastProvider({ children }: ToastProviderProps) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const hide = useCallback((id: string) => {
    setToasts((previous) => previous.filter((toast) => toast.id !== id));
  }, []);

  const show = useCallback(
    (
      message: string,
      options?: {
        duration?: number;
        type?: "info" | "success" | "error" | "warning";
      },
    ) => {
      const id = `toast-${++toastIdCounter}`;

      const toast: Toast = {
        id,
        message,
        duration: options?.duration ?? 3000,
        type: options?.type ?? "info",
      };

      setToasts((previous) => [...previous, toast]);
    },
    [],
  );

  return (
    <ToastContext.Provider value={{ show, hide }}>
      {children}

      <View style={styles.container} pointerEvents="none">
        {toasts.map((toast) => (
          <Toast key={toast.id} toast={toast} onClose={hide} />
        ))}
      </View>
    </ToastContext.Provider>
  );
}

function Toast({
  toast,
  onClose,
}: {
  toast: Toast;
  onClose: (id: string) => void;
}) {
  // State initializers avoid accessing ref.current during render.
  const [fadeAnim] = useState(() => new Animated.Value(0));
  const [slideAnim] = useState(() => new Animated.Value(50));

  useEffect(() => {
    const entranceAnimation = Animated.parallel([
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
    ]);

    entranceAnimation.start();

    const timeout = setTimeout(() => {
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
      ]).start(({ finished }) => {
        if (finished) {
          onClose(toast.id);
        }
      });
    }, toast.duration ?? 3000);

    return () => {
      clearTimeout(timeout);
      entranceAnimation.stop();
      fadeAnim.stopAnimation();
      slideAnim.stopAnimation();
    };
  }, [fadeAnim, slideAnim, toast.duration, toast.id, onClose]);

  const backgroundColors = {
    info: "#2196F3",
    success: "#4CAF50",
    error: "#F44336",
    warning: "#FF9800",
  };

  const backgroundColor = backgroundColors[toast.type ?? "info"];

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
