import { forwardRef } from "react";
import {
  StyleSheet,
  TextInput,
  type TextInputProps,
} from "react-native";
import { useTheme } from "../context/ThemeContext";
import { themeColors } from "../styles";

const CustomInput = forwardRef<TextInput, TextInputProps>(
  ({ placeholderTextColor, style, ...props }, ref) => {
    const { darkMode } = useTheme();
    const theme = darkMode ? themeColors.dark : themeColors.light;

    return (
      <TextInput
        ref={ref}
        {...props}
        style={[
          styles.input,
          darkMode && {
            backgroundColor: theme.field,
            borderColor: theme.border,
            color: theme.fieldText,
          },
          style,
        ]}
        placeholderTextColor={
          placeholderTextColor ?? (darkMode ? theme.placeholder : "#718090")
        }
      />
    );
  }
);

CustomInput.displayName = "CustomInput";

export default CustomInput;

const styles = StyleSheet.create({
  input: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#D9E2E8",
    borderRadius: 18,
    paddingHorizontal: 18,
    paddingVertical: 15,
    fontSize: 16,
    color: "#13293D",
    minHeight: 55,
  },
});
