---
outline: deep
---

# Exceptions

Make a callout fail instead of returning a response.

A real callout can fail before any response arrives: the connection drops, the read times out, or the remote site is unreachable. Use `throwsException()` to test how your code handles that.

::: tip
For an error **response**, such as 404 or 503, use [Status Codes](/api/status-codes).
:::

## throwsException

**Signature**

```apex
HttpStubbing throwsException();
HttpStubbing throwsException(Exception error);
```

**Standard Apex**

```apex
@IsTest
private class TimeoutMock implements HttpCalloutMock {
    public HttpResponse respond(HttpRequest request) {
        throw new CalloutException('Read timed out');
    }
}

Test.setMock(HttpCalloutMock.class, new TimeoutMock());
```

**HTTP Mock Lib**

```apex
new HttpMock()
    .whenPostOn('/api/users')
    .throwsException(new CalloutException('Read timed out'))
    .mock();
```

The callout throws that exact exception:

```apex
try {
    new UserApi().createUser('Jane');
    Assert.fail('Callout should have failed');
} catch (CalloutException e) {
    Assert.areEqual('Read timed out', e.getMessage(), 'Message should be Read timed out');
}
```

### Default Exception {#the-default}

Without an argument, the callout throws a plain `CalloutException`. Use it when only the failure matters, not its message.

**Signature**

```apex
HttpStubbing throwsException();
```

**Example**

```apex
new HttpMock()
    .whenGetOn('/api/users')
    .throwsException()
    .mock();
```

### Any Exception Type

**Signature**

```apex
HttpStubbing throwsException(Exception error);
```

**Example**

```apex
new HttpMock()
    .whenGetOn('/api/users')
    .throwsException(new MyIntegrationException('Circuit breaker open'))
    .mock();
```

## Failing After a Successful Response

An exception takes its place in the [response order](/api/response-order), so you can test retries step by step.

**Example**

```apex
new HttpMock()
    .whenGetOn('/api/users').statusCodeOk()
    .whenGetOn('/api/users').throwsException(new CalloutException('Connection reset'))
    .whenGetOn('/api/users').statusCodeOk()
    .mock();

// 1st GET -> 200
// 2nd GET -> CalloutException
// 3rd GET -> 200
```

## Request Counting

A callout that throws still counts as a [request](/api/requests), because it was sent.

**Example**

```apex
Assert.areEqual(1, HttpMock.requestsTo('/api/users').post(), 'Request count should be 1');
```
