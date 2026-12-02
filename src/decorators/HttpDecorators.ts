import type {
  Controller,
  ControllerAction,
} from "../core/controller/index.js";
import type { HttpMethod } from "../routing/HttpMethod.js";
import { compileRoutePattern } from "../routing/RouteMatcher.js";
import { actionRoutes } from "./metadata.js";

function route(method: HttpMethod, path: string) {
  compileRoutePattern(path);

  return function <TController extends Controller, TBody, TResponse>(
    action: ControllerAction<TController, TBody, TResponse>,
    context: ClassMethodDecoratorContext<
      TController,
      ControllerAction<TController, TBody, TResponse>
    >,
  ): void {
    if (context.static || context.private) {
      throw new Error("HTTP decorators require public instance methods.");
    }

    actionRoutes.set(action, [
      ...(actionRoutes.get(action) ?? []),
      { method, path },
    ]);
  };
}

export const Get = (path = "/") => route("GET", path);
export const Post = (path = "/") => route("POST", path);
export const Put = (path = "/") => route("PUT", path);
export const Patch = (path = "/") => route("PATCH", path);
export const Delete = (path = "/") => route("DELETE", path);
export const Head = (path = "/") => route("HEAD", path);
export const Options = (path = "/") => route("OPTIONS", path);
