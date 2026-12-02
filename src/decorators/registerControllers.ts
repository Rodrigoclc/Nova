import {
  createControllerHandler,
  type Controller,
  type ControllerAction,
} from "../core/controller/index.js";
import type { Router } from "../routing/Router.js";
import { actionRoutes, controllerPrefixes } from "./metadata.js";

function joinPaths(prefix: string, path: string): string {
  if (prefix === "/") {
    return path;
  }

  return path === "/" ? prefix : `${prefix}${path}`;
}

/**
 * Register decorated methods on explicitly supplied controller instances.
 * Only methods declared on the concrete controller prototype are registered.
 */
export function registerControllers(
  router: Router,
  ...controllers: Controller[]
): Router {
  for (const controller of controllers) {
    const prototype = Object.getPrototypeOf(controller) as object;
    const constructor = Object.getOwnPropertyDescriptor(
      prototype,
      "constructor",
    )?.value as Function | undefined;
    const prefix =
      constructor === undefined ? undefined : controllerPrefixes.get(constructor);

    if (prefix === undefined) {
      throw new Error("Controller must be decorated with @ApiController().");
    }

    for (const key of Reflect.ownKeys(prototype)) {
      const action = Object.getOwnPropertyDescriptor(prototype, key)?.value;

      if (typeof action !== "function") {
        continue;
      }

      for (const route of actionRoutes.get(action) ?? []) {
        router.register(
          route.method,
          joinPaths(prefix, route.path),
          createControllerHandler(
            controller,
            action as ControllerAction<Controller>,
          ),
        );
      }
    }
  }

  return router;
}
