import { AwsSigv4Auth, AwsSigv4CliProfileAuth, AwsSigv4InlineAuth } from "types/auth";
import { Request } from "types/request";

/**
 * Set the auth type of a request.
 *
 * @param request The request object to update.
 * @param type The auth type.
 */
export function setAuthType(request: Request, type: string) {
  switch (type) {
    case 'aws_sigv4':
      request.auth = {
        type,
        source: 'aws_cli_profile',
        profile: 'default',
      } as AwsSigv4Auth;
      break;

    default:
      delete request.auth;
  }
}

/**
 * Sets the AWS auth credentials source of a request.
 *
 * @param request The request object to update
 * @param value The credentials source to use.
 */
export function setAwsCredsSource(request: Request, value: string) {
  if (!request) {
    return;
  }

  const auth = request.auth as AwsSigv4Auth;

  switch (value) {
    case 'aws_cli_profile':
      request.auth = {
        type: 'aws_sigv4',
        source: 'aws_cli_profile',
        profile: 'default',
        region: auth?.region,
        service: auth?.service,
      } as AwsSigv4CliProfileAuth;
      break;

    case 'inline':
      request.auth = {
        type: 'aws_sigv4',
        source: 'inline',
        region: auth?.region,
        service: auth?.service,
      } as AwsSigv4InlineAuth;
      break;
  }
}

/**
 * Adds a new empty request header to the selected request.
 *
 * @param request The request object to update.
 */
export function addEmptyHeader(request: Request) {
  if (!request) {
    return;
  }

  if (!request.headers) {
    request.headers = [];
  }

  request.headers.push({key: '', value: '', enabled: true});
}

/**
 * Updates header key of a request.
 *
 * @param request The request to update.
 * @param index The index of the header.
 * @param value The value to use.
 */
export function updateHeaderKey(request: Request, index: number, value: string) {
  if (!request || !Array.isArray(request.headers)) {
    return;
  }

  if (index < 0 || index > request.headers.length - 1) {
    return;
  }

  request.headers[index].key = value;
}

/**
 * Updates header value of a request.
 *
 * @param request The request to update.
 * @param index The index of the header.
 * @param value The value to use.
 */
export function updateHeaderValue(request: Request, index: number, value: string) {
  if (!request || !Array.isArray(request.headers)) {
    return;
  }

  if (index < 0 || index > request.headers.length - 1) {
    return;
  }

  request.headers[index].value = value;
}

/**
 * Toggles a request header on or off.
 *
 * @param request The request to update.
 * @param index The index of the header.
 */
export function toggleHeader(request: Request, index: number) {
  if (!request || !Array.isArray(request.headers)) {
    return;
  }

  if (index < 0 || index > request.headers.length - 1) {
    return;
  }

  request.headers[index].enabled = !request.headers[index].enabled;
}

/**
 * Deletes a header of a request.
 *
 * @param request The request to update.
 * @param index The index of the header.
 */
export function deleteHeader(request: Request, index: number) {
  if (!request || !Array.isArray(request.headers)) {
    return;
  }

  if (request.headers && request.headers[index]) {
    request.headers.splice(index, 1);
    if (request.headers.length === 0) {
      delete request.headers;
    }
  }
}
