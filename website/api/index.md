---
outline: deep
---

# Overview

All methods of HTTP Mock Lib in one place.

## How It Works

1. **Choose the method and endpoint** with a `when...On` method
2. **Describe the response** - body, status code, headers, or an exception
3. **Activate the mock** with `mock()`
4. **Verify the requests** with `HttpMock.requestsTo()`

**Example**

```apex
new HttpMock()
    .whenPostOn('/api/v1/users')      // 1. Method and endpoint
    .body('{ "id": "123" }')          // 2. Response
    .statusCodeCreated()
    .header('X-Request-ID', 'abc-123')
    .mock();                          // 3. Activate

Test.startTest();
new UserApi().createUser('Jane');
Test.stopTest();

Assert.areEqual(1, HttpMock.requestsTo('/api/v1/users').post(), 'One POST should be sent'); // 4. Verify
```

::: warning
Nothing is mocked until `mock()` is called. Without it the callout fails, because Apex tests can't make real callouts.
:::

## Mocking Methods

Every method except `mock()` returns `HttpStubbing`, so calls can be chained.

### HTTP Methods

See [HTTP Methods](/api/http-methods).

```apex
HttpStubbing whenGetOn(String endpointToMock);
HttpStubbing whenPostOn(String endpointToMock);
HttpStubbing whenPutOn(String endpointToMock);
HttpStubbing whenPatchOn(String endpointToMock);
HttpStubbing whenDeleteOn(String endpointToMock);
HttpStubbing whenTraceOn(String endpointToMock);
HttpStubbing whenHeadOn(String endpointToMock);
HttpStubbing whenMethodOn(String method, String endpointToMock);
```

### Response Body

See [Response Body](/api/response-body).

```apex
HttpStubbing body(Object body);
HttpStubbing body(String body);
HttpStubbing body(Blob body);
HttpStubbing staticResource(String staticResourceName);
```

### Content Types

See [Content Types](/api/content-types).

```apex
HttpStubbing contentTypePlainText();
HttpStubbing contentTypeHtml();
HttpStubbing contentTypeCsv();
HttpStubbing contentTypeJson();
HttpStubbing contentTypeXml();
HttpStubbing contentTypePdf();
HttpStubbing contentTypeFormUrlencoded();
HttpStubbing contentType(String contentType);
```

### Status Codes

See [Status Codes](/api/status-codes).

```apex
HttpStubbing statusCodeOk();
HttpStubbing statusCodeCreated();
HttpStubbing statusCodeAccepted();
HttpStubbing statusCodeNoContent();
HttpStubbing statusCodeBadRequest();
HttpStubbing statusCodeUnauthorized();
HttpStubbing statusCodeForbidden();
HttpStubbing statusCodeNotFound();
HttpStubbing statusCodeMethodNotAllowed();
HttpStubbing statusCodeInternalServerError();
HttpStubbing statusCodeNotImplemented();
HttpStubbing statusCodeBadGateway();
HttpStubbing statusCodeServiceUnavailable();
HttpStubbing statusCodeGatewayTimeout();
HttpStubbing statusCode(Integer statusCode);
HttpStubbing status(String status);
```

### Headers

See [Headers](/api/headers).

```apex
HttpStubbing header(String key, String value);
```

### Exceptions

See [Exceptions](/api/exceptions).

```apex
HttpStubbing throwsException();
HttpStubbing throwsException(Exception error);
```

### Activation

```apex
void mock();
```

## Request Methods

`HttpMock.requestsTo(String endpoint)` returns the requests sent to an endpoint. See [Requests](/api/requests).

```apex
// Count
Integer all();
Integer get();
Integer post();
Integer put();
Integer patch();
Integer deletex(); // delete is a reserved keyword
Integer trace();
Integer head();

// All requests
List<HttpRequest> captured();
List<HttpRequest> capturedGets();
List<HttpRequest> capturedPosts();
List<HttpRequest> capturedPuts();
List<HttpRequest> capturedPatches();
List<HttpRequest> capturedDeletes();
List<HttpRequest> capturedTraces();
List<HttpRequest> capturedHeads();

// Last request
HttpRequest last();
HttpRequest lastGet();
HttpRequest lastPost();
HttpRequest lastPut();
HttpRequest lastPatch();
HttpRequest lastDelete();
HttpRequest lastTrace();
HttpRequest lastHead();
```
