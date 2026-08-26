import type {
  HttpStatusTypes,
  SContentEncoding,
  SDataFormat,
  SDataType,
  SMediaType,
} from './SwaggerTypesStatic.js';

export const OPENAPI_VERSION = '3.2.0';
export type OpenApiVersion = typeof OPENAPI_VERSION;

export type SwaggerPathInput = {
  path: SwaggerRPath;
  prefix?: string;
};

export type SwaggerRRef = {
  $ref: string;
};

export function isSwaggerRef(o: unknown): o is SwaggerRRef {
  const a: any = o;
  return typeof a === 'object' && !!a?.$ref;
}

export type SwaggerRPathConfResponseDef = SwaggerCompResponse | SwaggerRRef;

export type SwaggerRPath = SKey<SwaggerRPathTypes>;
export type SwaggerRPathConfResponse = {
  [K in HttpStatusTypes]?: SwaggerRPathConfResponseDef;
};

export interface SwaggerRPathReqBody {
  content?: SwaggerContent;
  description?: string;
}

export interface SwaggerRPathParameter {
  content?: SwaggerContent;
  description?: string;
  name: string;
  required: boolean;
  schema?: SSchemaEl;
  in?: 'query' | 'header' | 'path';
}

export interface SwaggerRPathConf {
  responses?: SwaggerRPathConfResponse;
  description?: string;
  summary?: string;
  tags?: string[];
  operationId?: string;
  requestBody?: SwaggerRPathReqBody;
  parameters?: SwaggerRPathParameter[];
  deprecated?: boolean;
}

export interface SwaggerRPathTypes {
  get?: SwaggerRPathConf;
  post?: SwaggerRPathConf;
  patch?: SwaggerRPathConf;
  delete?: SwaggerRPathConf;
  query?: SwaggerRPathConf;
}

export interface SwaggerRInfoLicence {
  name: string;
  url?: string;
}

export interface SwaggerRServer {
  url: string;
  description?: string;
  variables?: string | string[];
}

export interface SwaggerRInfo {
  title: string;
  description?: string;
  termsOfService?: string;
  version: string;
  license?: SwaggerRInfoLicence;
}
export type SSchemaElObj = {
  type: SDataType | SDataType[];
  /**
   * @deprecated Deprecated since OpenAPI 3.1, use {@link SSchemaElObj.examples} instead.
   */
  example?: unknown;
  examples?: unknown[];
  format?: SDataFormat;
  contentMediaType?: SMediaType;
  contentEncoding?: SContentEncoding;
  description?: string;
  properties?: {
    [key: string]: SSchemaEl;
  };
  items?: SSchemaEl;
  required?: string[];
  enum?: string[];
  deprecated?: boolean;
};
export type SSchemaEl = SSchemaElObj | SwaggerRRef;

export type SwaggerContent = {
  [K in SMediaType]?: {
    schema: SSchemaEl;
  };
};
export type SwaggerCompResponse = {
  description?: string;
  content?: SwaggerContent;
};
export type SwaggerComSecuritySchemes = {
  in?: 'query' | 'header' | 'cookie';
  scheme: string;
  type: 'apiKey' | 'http' | 'oauth2' | 'openIdConnect';
  bearerFormat?: string | 'JWT';
  description?: string;
};

export interface SKey<T> {
  [key: string]: T;
}

export interface SwaggerConfigComponents {
  securitySchemes?: SKey<SwaggerComSecuritySchemes>;
  responses?: SKey<SwaggerCompResponse>;
  schemas?: SKey<SSchemaEl>;
}

export interface SwaggerConfig {
  openapi: OpenApiVersion;
  info: SwaggerRInfo;
  servers?: SwaggerRServer[];
  paths: SwaggerRPath;
  security?: [SKey<any[]>];
  tags?: string[];
  components?: SwaggerConfigComponents;
}

/**
 * Caller facing shape of {@link SwaggerConfig}. `openapi` may be omitted because
 * swagger-mate always normalizes it to {@link OPENAPI_VERSION}.
 */
export type SwaggerConfigInput = Omit<SwaggerConfig, 'openapi'> & {
  openapi?: OpenApiVersion;
};

export interface MergeInputType {
  path: SwaggerPathInput | undefined;
  comp: SwaggerConfigComponents | undefined;
}
