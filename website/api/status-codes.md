---
outline: deep
---

# Status Codes

Set the HTTP status code of the mocked response.

::: info
The default status code is `200`.
:::

**Standard Apex**

```apex
HttpResponse response = new HttpResponse();
response.setStatusCode(404);
response.setBody('{ "error": "User not found" }');
```

**HTTP Mock Lib**

```apex
new HttpMock()
    .whenGetOn('/api/users/999')
    .body('{ "error": "User not found" }')
    .statusCodeNotFound()
    .mock();
```

## Available Methods {#reference}

| Method | Status code |
| --- | --- |
| [`statusCodeOk()`](#_200-ok) | 200 OK |
| [`statusCodeCreated()`](#_201-created) | 201 Created |
| [`statusCodeAccepted()`](#_202-accepted) | 202 Accepted |
| [`statusCodeNoContent()`](#_204-no-content) | 204 No Content |
| [`statusCodeBadRequest()`](#_400-bad-request) | 400 Bad Request |
| [`statusCodeUnauthorized()`](#_401-unauthorized) | 401 Unauthorized |
| [`statusCodeForbidden()`](#_403-forbidden) | 403 Forbidden |
| [`statusCodeNotFound()`](#_404-not-found) | 404 Not Found |
| [`statusCodeMethodNotAllowed()`](#_405-method-not-allowed) | 405 Method Not Allowed |
| [`statusCodeInternalServerError()`](#_500-internal-server-error) | 500 Internal Server Error |
| [`statusCodeNotImplemented()`](#_501-not-implemented) | 501 Not Implemented |
| [`statusCodeBadGateway()`](#_502-bad-gateway) | 502 Bad Gateway |
| [`statusCodeServiceUnavailable()`](#_503-service-unavailable) | 503 Service Unavailable |
| [`statusCodeGatewayTimeout()`](#_504-gateway-timeout) | 504 Gateway Timeout |
| [`statusCode(Integer)`](#custom) | Any other |
| [`status(String)`](#status-text) | Status text |

## Success

### statusCodeOk {#_200-ok}

`200 OK` - The request worked. This is the default.

**Signature**

```apex
HttpStubbing statusCodeOk();
```

**Example**

```apex
new HttpMock()
    .whenGetOn('/api/users')
    .body('{ "users": [] }')
    .statusCodeOk()
    .mock();
```

### statusCodeCreated {#_201-created}

`201 Created` - A resource was created.

**Signature**

```apex
HttpStubbing statusCodeCreated();
```

**Example**

```apex
new HttpMock()
    .whenPostOn('/api/users')
    .body('{ "id": "123" }')
    .statusCodeCreated()
    .mock();
```

### statusCodeAccepted {#_202-accepted}

`202 Accepted` - The request was accepted and is processed later.

**Signature**

```apex
HttpStubbing statusCodeAccepted();
```

**Example**

```apex
new HttpMock()
    .whenPostOn('/api/jobs')
    .body('{ "jobId": "456", "status": "pending" }')
    .statusCodeAccepted()
    .mock();
```

### statusCodeNoContent {#_204-no-content}

`204 No Content` - The request worked and there is no body.

**Signature**

```apex
HttpStubbing statusCodeNoContent();
```

**Example**

```apex
new HttpMock()
    .whenDeleteOn('/api/users/123')
    .body('')
    .statusCodeNoContent()
    .mock();
```

## Client Errors

### statusCodeBadRequest {#_400-bad-request}

`400 Bad Request` - The request is not valid.

**Signature**

```apex
HttpStubbing statusCodeBadRequest();
```

**Example**

```apex
new HttpMock()
    .whenPostOn('/api/users')
    .body('{ "error": "Invalid email format" }')
    .statusCodeBadRequest()
    .mock();
```

### statusCodeUnauthorized {#_401-unauthorized}

`401 Unauthorized` - Authentication is missing or not valid.

**Signature**

```apex
HttpStubbing statusCodeUnauthorized();
```

**Example**

```apex
new HttpMock()
    .whenGetOn('/api/users')
    .body('{ "error": "Authentication required" }')
    .statusCodeUnauthorized()
    .mock();
```

### statusCodeForbidden {#_403-forbidden}

`403 Forbidden` - Access is denied.

**Signature**

```apex
HttpStubbing statusCodeForbidden();
```

**Example**

```apex
new HttpMock()
    .whenGetOn('/api/admin')
    .body('{ "error": "Access denied" }')
    .statusCodeForbidden()
    .mock();
```

### statusCodeNotFound {#_404-not-found}

`404 Not Found` - The resource does not exist.

**Signature**

```apex
HttpStubbing statusCodeNotFound();
```

**Example**

```apex
new HttpMock()
    .whenGetOn('/api/users/999')
    .body('{ "error": "User not found" }')
    .statusCodeNotFound()
    .mock();
```

### statusCodeMethodNotAllowed {#_405-method-not-allowed}

`405 Method Not Allowed` - The resource does not support this HTTP method.

**Signature**

```apex
HttpStubbing statusCodeMethodNotAllowed();
```

**Example**

```apex
new HttpMock()
    .whenPatchOn('/api/immutable-resource')
    .body('{ "error": "PATCH not allowed" }')
    .statusCodeMethodNotAllowed()
    .mock();
```

## Server Errors

### statusCodeInternalServerError {#_500-internal-server-error}

`500 Internal Server Error` - The server failed.

**Signature**

```apex
HttpStubbing statusCodeInternalServerError();
```

**Example**

```apex
new HttpMock()
    .whenGetOn('/api/users')
    .body('{ "error": "Internal server error" }')
    .statusCodeInternalServerError()
    .mock();
```

### statusCodeNotImplemented {#_501-not-implemented}

`501 Not Implemented` - The server does not support this feature.

**Signature**

```apex
HttpStubbing statusCodeNotImplemented();
```

**Example**

```apex
new HttpMock()
    .whenPostOn('/api/v2/feature')
    .body('{ "error": "Not implemented" }')
    .statusCodeNotImplemented()
    .mock();
```

### statusCodeBadGateway {#_502-bad-gateway}

`502 Bad Gateway` - The server got an invalid response from another server.

**Signature**

```apex
HttpStubbing statusCodeBadGateway();
```

**Example**

```apex
new HttpMock()
    .whenGetOn('/api/external')
    .body('{ "error": "Bad gateway" }')
    .statusCodeBadGateway()
    .mock();
```

### statusCodeServiceUnavailable {#_503-service-unavailable}

`503 Service Unavailable` - The service is temporarily unavailable.

**Signature**

```apex
HttpStubbing statusCodeServiceUnavailable();
```

**Example**

```apex
new HttpMock()
    .whenGetOn('/api/users')
    .body('{ "error": "Service unavailable" }')
    .statusCodeServiceUnavailable()
    .mock();
```

### statusCodeGatewayTimeout {#_504-gateway-timeout}

`504 Gateway Timeout` - The server did not get a response from another server in time.

**Signature**

```apex
HttpStubbing statusCodeGatewayTimeout();
```

**Example**

```apex
new HttpMock()
    .whenGetOn('/api/slow-endpoint')
    .body('{ "error": "Gateway timeout" }')
    .statusCodeGatewayTimeout()
    .mock();
```

## statusCode {#custom}

Set any other status code.

**Signature**

```apex
HttpStubbing statusCode(Integer statusCode);
```

**Example**

```apex
new HttpMock()
    .whenGetOn('/api/users')
    .body('{ "error": "Too many requests" }')
    .statusCode(429)
    .mock();
```

## status {#status-text}

Set the status text, which your code reads with `getStatus()`. It is separate from the status code and is not set by default.

**Signature**

```apex
HttpStubbing status(String status);
```

**Example**

```apex
new HttpMock()
    .whenGetOn('/api/users')
    .statusCodeServiceUnavailable()
    .status('Service Unavailable')
    .mock();
```
