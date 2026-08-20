import type { ErrorBody } from '../contracts/generated/error'

export function jsonResponse(body: object, status = 200): Response {
  return Response.json(body, {
    status,
    headers: { 'cache-control': 'public, max-age=60' },
  })
}

export function errorResponse(
  body: ErrorBody,
  status: 400 | 404 | 500,
): Response {
  return jsonResponse(body, status)
}

function methodNotAllowedResponse(): Response {
  return new Response('Method not allowed.', {
    status: 405,
    headers: { allow: 'GET' },
  })
}

export const rejectWriteMethods = {
  DELETE: methodNotAllowedResponse,
  PATCH: methodNotAllowedResponse,
  POST: methodNotAllowedResponse,
  PUT: methodNotAllowedResponse,
}
