import 'reflect-metadata';
import { CoreEntity, type ObjectLike } from '@grandlinex/core';
import type { SSchemaEl, SwaggerRPathConf } from '../Meta/SwaggerTypes.js';
import type { HttpStatusTypes } from '../Meta/SwaggerTypesStatic.js';

export enum ActionMode {
  'DEFAULT',
  'DMZ',
  'DMZ_WITH_USER',
}
const routeKey = Symbol('route');

export type ActionTypes = 'POST' | 'GET' | 'USE' | 'PATCH' | 'DELETE' | 'QUERY';
/**
 * LIST - Response is an array of items
 * SINGLE - Response is a single item (default)
 */
export type ResponseRequestTypes = 'LIST' | 'SINGLE';

export type RouteMeta = {
  pathOverride?: string;
  mode?: ActionMode;
  /**
   * Permissions of the user, all of them are needed. The kernel answers with 403
   * otherwise. Not possible for public routes.
   */
  permission?: string[];
  requestSchema?: SSchemaEl | CoreEntity | string;
  responseSchema?: SSchemaEl | CoreEntity | string;
  /** `LIST`: the body is a list of `requestSchema`. The kernel checks it that way. */
  requestType?: ResponseRequestTypes;
  /** `LIST`: the answer is a list of `responseSchema` */
  responseType?: ResponseRequestTypes;
  responseCodes?: HttpStatusTypes[];
} & SwaggerRPathConf;
export type RouteData = {
  type: ActionTypes;
  path: string;
  meta?: RouteMeta;
};

export const Route = (
  type: RouteData['type'],
  path: RouteData['path'],
  meta?: RouteMeta,
): ClassDecorator => {
  return (target) => {
    const metadata: RouteData = {
      type,
      path,
      meta,
    };
    Reflect.defineMetadata(routeKey, metadata, target.prototype);
  };
};

export function getRouteMeta<T extends ObjectLike>(
  target: T,
): RouteData | undefined {
  return Reflect.getMetadata(routeKey, target.constructor.prototype);
}
