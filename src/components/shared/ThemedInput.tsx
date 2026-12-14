// import { useState } from "react";
// import type { ReactNode } from "react";
// import {
//   TextInput,
//   View,
//   type StyleProp,
//   type TextInputProps,
//   type ViewStyle,
// } from "react-native";
// import Reanimated, {
//   createAnimatedComponent,
//   interpolateColor,
//   useAnimatedStyle,
// } from "react-native-reanimated";

// import {
//   borderRadius,
//   darkColors,
//   lightColors,
//   spacing,
//   typography,
//   useTheme,
// } from "../../theme";
// import { ThemedText } from "./ThemedText";

// const AnimatedTextInput = createAnimatedComponent(TextInput);

// export interface ThemedInputProps extends Omit<TextInputProps, "style"> {
//   label?: string;
//   error?: string;
//   helperText?: string;
//   leftElement?: ReactNode;
//   rightElement?: ReactNode;
//   containerStyle?: StyleProp<ViewStyle>;
//   inputStyle?: TextInputProps["style"];
// }

// export function ThemedInput({
//   label,
//   error,
//   helperText,
//   leftElement,
//   rightElement,
//   containerStyle,
//   inputStyle,
//   onFocus,
//   onBlur,
//   ...props
// }: ThemedInputProps) {
//   const { progress } = useTheme();
//   const [focused, setFocused] = useState(false);

//   const animatedContainerStyle = useAnimatedStyle(() => ({
//     backgroundColor: interpolateColor(
//       progress.value,
//       [0, 1],
//       [darkColors.surfaceSecondary, lightColors.surfaceSecondary],
//     ),
//     borderColor: error
//       ? interpolateColor(
//           progress.value,
//           [0, 1],
//           [darkColors.status.error, lightColors.status.error],
//         )
//       : interpolateColor(
//           progress.value,
//           [0, 1],
//           [
//             focused ? darkColors.sage : darkColors.border,
//             focused ? lightColors.sage : lightColors.border,
//           ],
//         ),
//   }));

//   const animatedInputStyle = useAnimatedStyle(() => ({
//     color: interpolateColor(
//       progress.value,
//       [0, 1],
//       [darkColors.text.primary, lightColors.text.primary],
//     ),
//   }));

//   const animatedPlaceholderColor = useAnimatedStyle(() => ({
//     color: interpolateColor(
//       progress.value,
//       [0, 1],
//       [darkColors.text.muted, lightColors.text.muted],
//     ),
//   }));

//   return (
//     <View style={[styles.wrapper, containerStyle]}>
//       {label ? (
//         <ThemedText variant="label" color="secondary">
//           {label}
//         </ThemedText>
//       ) : null}

//       <Reanimated.View
//         style={[
//           styles.container,
//           animatedContainerStyle,
//           focused && styles.focused,
//         ]}
//       >
//         {leftElement ? <View style={styles.element}>{leftElement}</View> : null}

//         <View style={styles.inputWrapper}>
//           <AnimatedTextInput
//             {...props}
//             onFocus={(event) => {
//               setFocused(true);
//               onFocus?.(event);
//             }}
//             onBlur={(event) => {
//               setFocused(false);
//               onBlur?.(event);
//             }}
//             placeholderTextColor={
//               props.placeholderTextColor ?? darkColors.text.muted
//             }
//             style={[
//               styles.input,
//               typography.body,
//               animatedInputStyle,
//               inputStyle,
//             ]}
//           />

//           {props.placeholder ? (
//             <Reanimated.View
//               pointerEvents="none"
//               style={styles.placeholderOverlay}
//             >
//               <Reanimated.Text
//                 style={[typography.body, animatedPlaceholderColor]}
//               >
//                 {""}
//               </Reanimated.Text>
//             </Reanimated.View>
//           ) : null}
//         </View>

//         {rightElement ? (
//           <View style={styles.element}>{rightElement}</View>
//         ) : null}
//       </Reanimated.View>

//       {error ? (
//         <ThemedText variant="caption" color="muted" style={styles.error}>
//           {error}
//         </ThemedText>
//       ) : helperText ? (
//         <ThemedText variant="caption" color="secondary">
//           {helperText}
//         </ThemedText>
//       ) : null}
//     </View>
//   );
// }

