import type { ErrorResponse } from "@lottilog/shared";
import type { Request, RequestHandler } from "express";
import type { ParamsDictionary } from "express-serve-static-core";
import type { z } from "zod";

/** A request whose body was already checked by validateBody(). */
export type ValidatedRequest<Body> = Request<ParamsDictionary, unknown, Body>;

/**
 * Express middleware: parses the body with a shared zod schema. Invalid
 * bodies get a 400 listing each problem; valid ones replace req.body with
 * the parsed value (trimmed strings, unknown keys dropped).
 */
export function validateBody(schema: z.ZodType): RequestHandler {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const body: ErrorResponse = {
        error: "Invalid request body",
        issues: result.error.issues.map((issue) => ({
          path: issue.path.join("."),
          message: issue.message,
        })),
      };
      res.status(400).json(body);
      return;
    }
    req.body = result.data;
    next();
  };
}
