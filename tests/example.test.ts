import { describe ,expect ,test } from "vitest"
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
  type SwaggerConfig,
} from '../src/index.js';
import Root from './class/Root.js';
import {ActonOne, ActonTwo, ActonThree, ActonFour, ActonFive, ActonSix} from './class/Actions.js';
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
