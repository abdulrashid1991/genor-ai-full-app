/**
 * Size-based height map
 */
export const selectHeightMap = {
  sm: {
    control: "36px",
    padding: "6px 12px",
    fontSize: "14px",
  },
  md: {
    control: "42px",
    padding: "8px 16px",
    fontSize: "16px",
  },
  lg: {
    control: "50px",
    padding: "12px 20px",
    fontSize: "18px",
  },
} as const;

/**
 * Create custom styles for react-select matching our design system
 */
export const createSelectStyles = (
  size: "sm" | "md" | "lg",
  error: boolean,
  success: boolean,
): any => {
  const heightConfig = selectHeightMap[size];

  return {
    control: (base: any, state: any) => ({
      ...base,
      minHeight: heightConfig.control,
      borderColor: error
        ? "rgb(var(--color-error))"
        : success
          ? "rgb(var(--color-success))"
          : state.isFocused
            ? "rgb(var(--color-brand))"
            : "rgb(var(--color-border))",
      backgroundColor: error ? "rgba(var(--color-error), 0.05)" : "rgb(var(--color-background))",
      boxShadow: state.isFocused ? `0 0 0 2px rgb(var(--color-brand) / 0.2)` : "none",
      "&:hover": {
        borderColor: error
          ? "rgb(var(--color-error))"
          : success
            ? "rgb(var(--color-success))"
            : "rgb(var(--color-brand) / 0.5)",
      },
      borderRadius: "6px",
      fontSize: heightConfig.fontSize,
    }),
    valueContainer: (base: any) => ({
      ...base,
      padding: heightConfig.padding,
    }),
    input: (base: any) => ({
      ...base,
      color: "rgb(var(--color-foreground))",
      fontSize: heightConfig.fontSize,
    }),
    placeholder: (base: any) => ({
      ...base,
      color: "rgb(var(--color-muted-foreground))",
      fontSize: heightConfig.fontSize,
    }),
    singleValue: (base: any) => ({
      ...base,
      color: "rgb(var(--color-foreground))",
      fontSize: heightConfig.fontSize,
    }),
    menu: (base: any) => ({
      ...base,
      backgroundColor: "rgb(var(--color-background))",
      borderRadius: "6px",
      border: "1px solid rgb(var(--color-border))",
      boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.1)",
      zIndex: 50,
    }),
    menuList: (base: any) => ({
      ...base,
      padding: "4px",
    }),
    option: (base: any, state: any) => ({
      ...base,
      backgroundColor: state.isFocused
        ? "rgb(var(--color-muted))"
        : state.isSelected
          ? "rgb(var(--color-brand))"
          : "transparent",
      color: state.isSelected ? "white" : "rgb(var(--color-foreground))",
      cursor: state.isDisabled ? "not-allowed" : "pointer",
      "&:active": {
        backgroundColor: "rgb(var(--color-brand) / 0.9)",
      },
      borderRadius: "4px",
      fontSize: heightConfig.fontSize,
    }),
    multiValue: (base: any) => ({
      ...base,
      backgroundColor: "rgb(var(--color-muted))",
      borderRadius: "4px",
    }),
    multiValueLabel: (base: any) => ({
      ...base,
      color: "rgb(var(--color-foreground))",
      fontSize: heightConfig.fontSize,
    }),
    multiValueRemove: (base: any) => ({
      ...base,
      color: "rgb(var(--color-foreground))",
      "&:hover": {
        backgroundColor: "rgb(var(--color-error) / 0.1)",
        color: "rgb(var(--color-error))",
      },
      borderRadius: "0 4px 4px 0",
    }),
    indicatorSeparator: (base: any) => ({
      ...base,
      backgroundColor: "rgb(var(--color-border))",
    }),
    dropdownIndicator: (base: any) => ({
      ...base,
      color: "rgb(var(--color-muted-foreground))",
      "&:hover": {
        color: "rgb(var(--color-foreground))",
      },
    }),
    clearIndicator: (base: any) => ({
      ...base,
      color: "rgb(var(--color-muted-foreground))",
      "&:hover": {
        color: "rgb(var(--color-error))",
      },
    }),
  } as any; // Type assertion to avoid complex generic issues
};
