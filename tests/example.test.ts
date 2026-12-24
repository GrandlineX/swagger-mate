import { describe ,expect ,test } from "vitest"
import { readFileSync } from 'node:fs';
import { Server } from 'net';
import axios from 'axios';
import {
  getSPath,
  getSwaggerMeta,
  SPathUtil,
  SwaggerUtil,
  SwaggerClient,
  getSComponent,
  Swagger,
  ESchemaEditor,
  OPENAPI_VERSION,
  type RouteMeta,
  type SwaggerConfig,
} from '../src/index.js';
import Root from './class/Root.js';
import {ActonOne, ActonTwo, ActonThree, ActonFour, ActonFive, ActonSix} from './class/Actions.js';
import { readArgs } from '../src/cli/args.js';
import { Entity01 } from './class/Entity.js';

const root = new Root();
const elements = [new ActonOne(), new ActonTwo(), new ActonThree(),new ActonFour(),new ActonFive(),new ActonSix()];
describe('MetaValidation', () => {
  test('root', () => {
    const meta = getSwaggerMeta(root);
    expect(meta).not.toBeUndefined();
  });
  test('call-1', () => {
    const meta = getSPath(elements[0]);
    const comp = getSComponent(elements[0]);
    expect(meta).not.toBeUndefined();
    expect(comp).not.toBeUndefined();
  });
  test('call-2', () => {
    const meta = getSPath(elements[1]);
    expect(meta).not.toBeUndefined();
  });
  test('call-write', () => {
    const meta = SwaggerUtil.metaExtractor(root, true, ...elements);

    expect(meta).not.toBeUndefined();

    if (meta) {
      SwaggerUtil.writeMeta(meta, 'JSON');
      SwaggerUtil.writeMeta(meta, 'YAML');
    }
  });
  test('schema', () => {
    expect(SPathUtil.entityResponse(new Entity01())).not.toBeNull();
  });
});

@Swagger({
  info: { title: 'NoVersion', version: '0.0.1' },
  paths: {},
})
class NoVersionRoot {}

describe('OpenAPI 3.2.0', () => {
  test('injects version when omitted', () => {
    const meta = SwaggerUtil.metaExtractor(new NoVersionRoot(), false);
    expect(meta?.openapi).toBe(OPENAPI_VERSION);
  });

  test('mergeConfig normalizes a legacy 3.0.3 spec', () => {
    const legacy = {
      openapi: '3.0.3',
      info: { title: 'Legacy', version: '0.0.1' },
      paths: {},
    } as unknown as SwaggerConfig;
    expect(SwaggerUtil.mergeConfig(legacy, []).openapi).toBe(OPENAPI_VERSION);
  });

  test('entity schema uses type arrays instead of nullable', () => {
    const schema = ESchemaEditor.schemaFromEntity(new Entity01());
    expect(JSON.stringify(schema)).not.toContain('nullable');
    expect(schema?.properties?.count).toEqual({ type: ['integer', 'null'] });
    expect(schema?.properties?.title).toEqual({ type: 'string' });
  });
});

describe('Client Gen', () => {
  const meta = SwaggerUtil.metaExtractor(root, true, ...elements);
  test('call-write', () => {
    expect(meta).not.toBeUndefined();

    if (meta) {
      SwaggerClient.genAPICConnector({conf: meta});
    }
  });
  test.each(['tsconfig.json', 'tsconfig-cjs.json'])('%s needs only types the package has', (file) => {
    const read = (name: string) => JSON.parse(readFileSync(`gen/${name}`, 'utf8'));
    const { devDependencies, peerDependencies } = read('package.json');
    const known = Object.keys({ ...devDependencies, ...peerDependencies });
    const missing = read(file).compilerOptions.types.filter(
      (name: string) => !known.includes(name) && !known.includes(`@types/${name}`),
    );
    expect(missing).toEqual([]);
  });
});

describe('WebInterface', () => {
  const meta = SwaggerUtil.metaExtractor(root, true, ...elements);
  let app: null | Server = null;
  test('start', async () => {
    expect(meta).not.toBeUndefined();
    if (meta) {
      app = await SwaggerUtil.serveMeta(meta, {port: 9009});
    }
    expect(app).not.toBeNull();
  });

  test('calls', async () => {
    if (app) {
      const base = await axios.get('http://localhost:9009/');
      expect(base.status).toBe(200);
      const dev = await axios.get('http://localhost:9009/spec');
      expect(dev.status).toBe(200);
    }
  });
  test('stop', async () => {
    if (app) {
      app.close();
    }
  });
});

