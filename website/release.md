---
outline: deep
---

# Changelog

## v1.4.0

*28 December 2027*

**New Features**

- **Mocking Any HTTP Method** — `whenMethodOn(String method, String endpointToMock)` takes the HTTP method as an argument, for tests where it is only known at runtime. The method name is case-sensitive. See [whenMethodOn](/api/http-methods#any-method).

**Changes**

- Salesforce API version updated from 67.0 to 68.0.

## v1.3.0

*17 August 2026*

**New Features**

- **Exception Throwing** — `throwsException()` and `throwsException(Exception error)` make a callout fail instead of returning a response. The exception takes its place in the response order, so retries can be tested step by step. A callout that throws still counts as a request. See [Exceptions](/api/exceptions).
- **Request Capture** — `requestsTo()` now also returns the `HttpRequest` objects your code sent: `captured()` for all of them, in order, and `last()` for the most recent one. See [Requests](/api/requests).
- **Per-Method Request Assertions** — `capturedGets()` … `capturedHeads()` and `lastGet()` … `lastHead()`, for endpoints that serve several HTTP methods. Available for GET, POST, PUT, PATCH, DELETE, TRACE and HEAD. See [Requests](/api/requests).
- **Status Text** — `status(String status)` sets the text returned by `getStatus()`. See [Status Text](/api/status-codes#status-text).

**Changes**

- The `btcdev` unlocked package is built from a dedicated `package/` directory, where `HttpMock` is `global`. The `force-app/` source, used for direct deploys and copy-paste installs, declares the class `public`.
- Internals simplified with no change in behavior: dead code and redundant state removed, and request counts derived from the captured requests.
- Salesforce API version updated from 65.0 to 67.0.

## v1.2.0

*26 December 2025*

**Breaking Changes**

- `getRequestCount()` is replaced by `requestsTo()`:

```apex
// Before (v1.1.x)
Assert.areEqual(2, HttpMock.getRequestCount('GET', '/api/v1'));

// After (v1.2.0)
Assert.areEqual(2, HttpMock.requestsTo('/api/v1').get());
```

- The `HttpMockLib` interface is renamed to `HttpStubbing`. This only affects code that uses the interface type directly.

**New Features**

- **Static Resource Support** — `staticResource(String staticResourceName)` loads the response body from a Static Resource. If it does not exist, a `StaticResourceNotFoundException` is thrown. See [staticResource](/api/response-body#static-resource).
- **Request Assertions** — `requestsTo(String endpoint)` counts the requests sent to an endpoint: `all()`, `get()`, `post()`, `put()`, `patch()`, `deletex()`, `trace()` and `head()`. See [Requests](/api/requests).
- **Unlocked Package** — HTTP Mock Lib is available as an unlocked package with the `btcdev` namespace. See [Installation](/installation).

**Changes**

- The `HttpMock` class is `global` instead of `public`, so it can be used from managed and unlocked packages.
- All fluent methods return the `HttpStubbing` interface.
- Requests are tracked by endpoint instead of by method.
- The test class uses `@IsTest(IsParallel=true)` for faster test runs.
- PMD suppressions added for `FieldDeclarationsShouldBeAtStart`, `CognitiveComplexity` and `CyclomaticComplexity`.
- Salesforce API version updated from 57.0 to 65.0.
