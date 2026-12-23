import * as Path from 'path';
import * as fs from 'fs';
import { XUtil } from '@grandlinex/core';
import {
  isSwaggerRef,
  type SwaggerConfig,
  type SwaggerRPathTypes,
} from '../Meta/SwaggerTypes.js';
import {
  abstractInterfaceTemplate,
  functionInterfaceTemplate,
  functionTemplate,
} from './FunctionTemplate.js';
import { interfaceTemplate } from './InterfaceTemplate.js';
import { dependencies } from '../../../package.json';
import {
  IFTag,
  transformFormInterface,
  transformInterface,
} from './ClientUtil.js';
import functionProps from './FunctionProps.js';
import SwaggerUtil from '../SwaggerUtil.js';
import { getBaseFolder } from '../../PathHelp.js';

const base = process.cwd();
const baseR = `${base}/gen`;
const baseGen = `${baseR}/src`;

function cp(path: string, file: string) {
  const dest = Path.join(path, file);
  const target = Path.join(baseGen, file);
  if (fs.existsSync(dest)) {
    fs.copyFileSync(dest, target);
  } else {
    throw new Error(`Template file not found: ${dest}`);
  }
}

// # undefined, undefined, undefined

function insertHandler(
  conf: SwaggerConfig,
  temp: [string, string, string],
): [string, string, string] {
  const functionList: string[] = [];
  const functionInterfaceList: string[] = [];
  const abstractInterfaceList: string[] = [];

  const routes = Object.keys(conf.paths);

  for (const route of routes) {
    const r = conf.paths[route];
    const types = Object.keys(r) as (keyof SwaggerRPathTypes)[];
    for (const t of types) {
      const cur = r[t];
      if (cur && cur.operationId) {
        functionList.push(
          functionTemplate(cur.operationId, functionProps(route, t, cur)),
        );
        functionInterfaceList.push(
          functionInterfaceTemplate(
            cur.operationId,
            functionProps(route, t, cur),
          ),
        );
        abstractInterfaceList.push(
          abstractInterfaceTemplate(
            cur.operationId,
            functionProps(route, t, cur),
          ),
        );
      } else {
        console.warn(`Missing operationId #${t} @${route}`);
      }
    }
  }

  return [
    temp[0].replace('  /* REPLACE_ME */', functionList.join('\n\n')),
    temp[1].replace('  /* REPLACE_ME */', functionInterfaceList.join('\n\n')),
    temp[2].replace('  /* REPLACE_ME */', abstractInterfaceList.join('\n\n')),
  ];
}

function interfaceHandler(conf: SwaggerConfig): string {
  const interfaceList: string[] = [];
  interfaceList.push("import FormData from 'form-data';\n");
  const routes = Object.keys(conf.paths);

  for (const route of routes) {
    const r = conf.paths[route];
    const types = Object.keys(r) as (keyof SwaggerRPathTypes)[];
    for (const t of types) {
      const cur = r[t];
      if (cur && cur.operationId) {
        if (cur.requestBody?.content?.['application/json']) {
          interfaceList.push(
            ...transformInterface(
              cur.operationId,
              IFTag.RequestBody,
              cur.requestBody.content['application/json'].schema,
            ).map((val) => interfaceTemplate(val.name, val.keys, val.rawType)),
          );
        }
        if (cur.requestBody?.content?.['multipart/form-data']) {
          interfaceList.push(
            ...transformFormInterface(
              cur.operationId,
              IFTag.RequestBody,
              //    cur.requestBody.content['multipart/form-data'].schema,
            ).map((val) => interfaceTemplate(val.name, val.keys, val.rawType)),
          );
        }
        const active = cur.responses?.['200'] || cur.responses?.['201'];
        if (
          active &&
          !isSwaggerRef(active) &&
          active.content?.['application/json']
        ) {
          interfaceList.push(
            ...transformInterface(
              cur.operationId,
              IFTag.Response,
              active.content['application/json'].schema,
            ).map((val) => interfaceTemplate(val.name, val.keys, val.rawType)),
          );
        }
      } else {
        console.warn(`Missing operationId #${t} @${route}`);
      }
    }
  }
  const responses = conf.components?.responses;
  if (responses) {
    const keys = Object.keys(responses);
    for (const resp of keys) {
      const cur = responses[resp];
      if (cur.content?.['application/json']) {
        interfaceList.push(
          ...transformInterface(
            resp,
            '',
            cur.content['application/json'].schema,
          ).map((val) => interfaceTemplate(val.name, val.keys, val.rawType)),
        );
      }
    }
  }

  const schema = conf.components?.schemas;
  if (schema) {
    const keys = Object.keys(schema);
    for (const resp of keys) {
      const cur = schema[resp];
      if (cur) {
        interfaceList.push(
          ...transformInterface(resp, '', cur).map((del) =>
            interfaceTemplate(del.name, del.keys, del.rawType),
          ),
        );
      }
    }
  }

  return interfaceList.join('\n');
}

