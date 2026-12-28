---
outline: deep
---

# Response Order

How HTTP Mock Lib answers several requests to the same endpoint.

## One Response

A single response answers every request.

**Example**

```apex
new HttpMock()
    .whenGetOn('/api/v1/users')
    .mock();

// every GET returns 200
```

## Several Responses

Responses for the same HTTP method and endpoint are used in the order they were added. The last one repeats.

**Example**

```apex
new HttpMock()
    .whenGetOn('/api/v1/jobs/1').body('{ "status": "pending" }')
    .whenGetOn('/api/v1/jobs/1').body('{ "status": "done" }')
    .mock();

// 1st GET -> pending
// 2nd GET -> done
// 3rd GET -> done
```

An [exception](/api/exceptions) takes its place in the same order.

## Several Chains

A second `new HttpMock()` in the same test adds to the existing responses. It does not replace them.

**Example**

```apex
new HttpMock().whenGetOn('/api/v1/users').statusCodeOk().mock();
new HttpMock().whenGetOn('/api/v1/users').statusCodeNotFound().mock();

// 1st GET -> 200
// 2nd GET -> 404
```

::: tip
To change a response in the middle of a test, add both responses at the start.
:::
