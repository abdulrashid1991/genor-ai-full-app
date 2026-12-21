/** Map and label colours. Categories and drone statuses each use one distinct hue. */
export const CATEGORY_COLOR: Record<string, string> = {
  Medical: "#dc2626",
  Urgent: "#ea580c",
  Express: "#7c3aed",
  Fragile: "#0891b2",
  Standard: "#64748b",
};

export const STATUS_COLOR: Record<string, string> = {
  // Drone status (backend) and sim status
  Idle: "#64748b",
  Parked: "#7c3aed",
  IDLE: "#64748b",
  InFlight: "#2563eb",
  IN_TRANSIT: "#2563eb",
  Returning: "#0d9488",
  Charging: "#d97706",
  CHARGING: "#d97706",
  Crashed: "#dc2626",
  CRASHED: "#dc2626",
  // Order status
  Pending: "#64748b",
  Dispatched: "#7c3aed",
  Completed: "#059669",
  Returned: "#d97706",
  Rejected: "#dc2626",
  // Mission status
  Created: "#64748b",
  Running: "#2563eb",
  Stopped: "#d97706",
  // Verdicts
  Proceed: "#059669",
  Reject: "#dc2626",
  Abort: "#dc2626",
  Hold: "#7c3aed",
  ReturnToHub: "#d97706",
  Charge: "#d97706",
  Warn: "#d97706",
  // Weather
  CLEAR: "#059669",
  WINDY: "#d97706",
  STORMY: "#7c3aed",
};

export const DRONE_TYPE_COLOR: Record<string, string> = {
  Speedster: "#2563eb",
  Standard: "#0d9488",
  Heavy: "#9333ea",
};
