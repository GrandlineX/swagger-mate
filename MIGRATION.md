# Migration

## From 3.0 to 4.0

Update `@grandlinex/core`, `@grandlinex/kernel` and `@grandlinex/swagger-mate` together, they
need the same version. Then create your API clients again.

You no longer have to install `reflect-metadata` by hand to build a client.

`requestType` decides whether the body of a request is a list. Before, a route with an entity or
a reference as `requestSchema` described a list if `responseType` was `'LIST'`. If such a route
does expect a list, set `requestType: 'LIST'`. The kernel then also checks the body as a list.

## From 2.0 to 3.0

### Schemas

The OpenAPI file has version 3.2.0. The field `nullable` no longer exists there:

```ts
// Before
{ type: 'string', nullable: true }

// After
{ type: ['string', 'null'] }
```

The option `nullable` of `ESchemaEditor` still works.

Binary content uses `contentEncoding` instead of `format`:

```ts
// Before
{ type: 'string', format: 'base64' }

// After
{ type: 'string', contentEncoding: 'base64' }
```

`example` still works, but is deprecated. Use the list `examples`.

In `@Swagger`, remove `openapi` or set it to `'3.2.0'`. TypeScript rejects other
values.

### Generated clients

Generate your API client again. Clients of version 3 sign in through `/api/token`
and need a server with `@grandlinex/kernel` 3.

With version 3.0.3, add a missing package once before you build the client:

```sh
cd gen
npm install -D reflect-metadata
```

### Viewer

RapiDoc was replaced by Scalar. Use `type: 'scalar'` or `'swagger-ui'` in
`SwaggerUtil.serveMeta`. The command shows Scalar unless you call it with
`--serve swagger-ui`.

The changes of `core` apply as well, see its
[MIGRATION.md](https://github.com/GrandlineX/core/blob/HEAD/MIGRATION.md).

## From 1.3 to 2.0

Properties with `enum` have a union type in generated clients instead of `string`.
TypeScript then rejects values that are not in the list.
