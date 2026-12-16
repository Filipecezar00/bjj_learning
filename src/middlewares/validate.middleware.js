import { AppError } from "../utils/AppError.js";

/**
 * @param {import("zod").ZodType} schema
 * @param {"body" | "params" | "query"} source
 */
export function validate(schema, source = "body") {
  return (req, res, next) => {
    const result = schema.safeParse(req[source]);

    if (!result.success) {
      const issue = result.error.issues[0];
      const field = issue.path.length > 0 ? `${issue.path.join(".")}: ` : "";
      throw new AppError(`${field}${issue.message}`, 400);
    }

    if (source !== "query") {
      req[source] = result.data;
    }

    return next();
  };
}