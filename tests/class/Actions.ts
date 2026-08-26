// eslint-disable-next-line max-classes-per-file
import { Entity01 } from './Entity.js';
import { SPath, SPathUtil, SComponent, Route } from '../../src';


@SPath({
  '/': {
    get: {
      description: 'test',
      operationId: 'getTestRoot',
      summary: 'Descritption summary',
      responses: {
        '200': {
          $ref: '#/components/responses/actionOneResponse',
        },
        '201': {
          description: 'Success',
        },
        '400': {
          description: 'Not Found',
        },
      },
    },
  },
})
@SComponent({
  responses: {
    actionOneResponse: {
      ...SPathUtil.contentSchemaFromEntity(new Entity01()),
    },
  },
})
export class ActonOne {}

@SPath(
  {
    '/e/element': {
      post: {
        operationId: 'getElementWithPrefix',
        description: 'test',
        parameters: [
          {
            in: 'query',
            name: 'par',
            required: false,
          },
        ],
        summary: 'Descritption summary',
        requestBody: SPathUtil.jsonBody({
          type: 'object',
          properties: {
            id: {
              type: 'string',
            },
            example: {
              type: 'string',
            },
          },
          required: ['id'],
        }),
        responses: {
          ...SPathUtil.entityResponse(new Entity01(), true),
          ...SPathUtil.defaultResponse('400', '500'),
        },
      },
    },
  },
  '/prefix'
)
@SComponent({
  responses: {
    actionTwoResponse: {
      ...SPathUtil.contentSchemaFromEntity(new Entity01()),
    },
  },
})
export class ActonTwo {}

@SPath({
  '/api/test': {
    post: {
      operationId: 'uploadFile',
      description: 'upload file',
      summary: 'Descritption summary',
      requestBody: SPathUtil.formBody(),
      responses: SPathUtil.jsonResponse(
        '200',
        {
          type: 'object',
          properties: {
            status: {
              type: 'boolean',
            },
            message: {
              type: 'string',
            },
          },
        },
        false,
        '400',
        '500'
      ),
    },
  },
})
export class ActonThree {}

@SPath({
  '/api/test': {
    delete: {
      operationId: 'deleteFile',
      description: 'delete file',
      summary: 'Descritption summary',
      responses: SPathUtil.jsonResponse(
        '200',
        {
          type: 'string'
        },
        false,
        '400',
        '500'
      ),
    },
  },
})
export class ActonFour {}

@Route("POST",'/api/test/:id',{
    operationId: 'postData',
    description: 'upload data',
    summary: 'Description summary',
    requestSchema: {
        type: 'string'
    },
    responseSchema:{
        type: 'string'
    },
    parameters: [
        {
            in:"path",
            name:"id",
            required:true,
        }
    ],
    responseType: "LIST",
    responseCodes: ['200', '400', '500'],
})
export class ActonFive {}

@SComponent({
    schemas: {
         ...SPathUtil.schemaEntryGen(new Entity01()),
    }
})
@Route("QUERY",'/api/test2/dev',{
    operationId: 'queryData2',
    description: 'upload data2',
    summary: 'Description summary',
    requestSchema: {
        type:"object",
        properties: {
            page: {
                type: ["number", "null"]
            }
        },
        required:["page"]
    },
    responseSchema: new Entity01(),
    responseType: "LIST",
    responseCodes: ['200', '400', '500'],
})
export class ActonSix {}
