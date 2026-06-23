import type { RequestHandler } from 'express';
import type { ParamsDictionary } from 'express-serve-static-core';
import type { ParsedQs } from 'qs';
import type { ZodType } from 'zod';

type RequestSchemas = {
  body?: ZodType;
  params?: ZodType;
  query?: ZodType;
};

export const validateRequest = (schemas: RequestSchemas): RequestHandler => {
  return (req, _res, next) => {
    if (schemas.body) {
      req.body = schemas.body.parse(req.body);
    }

    if (schemas.params) {
      req.params = schemas.params.parse(req.params) as ParamsDictionary;
    }

    if (schemas.query) {
      Object.defineProperty(req, 'query', {
        value: schemas.query.parse(req.query) as ParsedQs,
        configurable: true,
        enumerable: true,
        writable: true,
      });
    }

    next();
  };
};
