---
outline: deep
---

# Headers

Add HTTP headers to the mocked response.

## header

Call it once for each header.

**Signature**

```apex
HttpStubbing header(String key, String value);
```

**Standard Apex**

```apex
HttpResponse response = new HttpResponse();
response.setHeader('X-Total-Count', '42');
response.setHeader('X-Page-Number', '1');
```

**HTTP Mock Lib**

```apex
new HttpMock()
    .whenGetOn('/api/users')
    .body('{ "users": [] }')
    .header('X-Total-Count', '42')
    .header('X-Page-Number', '1')
    .mock();
```

::: tip
For the `Content-Type` header, use the [Content Types](/api/content-types) methods.
:::

## Use Cases

### Rate Limiting

```apex
new HttpMock()
    .whenGetOn('/api/users')
    .statusCode(429)
    .header('X-RateLimit-Limit', '100')
    .header('X-RateLimit-Remaining', '0')
    .header('Retry-After', '60')
    .mock();
```

### Location

For redirects and created resources.

```apex
new HttpMock()
    .whenPostOn('/api/users')
    .body('{ "id": "123" }')
    .header('Location', '/api/users/123')
    .statusCodeCreated()
    .mock();
```

### Cache Control

```apex
new HttpMock()
    .whenGetOn('/api/static-data')
    .body('{ "data": "cached" }')
    .header('Cache-Control', 'max-age=3600')
    .header('ETag', '"abc123"')
    .mock();
```

### Content Disposition

For file downloads.

```apex
new HttpMock()
    .whenGetOn('/api/report.pdf')
    .body(pdfBlob)
    .contentTypePdf()
    .header('Content-Disposition', 'attachment; filename="report.pdf"')
    .mock();
```

### Authentication

```apex
new HttpMock()
    .whenPostOn('/api/login')
    .body('{ "token": "xyz789" }')
    .header('Set-Cookie', 'session=abc123; HttpOnly; Secure')
    .header('X-Auth-Token', 'xyz789')
    .mock();
```
