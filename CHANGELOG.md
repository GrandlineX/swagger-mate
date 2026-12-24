# Changelog
All notable changes to this project will be documented in this file.

## [Unreleased]
### Changed
- The npm package no longer contains `CHANGELOG.md` and `MIGRATION.md`, both files are in the repository
- Breaking: `requestType: 'LIST'` in `@Route` makes the body of the request a list. Before, `responseType` decided this for entities and references, and `requestType` had no effect. See [MIGRATION.md](MIGRATION.md)
### Fixed
- `deprecated` in `@Route` is part of the OpenAPI file, so generated clients mark the function as well

## [4.0.0-alpha.1] - Unreleased
### Added
- `glx.pathPrefix` in the `package.json` and `--prefix /path` put a path in front of all routes, for example for a service behind a gateway. `SwaggerUtil.withPathPrefix` does the same in code
- `permission` in `@Route`: the answer 403 is part of the OpenAPI file. The kernel checks the permissions
### Changed
- Breaking: needs exactly `@grandlinex/core` and `@grandlinex/base-con` 4.0.0-alpha.1
- Generated clients ask for the version of `@grandlinex/base-con` that `swagger-mate` uses itself
- The README describes installation, use and settings, and links to the new documentation
### Fixed
- Generated clients can be built without installing `reflect-metadata` by hand

## [3.0.3] - 2026-08-28
### Added
- The HTTP method `QUERY`
- `examples`, `contentMediaType`, `contentEncoding` and lists of types in schemas
- `ESchemaEditor` accepts references as properties
- `--serve scalar` and `--serve swagger-ui`
### Changed
- Breaking: writes OpenAPI 3.2.0, also if `@Swagger` names another version
- Breaking: `nullable: true` in a schema is replaced by `type: ['string', 'null']`
- Breaking: the formats `binary` and `base64` are replaced by `contentEncoding`
- `openapi` in `@Swagger` is optional

## [3.0.1] - 2026-08-23
### Fixed
- The command also loads kernels that are compiled to CommonJS

## [3.0.0] - 2026-08-22
Contains breaking changes, see [MIGRATION.md](MIGRATION.md).
### Added
- The command can be imported as `@grandlinex/swagger-mate/cli`
### Changed
- Breaking: `--serve` shows the API with Scalar instead of RapiDoc
- Breaking: generated clients need a server with kernel 3
- Update core to 3.0.0 and js-yaml to 5
### Removed
- Breaking: RapiDoc, the type `rapi-doc` of `serveMeta`

## [2.0.0] - 2026-06-02
### Added
- `deprecated` for routes and properties, also in generated clients
- `enum` becomes a union type in generated clients
- More content types
### Changed
- Update core and base-con to 2.0.0
### Fixed
- `serveMeta` reports an error if the port is in use
- A missing template ends the generator with an error

## Older versions
See the Git history.
