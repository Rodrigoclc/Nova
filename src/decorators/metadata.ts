import type { HttpMethod } from "../routing/HttpMethod.js";

export interface RouteMetadata {
  readonly method: HttpMethod;
  readonly path: string;
}

export const controllerPrefixes = new WeakMap<Function, string>();
export const actionRoutes = new WeakMap<Function, readonly RouteMetadata[]>();
