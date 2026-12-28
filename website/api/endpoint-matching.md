---
outline: deep
---

# Endpoint Matching

How HTTP Mock Lib finds the response for a request.

::: warning
Mocking and verifying match endpoints differently. `when...On` methods match a **part** of the endpoint, `HttpMock.requestsTo()` needs the **exact** endpoint.
:::

## Mocked Endpoints

A mock matches when the request endpoint **contains** the mocked path.

**Example**

```apex
new HttpMock()
    .whenGetOn('/v1/users')
    .mock();

// All of these match:
request.setEndpoint('https://api.example.com/v1/users');
request.setEndpoint('callout:Example_API/v1/users');
request.setEndpoint('https://api.example.com/v1/users?active=true');
```

Keep the mocked path specific. `/users` also matches `/v2/users`.

## Longest Match Wins

When several mocks match one request, the longest path answers. The order in the chain does not matter.

**Example**

```apex
new HttpMock()
    .whenGetOn('/v1/users').body('[{ "id": "123" }, { "id": "456" }]')
    .whenGetOn('/v1/users/123').body('{ "id": "123", "name": "John" }')
    .mock();

// GET /v1/users     -> the list
// GET /v1/users/123 -> the single record
```

## Nothing Matches

The callout throws an exception that names the missing method or endpoint.

| Exception | When |
| --- | --- |
| `HttpMock.HttpMethodNotMockedException` | The HTTP method has no mocks at all |
| `HttpMock.HttpEndpointNotMockedException` | The method is mocked, but no endpoint matches |

## Verified Endpoints

`HttpMock.requestsTo()` looks for the exact value your code passed to `setEndpoint()`, with the `callout:` prefix and the query string.

**Example**

```apex
// The code under test calls:
request.setEndpoint('callout:Example_API/v1/users?active=true');

// In the test:
HttpMock.requestsTo('callout:Example_API/v1/users?active=true').get(); // 1
HttpMock.requestsTo('/v1/users').get();                                // 0
```

::: tip
Keep the endpoint in a constant of your class, so the code and the test use the same value.
:::
