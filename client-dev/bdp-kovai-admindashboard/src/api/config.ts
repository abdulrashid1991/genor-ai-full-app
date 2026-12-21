/** One switch: VITE_USE_MOCK=true uses the in-browser mock, anything else calls the backend. */
export const USE_MOCK = String(import.meta.env.VITE_USE_MOCK ?? "true").toLowerCase() === "true";

/** GraphQL endpoint, e.g. http://localhost:4000/kovai/graphql */
export const GRAPHQL_URL: string = import.meta.env.VITE_APPLICATION_SERVICE_URL || "http://localhost:4000/kovai/graphql";

/** Simulation REST base, e.g. http://localhost:4000/kovai/1.0.0/simulation */
export const SIMULATION_URL: string = import.meta.env.VITE_SIMULATION_URL || "http://localhost:4000/kovai/1.0.0/simulation";

/** Sent as x-actor so the backend can name the caller. */
export const ACTOR_NAME = "admin-dashboard";
