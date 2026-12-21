/**
 * Size configurations for react-switch
 */
export const switchSizeConfig = {
  sm: {
    width: 36,
    height: 20,
    handleDiameter: 16,
  },
  md: {
    width: 44,
    height: 24,
    handleDiameter: 20,
  },
  lg: {
    width: 56,
    height: 28,
    handleDiameter: 24,
  },
} as const;

/**
 * Get color value from CSS variable
 */
export const getCSSColor = (variableName: string): string => {
  if (typeof window === "undefined") return "#000";
  const root = document.documentElement;
  const value = getComputedStyle(root).getPropertyValue(variableName).trim();
  return value.startsWith("rgb") ? value : `rgb(${value})`;
};

/**
 * Get switch colors based on state
 */
export const getSwitchColors = (error: boolean) => {
  return {
    onColor: error ? getCSSColor("--color-error") : getCSSColor("--color-brand"),
    offColor: getCSSColor("--color-border"),
    onHandleColor: "#ffffff",
    offHandleColor: "#ffffff",
  };
};