describe('permission', () => {
  const meta = (responses?: RouteMeta['responses']) =>
    SwaggerUtil.routeToSwaggerPath({
      type: 'GET',
      path: '/admin',
      meta: { permission: ['admin'], responses },
    })['/admin'].get?.responses;

  test('adds the answer 403', () => {
    expect(Object.keys(meta()!)).toEqual(['200', '403']);
  });

  test('keeps an answer of your own and does not change it', () => {
    const own = { '200': { description: 'a' }, '403': { description: 'b' } };
    expect(meta(own)).toEqual(own);
    const list = { '200': { description: 'a' } };
    expect(Object.keys(meta(list)!)).toEqual(['200', '403']);
    expect(Object.keys(list)).toEqual(['200']);
  });

  test('a route without permissions stays as it is', () => {
    const { responses } = SwaggerUtil.routeToSwaggerPath({
      type: 'GET',
      path: '/open',
      meta: { permission: [] },
    })['/open'].get!;
    expect(Object.keys(responses!)).toEqual(['200']);
  });
});

describe('request body and deprecated', () => {
  const path = (meta: RouteMeta) =>
    SwaggerUtil.routeToSwaggerPath({ type: 'POST', path: '/list', meta })[
      '/list'
    ].post!;
  const body = (meta: RouteMeta) =>
    path(meta).requestBody?.content?.['application/json']?.schema;
  const $ref = '#/components/schemas/Entity01';
  const item = { type: 'string' } as const;

  test.each([
    ['entity', new Entity01(), { $ref }],
    ['reference', $ref, { $ref }],
    ['schema', item, item],
  ])('%s: only requestType makes a list', (_, requestSchema, single) => {
    const list = { type: 'array', items: single };
    expect(body({ requestSchema })).toEqual(single);
    expect(body({ requestSchema, responseType: 'LIST' })).toEqual(single);
    expect(body({ requestSchema, requestType: 'SINGLE' })).toEqual(single);
    expect(body({ requestSchema, requestType: 'LIST' })).toEqual(list);
  });

  test('requestType does not change the answer', () => {
    const { responses } = path({ responseSchema: item, requestType: 'LIST' });
    expect(responses?.['200']).toMatchObject({
      content: { 'application/json': { schema: item } },
    });
  });

  test('deprecated is part of the file', () => {
    expect(path({ deprecated: true }).deprecated).toBe(true);
    expect(JSON.stringify(path({}))).not.toContain('deprecated');
  });
});

describe('path prefix', () => {
  const conf: SwaggerConfig = {
    openapi: OPENAPI_VERSION,
    info: { title: 'Shop', version: '1.0.0' },
    paths: { '/card': { get: { operationId: 'getCard' } }, '/': {} },
  };

  test.each(['/s/shop', 's/shop', '/s/shop/', '//s//shop//'])(
    'puts %s in front of all paths',
    (prefix) => {
      const result = SwaggerUtil.withPathPrefix(conf, prefix);
      expect(Object.keys(result.paths)).toEqual(['/s/shop/card', '/s/shop/']);
      expect(result.paths['/s/shop/card']).toBe(conf.paths['/card']);
      expect(result.info).toBe(conf.info);
      expect(Object.keys(conf.paths)).toEqual(['/card', '/']);
    },
  );

  test.each(['', '/'])('"%s" changes nothing', (prefix) => {
    expect(SwaggerUtil.withPathPrefix(conf, prefix)).toEqual(conf);
  });

  test('the argument counts more than the package.json', () => {
    expect(readArgs(['--build', '--main'], '/a')).toEqual({
      prefix: '/a',
      rest: ['--build', '--main'],
    });
    expect(readArgs(['--prefix', '/b', '--serve'], '/a')).toEqual({
      prefix: '/b',
      rest: ['--serve'],
    });
    expect(readArgs(['--serve', 'scalar', '--prefix=/b'])).toEqual({
      prefix: '/b',
      rest: ['--serve', 'scalar'],
    });
    expect(readArgs(['--prefix='], '/a').prefix).toBe('');
    expect(readArgs([]).prefix).toBe('');
  });

  test('refuses a missing or wrong value', () => {
    expect(() => readArgs(['--prefix'])).toThrow('needs a path');
    expect(() => readArgs(['--prefix', '--serve'])).toThrow('needs a path');
    expect(() => readArgs([], 5)).toThrow('must be a text');
  });
});
