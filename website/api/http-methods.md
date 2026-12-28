---
outline: deep
---

# HTTP Methods

Choose the HTTP method and endpoint to mock.

Each `when...On` method starts a new response. The methods after it describe that response.

**Signature**

```apex
HttpStubbing whenGetOn(String endpointToMock);
HttpStubbing whenPostOn(String endpointToMock);
HttpStubbing whenPutOn(String endpointToMock);
HttpStubbing whenPatchOn(String endpointToMock);
HttpStubbing whenDeleteOn(String endpointToMock);
HttpStubbing whenHeadOn(String endpointToMock);
HttpStubbing whenTraceOn(String endpointToMock);
HttpStubbing whenMethodOn(String method, String endpointToMock);
```

**Standard Apex**

```apex
@IsTest
private class UserMock implements HttpCalloutMock {
    public HttpResponse respond(HttpRequest request) {
        HttpResponse response = new HttpResponse();
        response.setHeader('Content-Type', 'application/json');

        if (request.getMethod() == 'GET') {
            response.setBody('{ "id": "123", "name": "John" }');
            response.setStatusCode(200);
        } else if (request.getMethod() == 'POST') {
            response.setBody('{ "id": "456" }');
            response.setStatusCode(201);
        }

        return response;
    }
}

Test.setMock(HttpCalloutMock.class, new UserMock());
```

**HTTP Mock Lib**

```apex
new HttpMock()
    .whenGetOn('/api/v1/users')
        .body('{ "id": "123", "name": "John" }')
    .whenPostOn('/api/v1/users')
        .body('{ "id": "456" }')
        .statusCodeCreated()
    .mock();
```

## whenGetOn {#get}

Mock a request that reads data.

**Signature**

```apex
HttpStubbing whenGetOn(String endpointToMock);
```

**Example**

```apex
new HttpMock()
    .whenGetOn('/api/v1/users/123')
    .body('{ "id": "123", "name": "John" }')
    .mock();
```

## whenPostOn {#post}

Mock a request that creates a resource.

**Signature**

```apex
HttpStubbing whenPostOn(String endpointToMock);
```

**Example**

```apex
new HttpMock()
    .whenPostOn('/api/v1/users')
    .body('{ "id": "456" }')
    .statusCodeCreated()
    .mock();
```

## whenPutOn {#put}

Mock a request that replaces a resource.

**Signature**

```apex
HttpStubbing whenPutOn(String endpointToMock);
```

**Example**

```apex
new HttpMock()
    .whenPutOn('/api/v1/users/123')
    .body('{ "id": "123", "updated": true }')
    .mock();
```

## whenPatchOn {#patch}

Mock a request that updates a part of a resource.

**Signature**

```apex
HttpStubbing whenPatchOn(String endpointToMock);
```

**Example**

```apex
new HttpMock()
    .whenPatchOn('/api/v1/users/123')
    .body('{ "updated": true }')
    .mock();
```

## whenDeleteOn {#delete}

Mock a request that removes a resource.

**Signature**

```apex
HttpStubbing whenDeleteOn(String endpointToMock);
```

**Example**

```apex
new HttpMock()
    .whenDeleteOn('/api/v1/users/123')
    .body('')
    .statusCodeNoContent()
    .mock();
```

## whenHeadOn {#head}

Mock a request that reads only the headers.

**Signature**

```apex
HttpStubbing whenHeadOn(String endpointToMock);
```

**Example**

```apex
new HttpMock()
    .whenHeadOn('/api/v1/users/123')
    .body('')
    .header('Content-Length', '1234')
    .mock();
```

## whenTraceOn {#trace}

Mock a diagnostic request.

**Signature**

```apex
HttpStubbing whenTraceOn(String endpointToMock);
```

**Example**

```apex
new HttpMock()
    .whenTraceOn('/api/v1/debug')
    .body('TRACE /api/v1/debug HTTP/1.1')
    .mock();
```

## whenMethodOn {#any-method}

Mock a request when the HTTP method is only known at runtime, for example in a shared test helper.

**Signature**

```apex
HttpStubbing whenMethodOn(String method, String endpointToMock);
```

**Example**

```apex
private static void mockSuccess(String method, String endpoint) {
    new HttpMock()
        .whenMethodOn(method, endpoint)
        .body('{ "success": true }')
        .mock();
}
```

`whenMethodOn('GET', '/api/v1/users')` is the same as `whenGetOn('/api/v1/users')`.

::: warning
The method name is case-sensitive and must match the one set on the request. A mock for `'get'` does not answer a `GET` request.
:::

## Multiple Methods

Mock several methods and endpoints in one chain.

**Example**

```apex
new HttpMock()
    .whenPostOn('/api/v1/users')
        .body('{ "id": "123" }')
        .statusCodeCreated()
    .whenGetOn('/api/v1/users/123')
        .body('{ "id": "123", "name": "John" }')
    .mock();
```

To mock the same method and endpoint more than once, see [Response Order](/api/response-order).

## Endpoint Matching

A mock matches when the request endpoint **contains** the mocked path, so `/v1/users` matches `callout:Example_API/v1/users?active=true`. When several mocks match, the longest path answers. See [Endpoint Matching](/api/endpoint-matching).
