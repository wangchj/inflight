import { InvokeError } from "./invoke-error";

export interface InvokeResponse {
  success: boolean;
  result?: any;
  error?: InvokeError;
}
