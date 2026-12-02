import type { Controller } from "../core/controller/index.js";
import { compileRoutePattern } from "../routing/RouteMatcher.js";
import { controllerPrefixes } from "./metadata.js";

export function ApiController(prefix = "/") {
  compileRoutePattern(prefix);

  if (prefix !== "/" && prefix.endsWith("/")) {
    throw new Error("Controller prefix must not end with a slash.");
  }

  return function <T extends abstract new (...args: never[]) => Controller>(
    target: T,
    _context: ClassDecoratorContext<T>,
  ): void {
    controllerPrefixes.set(target, prefix);
  };
}
