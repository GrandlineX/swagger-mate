# GrandLineX Swagger-Mate

> Route decorators, OpenAPI files and generated API clients for GrandLineX

[![npm](https://img.shields.io/npm/v/@grandlinex/swagger-mate?logo=npm)](https://www.npmjs.com/package/@grandlinex/swagger-mate)
[![GitHub](https://img.shields.io/badge/GitHub-swagger--mate-181717?logo=github)](https://github.com/GrandlineX/swagger-mate)
[![License](https://img.shields.io/npm/l/@grandlinex/swagger-mate)](LICENSE)

[![Quality Gate](https://sonarcloud.io/api/project_badges/measure?project=GrandlineX_swagger-mate&metric=alert_status)](https://sonarcloud.io/summary/overall?id=GrandlineX_swagger-mate)
[![Coverage](https://sonarcloud.io/api/project_badges/measure?project=GrandlineX_swagger-mate&metric=coverage)](https://sonarcloud.io/summary/overall?id=GrandlineX_swagger-mate)
[![Reliability](https://sonarcloud.io/api/project_badges/measure?project=GrandlineX_swagger-mate&metric=reliability_rating)](https://sonarcloud.io/summary/overall?id=GrandlineX_swagger-mate)
[![Security](https://sonarcloud.io/api/project_badges/measure?project=GrandlineX_swagger-mate&metric=security_rating)](https://sonarcloud.io/summary/overall?id=GrandlineX_swagger-mate)
[![Maintainability](https://sonarcloud.io/api/project_badges/measure?project=GrandlineX_swagger-mate&metric=sqale_rating)](https://sonarcloud.io/summary/overall?id=GrandlineX_swagger-mate)

**[Documentation](https://www.grandlinex.com/docs/packages/swagger-mate/)** · [API reference](https://www.grandlinex.com/swagger-mate/) · [Changelog](CHANGELOG.md) · [Migration](MIGRATION.md)

Part of [GrandLineX](https://www.grandlinex.com/), a modular TypeScript framework for servers and desktop apps.

> **Version 4 is an alpha version.** Install it with the tag `alpha`, without it npm installs
> the latest stable version. All GrandLineX packages need the same major and minor version.

- Decorators such as `@Route` describe your routes
- Writes `openapi.json` in OpenAPI 3.2.0
- Generates a typed API client as an npm package

## Install

```sh
npm install -D @grandlinex/swagger-mate@alpha
```

The decorators also come with `@grandlinex/kernel`.

## Usage

The command reads the compiled kernel class, its path is in the `package.json`. The class has
to be the default export of its file.

```json
{
  "scripts": {
    "spec": "npm run build && swagger-mate-esm",
    "spec:serve": "npm run build && swagger-mate-esm --serve",
    "spec:client": "npm run build && swagger-mate-esm --build --main"
  },
  "glx": {
    "kernel": "dist/AppKernel.js"
  }
}
```

| Command | Result |
| --- | --- |
| `swagger-mate-esm` | Writes `openapi.json` |
| `swagger-mate-esm --serve` | Also shows it in the browser with Scalar, `--serve swagger-ui` with Swagger UI |
| `swagger-mate-esm --build --main` | Also creates an API client in the folder `gen` |
| `swagger-mate-esm --build --dev` | The same with an alpha version number |

If your project is compiled to CommonJS, use `swagger-mate` instead of `swagger-mate-esm`.

`SW_PORT` changes the port of `--serve`, 9000 by default. `SW_AUTH` is the token that Swagger
UI signs in with.

## Describe the API

```ts
import { ActionMode, Kernel, Route, RouteApiAction, Swagger } from '@grandlinex/kernel';

@Swagger({
  info: { title: 'Shop API', version: '1.0.0' },
  servers: [{ url: 'http://localhost:9257' }],
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
    },
  },
  security: [{ bearerAuth: [] }],
  paths: {},
})
export default class AppKernel extends Kernel {}
```

```ts
@Route('GET', '/hello', {
  operationId: 'hello', // Name of the function in the client
  summary: 'Say hello',
  responseSchema: {
    type: 'object',
    properties: { hello: { type: 'string' } },
    required: ['hello'],
  },
  responseCodes: ['200'],
})
export default class HelloAction extends RouteApiAction {
  // ...
}
```

## Path prefix

If a gateway serves your app under another path, put it in front of all routes in the
OpenAPI file and the generated client:

```json
{
  "glx": {
    "kernel": "dist/AppKernel.js",
    "pathPrefix": "/s/shop"
  }
}
```

`swagger-mate --prefix /s/shop` does the same and counts more than the `package.json`. The
routes of the app itself stay as they are.

## License

[BSD-3-Clause](LICENSE)
