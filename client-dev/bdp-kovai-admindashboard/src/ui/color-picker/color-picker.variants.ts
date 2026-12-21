import { cva } from "class-variance-authority";

export const colorPickerContainerVariants = cva(["flex flex-col gap-3"]);

export const colorInputVariants = cva([
  "w-full h-10 rounded-md border-2 border-border cursor-pointer",
  "transition-all hover:border-brand",
  "focus:outline-none focus:ring-2 focus:ring-brand focus:ring-offset-2",
]);

export const colorPresetsVariants = cva(["grid grid-cols-8 gap-2"]);

export const colorPresetVariants = cva([
  "w-8 h-8 rounded-md border-2 cursor-pointer transition-all",
  "hover:scale-110 focus:outline-none focus:ring-2 focus:ring-brand",
]);
