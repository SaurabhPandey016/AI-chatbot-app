import type { ApiFailure, ApiSuccess } from "../types/api.js";

export const successResponse = <TData>(data: TData): ApiSuccess<TData> => ({
  success: true,
  data,
});

export const failureResponse = (message: string, code: string): ApiFailure => ({
  success: false,
  message,
  code,
});
