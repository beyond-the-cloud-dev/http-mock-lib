---
outline: deep
---

# Response Body

Set the body of the mocked response.

## body

**Signature**

```apex
HttpStubbing body(String body);
HttpStubbing body(Object body);
HttpStubbing body(Blob body);
```

::: info
Without `body()`, the response body is `{}`.
:::

### String

Return the text as it is: JSON, XML, CSV or plain text.

**Signature**

```apex
HttpStubbing body(String body);
```

**Standard Apex**

```apex
HttpResponse response = new HttpResponse();
response.setBody('{ "access_token": "abc123", "expires_in": 3600 }');
```

**HTTP Mock Lib**

```apex
new HttpMock()
    .whenGetOn('/api/v1/token')
    .body('{ "access_token": "abc123", "expires_in": 3600 }')
    .mock();
```

### Object

Any other Apex value is serialized to JSON.

**Signature**

```apex
HttpStubbing body(Object body);
```

**Standard Apex**

```apex
Map<String, Object> user = new Map<String, Object>{ 'id' => '123', 'name' => 'John Doe' };

HttpResponse response = new HttpResponse();
response.setBody(JSON.serialize(user));
```

**HTTP Mock Lib**

```apex
Map<String, Object> user = new Map<String, Object>{ 'id' => '123', 'name' => 'John Doe' };

new HttpMock()
    .whenGetOn('/api/users/123')
    .body(user)
    .mock();
```

### Blob

Return binary data, such as a file.

**Signature**

```apex
HttpStubbing body(Blob body);
```

**Standard Apex**

```apex
HttpResponse response = new HttpResponse();
response.setBodyAsBlob(Blob.valueOf('PDF content here'));
```

**HTTP Mock Lib**

```apex
new HttpMock()
    .whenGetOn('/api/documents/123')
    .body(Blob.valueOf('PDF content here'))
    .contentTypePdf()
    .mock();
```

### Empty Response

Pass an empty string. A status code alone, such as `statusCodeNoContent()`, keeps the default body `{}`.

**Example**

```apex
new HttpMock()
    .whenDeleteOn('/api/users/123')
    .body('')
    .statusCodeNoContent()
    .mock();
```

## staticResource {#static-resource}

Load the body from a Static Resource. Use it for large responses that are hard to read in a test.

**Signature**

```apex
HttpStubbing staticResource(String staticResourceName);
```

**Standard Apex**

```apex
StaticResourceCalloutMock mock = new StaticResourceCalloutMock();
mock.setStaticResource('UsersResponseMock');
mock.setStatusCode(200);
mock.setHeader('Content-Type', 'application/json');

Test.setMock(HttpCalloutMock.class, mock);
```

**HTTP Mock Lib**

```apex
new HttpMock()
    .whenGetOn('/api/users')
    .staticResource('UsersResponseMock')
    .mock();
```

::: warning
If the Static Resource does not exist, `HttpMock.StaticResourceNotFoundException` is thrown.
:::