// const styles = {
//   wrapper: {
//     gap: spacing.xs,
//   },
//   container: {
//     minHeight: 44,
//     flexDirection: "row" as const,
//     alignItems: "center" as const,
//     borderWidth: 1,
//     borderRadius: borderRadius.lg,
//     paddingHorizontal: spacing.md,
//     gap: spacing.sm,
//   },
//   focused: {
//     borderWidth: 1.5,
//   },
//   inputWrapper: {
//     flex: 1,
//   },
//   input: {
//     minHeight: 42,
//     paddingVertical: spacing.sm,
//     paddingHorizontal: 0,
//     includeFontPadding: false,
//   },
//   placeholderOverlay: {
//     display: "none" as const,
//   },
//   element: {
//     alignItems: "center" as const,
//     justifyContent: "center" as const,
//   },
//   error: {
//     marginTop: spacing.xxs,
//   },
// };

import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import {
  Pressable,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from "react-native";
import { Eye, EyeOff } from "lucide-react-native";
import Reanimated, {
  createAnimatedComponent,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from "react-native-reanimated";

import {
  borderRadius,
  darkColors,
  lightColors,
  spacing,
  typography,
  useTheme,
} from "../../theme";
import { ThemedText } from "./ThemedText";

const AnimatedTextInput = createAnimatedComponent(TextInput);

export type ThemedInputType =
  | "text"
  | "name"
  | "phone"
  | "email"
  | "password"
  | "textarea";

export type InputStatus = "error" | "warning" | "info";

export interface ThemedInputProps extends Omit<TextInputProps, "style"> {
  label?: string;
  error?: string;
  helperText?: string;
  inputType?: ThemedInputType;
  status?: InputStatus;
  statusMessage?: string;
  leftElement?: ReactNode;
  rightElement?: ReactNode;
  containerStyle?: StyleProp<ViewStyle>;
  inputStyle?: TextInputProps["style"];
  showPasswordToggle?: boolean;
}

export function ThemedInput({
  label,
  error,
  helperText,
  inputType = "text",
  status,
  statusMessage,
  leftElement,
  rightElement,
  containerStyle,
  inputStyle,
  showPasswordToggle = true,
  onChangeText,
  onFocus,
  onBlur,
  keyboardType,
  autoCapitalize,
  autoCorrect,
  secureTextEntry,
  multiline,
  maxLength,
  ...props
}: ThemedInputProps) {
  const { progress } = useTheme();

  const [focused, setFocused] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);

  const shake = useSharedValue(0);
  const feedbackOpacity = useSharedValue(0);
  const feedbackTranslateY = useSharedValue(5);

  const currentStatus: InputStatus | undefined = error ? "error" : status;

  const feedbackText = error || statusMessage || helperText;

  const statusColors = {
    error: "#EF4444",
    warning: "#F59E0B",
    info: "#3B82F6",
  };

  const feedbackColor = currentStatus ? statusColors[currentStatus] : undefined;

  // Shake when an error is displayed or changed.
  useEffect(() => {
    if (error) {
      shake.value = withSequence(
        withTiming(-5, { duration: 45 }),
        withTiming(5, { duration: 45 }),
        withTiming(-4, { duration: 45 }),
        withTiming(4, { duration: 45 }),
        withTiming(0, { duration: 45 }),
      );
    } else {
      shake.value = withTiming(0, { duration: 120 });
    }
  }, [error, shake]);

  // Animate feedback messages when their content changes.
  useEffect(() => {
    if (feedbackText) {
      feedbackOpacity.value = withTiming(1, {
        duration: 180,
      });

      feedbackTranslateY.value = withTiming(0, {
        duration: 180,
      });
    } else {
      feedbackOpacity.value = withTiming(0, {
        duration: 120,
      });

      feedbackTranslateY.value = withTiming(5, {
        duration: 120,
      });
    }
  }, [feedbackText, feedbackOpacity, feedbackTranslateY]);

  const animatedContainerStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      progress.value,
      [0, 1],
      [darkColors.surfaceSecondary, lightColors.surfaceSecondary],
    ),
    borderColor:
      currentStatus === "error"
        ? interpolateColor(
            progress.value,
            [0, 1],
            [darkColors.status.error, lightColors.status.error],
          )
        : currentStatus
          ? statusColors[currentStatus]
          : interpolateColor(
              progress.value,
              [0, 1],
              [
                focused ? darkColors.sage : darkColors.border,
                focused ? lightColors.sage : lightColors.border,
              ],
            ),
  }));

  const animatedInputStyle = useAnimatedStyle(() => ({
    color: interpolateColor(
      progress.value,
      [0, 1],
      [darkColors.text.primary, lightColors.text.primary],
    ),
  }));

  const animatedPlaceholderColor = useAnimatedStyle(() => ({
    color: interpolateColor(
      progress.value,
      [0, 1],
      [darkColors.text.muted, lightColors.text.muted],
    ),
  }));

  const shakeStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shake.value }],
  }));

  const feedbackStyle = useAnimatedStyle(() => ({
    opacity: feedbackOpacity.value,
    transform: [{ translateY: feedbackTranslateY.value }],
  }));

  const isPassword = inputType === "password";
  const isPhone = inputType === "phone";
  const isTextarea = inputType === "textarea";

  const handleChangeText = (value: string) => {
    if (isPhone) {
      // Reject invalid characters and input beyond 10 digits.
      if (!/^\d{0,10}$/.test(value)) {
        return;
      }
    }

    onChangeText?.(value);
  };

  const resolvedKeyboardType: TextInputProps["keyboardType"] = isPhone
    ? "number-pad"
    : inputType === "email"
      ? "email-address"
      : keyboardType;

  const resolvedAutoCapitalize: TextInputProps["autoCapitalize"] =
    inputType === "email" || isPassword
      ? "none"
      : inputType === "name"
        ? "words"
        : autoCapitalize;

  const resolvedAutoCorrect =
    inputType === "email" || isPassword ? false : autoCorrect;

  const resolvedSecureTextEntry = isPassword
    ? !passwordVisible
    : secureTextEntry;

  const resolvedMultiline = isTextarea || multiline;

  const resolvedMaxLength = isPhone ? 10 : maxLength;

  return (
    <View style={[styles.wrapper, containerStyle]}>
      {label ? (
        <ThemedText variant="label" color="secondary">
          {label}
        </ThemedText>
      ) : null}

      <Reanimated.View
        style={[
          styles.container,
          animatedContainerStyle,
          shakeStyle,
          focused && styles.focused,
          isTextarea && styles.textareaContainer,
        ]}
      >
        {leftElement ? <View style={styles.element}>{leftElement}</View> : null}

        <View style={styles.inputWrapper}>
          <AnimatedTextInput
            {...props}
            value={props.value}
            onChangeText={handleChangeText}
            onFocus={(event) => {
              setFocused(true);
              onFocus?.(event);
            }}
            onBlur={(event) => {
              setFocused(false);
              onBlur?.(event);
            }}
            keyboardType={resolvedKeyboardType}
            autoCapitalize={resolvedAutoCapitalize}
            autoCorrect={resolvedAutoCorrect}
            secureTextEntry={resolvedSecureTextEntry}
            multiline={resolvedMultiline}
            maxLength={resolvedMaxLength}
            textAlignVertical={isTextarea ? "top" : "center"}
            placeholderTextColor={
              props.placeholderTextColor ?? darkColors.text.muted
            }
            style={[
              styles.input,
              typography.body,
              animatedInputStyle,
              isTextarea && styles.textareaInput,
              inputStyle,
            ]}
          />
        </View>

        {isPassword && showPasswordToggle ? (
          <Pressable
            onPress={() => setPasswordVisible((previous) => !previous)}
            style={styles.element}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={
              passwordVisible ? "Hide password" : "Show password"
            }
          >
            {passwordVisible ? (
              <EyeOff size={19} color={darkColors.text.secondary} />
            ) : (
              <Eye size={19} color={darkColors.text.secondary} />
            )}
          </Pressable>
        ) : rightElement ? (
          <View style={styles.element}>{rightElement}</View>
        ) : null}
      </Reanimated.View>

      {feedbackText ? (
        <Reanimated.View style={feedbackStyle}>
          <ThemedText
            variant="caption"
            color={currentStatus === "error" ? "error" : "secondary"}
            style={feedbackColor ? { color: feedbackColor } : undefined}
          >
            {feedbackText}
          </ThemedText>
        </Reanimated.View>
      ) : null}
    </View>
  );
}

const styles = {
  wrapper: {
    gap: spacing.xs,
  },
  container: {
    minHeight: 44,
    flexDirection: "row" as const,
    alignItems: "center" as const,
    borderWidth: 1,
    borderRadius: borderRadius.lg,
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
  },
  focused: {
    borderWidth: 1.5,
  },
  textareaContainer: {
    alignItems: "flex-start" as const,
  },
  inputWrapper: {
    flex: 1,
  },
  input: {
    minHeight: 42,
    paddingVertical: spacing.sm,
    paddingHorizontal: 0,
    includeFontPadding: false,
  },
  textareaInput: {
    minHeight: 90,
    paddingTop: spacing.sm,
  },
  element: {
    alignItems: "center" as const,
    justifyContent: "center" as const,
  },
};
