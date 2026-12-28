---
outline: deep
---

# Requests

Check what your code sent.

## requestsTo

Get the requests sent to an endpoint. You can count them or read the `HttpRequest` objects.

**Signature**

```apex
static Requests requestsTo(String endpoint);
```

**Standard Apex**

```apex
@IsTest
private class UserMock implements HttpCalloutMock {
    public List<HttpRequest> requests = new List<HttpRequest>();

    public HttpResponse respond(HttpRequest request) {
        this.requests.add(request);

        HttpResponse response = new HttpResponse();
        response.setStatusCode(201);
        return response;
    }
}

UserMock mock = new UserMock();
Test.setMock(HttpCalloutMock.class, mock);

Test.startTest();
new UserApi().createUser('Jane');
Test.stopTest();

Assert.areEqual(1, mock.requests.size(), 'One request should be sent');
Assert.areEqual('{"name":"Jane"}', mock.requests[0].getBody(), 'Body should have the name');
```

**HTTP Mock Lib**

```apex
new HttpMock()
    .whenPostOn('/api/users')
    .statusCodeCreated()
    .mock();

Test.startTest();
new UserApi().createUser('Jane');
Test.stopTest();

Assert.areEqual(1, HttpMock.requestsTo('/api/users').post(), 'One POST should be sent');
Assert.areEqual('{"name":"Jane"}', HttpMock.requestsTo('/api/users').last().getBody(), 'Body should have the name');
```

### Exact Endpoint

`requestsTo()` needs the **exact** endpoint your code passed to `setEndpoint()`, with the `callout:` prefix and the query string. The `when...On` methods need only a part of it. See [Endpoint Matching](/api/endpoint-matching).

```apex
// The code under test calls:
request.setEndpoint('callout:Example_API/api/users?active=true');

// In the test:
HttpMock.requestsTo('callout:Example_API/api/users?active=true').get(); // 1
HttpMock.requestsTo('/api/users').get();                                // 0
```

The examples on this page assume that the code calls `/api/users` directly.

## Count Requests {#counting}

**Signature**

```apex
Integer all();
Integer get();
Integer post();
Integer put();
Integer patch();
Integer deletex(); // delete is a reserved keyword
Integer trace();
Integer head();
```

**Example**

```apex
Assert.areEqual(3, HttpMock.requestsTo('/api/users').all(), 'Three requests should be sent');
Assert.areEqual(1, HttpMock.requestsTo('/api/users').get(), 'One GET should be sent');
Assert.areEqual(2, HttpMock.requestsTo('/api/users').post(), 'Two POSTs should be sent');
```

## Last Request {#the-last-request}

Get the most recent request. Returns `null` when there was none.

**Signature**

```apex
HttpRequest last();
HttpRequest lastGet();
HttpRequest lastPost();
HttpRequest lastPut();
HttpRequest lastPatch();
HttpRequest lastDelete();
HttpRequest lastTrace();
HttpRequest lastHead();
```

**Example**

```apex
HttpRequest sent = HttpMock.requestsTo('/api/users').last();

Assert.areEqual('POST', sent.getMethod(), 'Method should be POST');
Assert.areEqual('{"name":"Jane"}', sent.getBody(), 'Body should have the name');
Assert.areEqual('application/json', sent.getHeader('Content-Type'), 'Content type should be JSON');
```

## All Requests {#every-request}

Get every request in the order it was sent. Use it when your code sends batches, pages or retries. Returns an empty list when there were none.

**Signature**

```apex
List<HttpRequest> captured();
List<HttpRequest> capturedGets();
List<HttpRequest> capturedPosts();
List<HttpRequest> capturedPuts();
List<HttpRequest> capturedPatches();
List<HttpRequest> capturedDeletes();
List<HttpRequest> capturedTraces();
List<HttpRequest> capturedHeads();
```

**Example**

```apex
List<HttpRequest> sent = HttpMock.requestsTo('/api/users').capturedPosts();

Assert.areEqual(2, sent.size(), 'Two batches should be sent');
Assert.areEqual('{"name":"John"}', sent[0].getBody(), 'First request should have John');
Assert.areEqual('{"name":"Jane"}', sent[1].getBody(), 'Second request should have Jane');
```

## Failed Callouts

A callout that [throws an exception](/api/exceptions) is recorded too, because it was sent. A callout with no matching mock is not.
