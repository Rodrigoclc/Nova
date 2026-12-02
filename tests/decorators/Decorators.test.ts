import assert from "node:assert/strict";
import test from "node:test";

import {
  ApiController,
  Controller,
  Delete,
  Get,
  Head,
  Options,
  Patch,
  Post,
  Put,
  Router,
  registerControllers,
  type HttpRequest,
  type RequestContext,
} from "nova";

type UserBody = { name: string };

@ApiController("/users")
class Users extends Controller {
  constructor(private readonly id: number) {
    super();
  }

  @Get()
  list() {
    return this.ok({ id: this.id });
  }

  @Get("/{id}")
  find(request: RequestContext) {
    return this.ok({ id: request.params.id });
  }

  @Post()
  async create(request: RequestContext<UserBody>) {
    if (!request.body) {
      return this.notFound();
    }

    return this.created({ id: this.id, name: request.body.name });
  }

  @Put("/{id}")
  replace() {
    return this.ok();
  }

  @Patch("/{id}")
  update() {
    return this.ok();
  }

  @Delete("/{id}")
  remove() {
    return this.noContent();
  }

  @Head()
  head() {
    return this.ok();
  }

  @Options()
  options() {
    return this.noContent();
  }

  ignored() {
    return this.ok();
  }
}

@ApiController()
class Health extends Controller {
  @Get("/health")
  health() {
    return this.ok("healthy");
  }
}

function request(
  method: string,
  path: string,
  body?: UserBody,
): HttpRequest {
  return {
    method,
    path,
    headers: body ? { "content-type": "application/json" } : {},
    query: {},
    ...(body ? { body: new TextEncoder().encode(JSON.stringify(body)) } : {}),
  };
}

test("decorated controllers preserve this, bind requests and serialize responses", async () => {
  const router = registerControllers(new Router(), new Users(7), new Health());

  const list = await router.handle(request("GET", "/users"));
  assert.equal(list.body, '{"id":7}');

  const find = await router.handle(request("GET", "/users/42"));
  assert.equal(find.body, '{"id":"42"}');

  const create = await router.handle(
    request("POST", "/users", { name: "Ada" }),
  );
  assert.equal(create.statusCode, 201);
  assert.equal(create.body, '{"id":7,"name":"Ada"}');

  assert.equal((await router.handle(request("GET", "/health"))).body, "healthy");
  assert.equal((await router.handle(request("PUT", "/users/42"))).statusCode, 200);
  assert.equal((await router.handle(request("PATCH", "/users/42"))).statusCode, 200);
  assert.deepEqual(await router.handle(request("DELETE", "/users/42")), {
    statusCode: 204,
  });
  assert.equal((await router.handle(request("HEAD", "/users"))).statusCode, 200);
  assert.equal((await router.handle(request("OPTIONS", "/users"))).statusCode, 204);
  assert.equal((await router.handle(request("GET", "/ignored"))).statusCode, 404);
});

test("registration rejects undecorated controllers and duplicate routes", () => {
  class Unregistered extends Controller {}

  assert.throws(
    () => registerControllers(new Router(), new Unregistered()),
    /@ApiController/,
  );
  assert.throws(
    () => registerControllers(new Router(), new Users(1), new Users(2)),
    /Duplicate route/,
  );
});
