---
name: http-mock-lib-testing
description: Mocking HTTP callouts in Apex tests with HTTP Mock Lib (HttpMock.cls). Use when writing or fixing @IsTest classes for code that sends an HttpRequest, calls a Named Credential or a REST API, when simulating error status codes, timeouts, retries or several endpoints, when asserting the request body or headers, or instead of writing a class that implements HttpCalloutMock, in a project that contains HttpMock.cls or uses the btcdev package.
---

# HTTP Mock Lib: Testing Callouts

`new HttpMock().whenGetOn('/path')...mock()` says what each endpoint returns. `HttpMock.requestsTo(...)` shows what the code sent.

## Rules

1. Don't write classes that implement `HttpCalloutMock`, and don't call `Test.setMock` yourself. `.mock()` does it.
2. End the chain with `.mock()`. Without it the callout fails, because tests can't make real callouts.
3. Put everything in one chain, in the test method or a helper method.
4. Assert what the code does with the response, and what it sent. A test that only checks the status code it mocked proves nothing.
5. Cover at least one error response for every integration.
6. If the library is installed as the `btcdev` package, write `btcdev.HttpMock`.

## Example

Production code:

```apex
public with sharing class ShipmentService {
    public static final String ENDPOINT = 'callout:Courier_API/api/v2/shipments';

    public class ShipmentException extends Exception {
    }

    public String register(String orderNumber) {
        HttpRequest request = new HttpRequest();
        request.setEndpoint(ENDPOINT);
        request.setMethod('POST');
        request.setHeader('Content-Type', 'application/json');
        request.setBody(JSON.serialize(new Map<String, String>{ 'orderNumber' => orderNumber }));

        HttpResponse response = new Http().send(request);

        if (response.getStatusCode() != 201) {
            throw new ShipmentException('Courier returned ' + response.getStatusCode());
        }

        Map<String, Object> payload = (Map<String, Object>) JSON.deserializeUntyped(response.getBody());
        return (String) payload.get('trackingNumber');
    }
}
```

Test:

```apex
@IsTest
private class ShipmentServiceTest {
    @IsTest
    static void returnsTrackingNumber() {
        new HttpMock()
            .whenPostOn('/api/v2/shipments')
            .body(new Map<String, String>{ 'trackingNumber' => '1Z999' })
            .statusCodeCreated()
            .mock();

        Test.startTest();
        String trackingNumber = new ShipmentService().register('ORD-1042');
        Test.stopTest();

        HttpRequest sent = HttpMock.requestsTo(ShipmentService.ENDPOINT).lastPost();
        Assert.areEqual('1Z999', trackingNumber, 'The tracking number should come from the response.');
        Assert.areEqual('{"orderNumber":"ORD-1042"}', sent.getBody(), 'The order number should be sent.');
    }

    @IsTest
    static void throwsWhenCourierFails() {
        new HttpMock().whenPostOn('/api/v2/shipments').statusCodeServiceUnavailable().mock();

        Exception thrown;
        Test.startTest();
        try {
            new ShipmentService().register('ORD-1042');
        } catch (ShipmentService.ShipmentException e) {
            thrown = e;
        }
        Test.stopTest();

        Assert.areEqual('Courier returned 503', thrown?.getMessage(), 'The error should reach the caller.');
    }
}
```

## Two kinds of matching

This is the most common source of wrong tests:

| Call | Matches |
|---|---|
| `whenPostOn('/api/v2/shipments')` | Every request whose endpoint **contains** this text |
| `HttpMock.requestsTo('...')` | Only the **exact** endpoint the code set, with `callout:Name` and the query string |

For a request to `callout:Courier_API/api/v2/shipments?active=true`, `HttpMock.requestsTo('/api/v2/shipments')` finds nothing and returns 0. Keep the endpoint in a constant of the production class and use it in the test.

When several mocks match one request, the longest path wins. So `/v1/users/123` answers before `/v1/users`.

## Building the response

| You need | Call |
|---|---|
| Method and path | `whenGetOn`, `whenPostOn`, `whenPutOn`, `whenPatchOn`, `whenDeleteOn`, `whenHeadOn`, `whenTraceOn` |
| Body | `.body(String)`, `.body(Object)` (turned into JSON), `.body(Blob)`, `.staticResource('Name')` |
| Status code | `.statusCodeOk()`, `.statusCodeCreated()`, `.statusCodeNotFound()`, `.statusCodeInternalServerError()` and others, or `.statusCode(429)` |
| Status text | `.status('Service Unavailable')` |
| Headers | `.header('X-Rate-Limit', '10')` |
| Content type | `.contentTypeXml()`, `.contentTypeCsv()` and others, or `.contentType('...')` |
| A failed connection | `.throwsException(new CalloutException('Read timed out'))` |

Without any of these, a mock returns status 200, body `{}` and content type `application/json`. The status text is `null` unless you set it.

## Several endpoints and retries

Each `when...On` starts a new response:

```apex
new HttpMock()
    .whenPostOn('/oauth/token').body('{ "access_token": "abc" }')
    .whenGetOn('/api/v2/shipments').throwsException(new CalloutException('Read timed out'))
    .whenGetOn('/api/v2/shipments').body('[]')
    .mock();
```

Responses for the same method and path are used in order, and the last one repeats. Here the first GET throws and every later GET returns `[]`.

A second `new HttpMock()` chain in the same test adds to this list and does not replace it. To change a response in the middle of a test, queue both responses at the start.

## Checking what was sent

`HttpMock.requestsTo(endpoint)` returns:

| Method | Result |
|---|---|
| `all()`, `get()`, `post()`, `put()`, `patch()`, `deletex()`, `head()`, `trace()` | Number of requests. It is `deletex` because `delete` is a reserved word |
| `last()`, `lastGet()`, `lastPost()` and so on | The last `HttpRequest`, or `null` |
| `captured()`, `capturedPosts()` and so on | All requests in the order they were sent |

Requests that threw an exception count too. Counting also works for callouts made by a Queueable that runs at `Test.stopTest()`.

## Common mistakes

| Symptom | Cause | Fix |
|---|---|---|
| `requestsTo(...)` returns 0 or `last()` is `null` | Only a part of the endpoint was given | Pass the full endpoint, with `callout:Name` and the query string |
| `HTTP Method POST hasn't been mocked.` | No mock for this HTTP method | Add `whenPostOn(...)` |
| `HTTP Endpoint ... hasn't been mocked.` | No mocked path is part of the endpoint | Compare the path with the endpoint in the message |
| The old response comes back after a new `HttpMock` | Mocks of one test add up | Put all responses in one chain, in order |
| `You have uncommitted work pending` | The test inserts records before the callout | Insert before `Test.startTest()`, make the callout after it |
