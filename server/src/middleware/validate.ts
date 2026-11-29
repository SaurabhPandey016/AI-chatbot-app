import type { RequestHandler } from "express";
import type { ZodType } from "zod";

type RequestPart = "body" | "query" | "params";
type RequestSchemas = Partial<Record<RequestPart, ZodType>>;

const REQUEST_PARTS: readonly RequestPart[] = ["body", "query", "params"];

// Preserve Zod's parsed output without mutating Express's request properties.
export const validate = (schemas: RequestSchemas): RequestHandler =>
  (request, response, next): void => {
    const validateRequest = async (): Promise<void> => {
      const validatedRequest: Partial<Record<RequestPart, unknown>> = {};

      for (const part of REQUEST_PARTS) {
        const schema = schemas[part];

        if (schema) {
          validatedRequest[part] = await schema.parseAsync(request[part]);
        }
      }

      response.locals.validatedRequest = validatedRequest;
    };

    void validateRequest().then(
      () => next(),
      (error: unknown) => next(error),
    );
  };
