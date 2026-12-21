/**
 * The one API module every page uses. VITE_USE_MOCK (env/.env) picks the in-browser mock or the
 * real backend; both implement KovaiApi with the backend's exact shapes.
 */
import { USE_MOCK } from "./config";
import { graphqlApi } from "./real/graphql";
import { restSimulation } from "./real/rest";
import { mockApi } from "@app/mock/mockApi";
import type { KovaiApi } from "./types";

export const realApi: KovaiApi = { ...graphqlApi, ...restSimulation };

export const api: KovaiApi = USE_MOCK ? mockApi : realApi;

export { USE_MOCK };
export * from "./types";
