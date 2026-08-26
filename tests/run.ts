import { SwaggerUtil } from '../src/index.js';
import * as path from "node:path";

const meta = SwaggerUtil.readMeta(path.join(import.meta.dirname,'..', 'openapi.json'));

SwaggerUtil.serveMeta(meta, {
    port:9000,
    type: "swagger-ui"
});