function buildCon(conf: SwaggerConfig) {
  const template = Path.join(getBaseFolder(), '..', 'res', 'templates');

  const fix = fs.readFileSync(Path.join(template, 'fix.js'), 'utf-8');
  const funcTemo = fs.readFileSync(
    Path.join(template, 'class', 'ApiCon.ts'),
    'utf-8',
  );
  const indexTemp = fs.readFileSync(
    Path.join(template, 'class', 'index.ts'),
    'utf-8',
  );
  const ifTemp = fs.readFileSync(
    Path.join(template, 'class', 'IApiCon.ts'),
    'utf-8',
  );

  const cTemp = fs.readFileSync(
    Path.join(template, 'class', 'CApiCon.ts'),
    'utf-8',
  );

  fs.writeFileSync(Path.join(baseGen, 'index.ts'), indexTemp);
  fs.writeFileSync(Path.join(baseGen, 'ApiTypes.ts'), interfaceHandler(conf));
  const [con, iCon, cCon] = insertHandler(conf, [funcTemo, ifTemp, cTemp]);
  fs.writeFileSync(Path.join(baseGen, 'ApiCon.ts'), con);
  fs.writeFileSync(Path.join(baseGen, 'IApiCon.ts'), iCon);
  fs.writeFileSync(Path.join(baseGen, 'CApiCon.ts'), cCon);
  fs.writeFileSync(Path.join(baseGen, '..', 'fix.js'), fix);
}

function createPackage(name?: string, version?: string) {
  const conf: Record<string, any> = {
    name: name || '@swagger/con',
    version: version || '0.0.1',
    type: 'module',
    exports: {
      '.': {
        import: {
          types: './dist/mjs/index.d.ts',
          default: './dist/mjs/index.js',
        },
        require: {
          types: './dist/cjs/index.d.ts',
          default: './dist/cjs/index.js',
        },
      },
    },
    types: 'dist/cjs/index.d.ts',
    main: 'dist/cjs/index.js',
    module: 'dist/mjs/index.js',
    devDependencies: {
      '@types/node': '22.15.32',
      typescript: '5.9.3',
    },
    peerDependencies: {
      '@grandlinex/base-con': dependencies['@grandlinex/base-con'],
      axios: '>=1.19.0',
      'form-data': '>=4.0.5',
    },
    scripts: {
      build: 'npm run build-mjs && npm run build-cjs && npm run build-fix',
      'build-mjs': 'tsc',
      'build-cjs': 'tsc -p tsconfig-cjs.json',
      'build-fix': 'node ./fix.js',
      buildPack: 'npm run build && npm pack',
    },
  };
  fs.writeFileSync(
    Path.join(baseR, 'package.json'),
    JSON.stringify(conf, null, 2),
  );
  function tsConf(module: boolean) {
    return {
      compilerOptions: {
        jsx: 'react',
        baseUrl: './src',
        declaration: true,
        target: 'ES2024',
        module: module ? 'NodeNext' : 'commonjs',
        outDir: module ? './dist/mjs' : './dist/cjs',
        strict: true,
        ...(module ? { moduleResolution: 'NodeNext' } : {}),
        esModuleInterop: true,
        experimentalDecorators: true,
        emitDecoratorMetadata: true,
        skipLibCheck: true,
        forceConsistentCasingInFileNames: true,
        types: ['reflect-metadata', 'node'],
      },
      exclude: ['node_modules', 'dist'],
      ...(module
        ? {
            'ts-node': {
              esm: true,
            },
          }
        : {}),
    };
  }
  fs.writeFileSync(
    Path.join(baseR, 'tsconfig.json'),
    JSON.stringify(tsConf(true), null, 2),
  );
  fs.writeFileSync(
    Path.join(baseR, 'tsconfig-cjs.json'),
    JSON.stringify(tsConf(false), null, 2),
  );
  const ignore = ['src', 'node_modules', '*.tgz'];
  fs.writeFileSync(Path.join(baseR, '.npmignore'), ignore.join('\n'));
}

export default class SwaggerClient {
  static genAPICConnector(options: {
    conf: SwaggerConfig;
    name?: string;
    version?: string;
    writeMeta?: boolean;
  }) {
    const { name, version, writeMeta, conf } = options;
    const template = Path.join(getBaseFolder(), '..', 'res', 'templates');
    XUtil.createFolderBulk(baseR, baseGen);
    cp(Path.join(template, 'class'), 'index.ts');
    buildCon(conf);
    createPackage(name, version);
    if (writeMeta || writeMeta === undefined) {
      SwaggerUtil.writeMeta(conf, 'JSON', baseR);
    }
  }
}
