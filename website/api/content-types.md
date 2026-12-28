---
outline: deep
---

# Content Types

Set the `Content-Type` header of the mocked response.

::: info
The default content type is `application/json`.
:::

**Standard Apex**

```apex
HttpResponse response = new HttpResponse();
response.setHeader('Content-Type', 'text/csv');
response.setBody('id,name\n1,John');
```

**HTTP Mock Lib**

```apex
new HttpMock()
    .whenGetOn('/api/export/users.csv')
    .body('id,name\n1,John')
    .contentTypeCsv()
    .mock();
```

## Available Methods {#reference}

| Method | Content type |
| --- | --- |
| [`contentTypeJson()`](#json) | `application/json` |
| [`contentTypePlainText()`](#plain-text) | `text/plain` |
| [`contentTypeHtml()`](#html) | `text/html` |
| [`contentTypeCsv()`](#csv) | `text/csv` |
| [`contentTypeXml()`](#xml) | `application/xml` |
| [`contentTypePdf()`](#pdf) | `application/pdf` |
| [`contentTypeFormUrlencoded()`](#form-url-encoded) | `application/x-www-form-urlencoded` |
| [`contentType(String)`](#custom) | Any other |

## contentTypeJson {#json}

Set the content type to `application/json`.

**Signature**

```apex
HttpStubbing contentTypeJson();
```

**Example**

```apex
new HttpMock()
    .whenGetOn('/api/users')
    .body('{ "users": [] }')
    .contentTypeJson()
    .mock();
```

## contentTypePlainText {#plain-text}

Set the content type to `text/plain`.

**Signature**

```apex
HttpStubbing contentTypePlainText();
```

**Example**

```apex
new HttpMock()
    .whenGetOn('/api/status')
    .body('Service is running')
    .contentTypePlainText()
    .mock();
```

## contentTypeHtml {#html}

Set the content type to `text/html`.

**Signature**

```apex
HttpStubbing contentTypeHtml();
```

**Example**

```apex
new HttpMock()
    .whenGetOn('/api/page')
    .body('<html><body><h1>Hello</h1></body></html>')
    .contentTypeHtml()
    .mock();
```

## contentTypeCsv {#csv}

Set the content type to `text/csv`.

**Signature**

```apex
HttpStubbing contentTypeCsv();
```

**Example**

```apex
new HttpMock()
    .whenGetOn('/api/export/users.csv')
    .body('id,name,email\n1,John,john@example.com')
    .contentTypeCsv()
    .mock();
```

## contentTypeXml {#xml}

Set the content type to `application/xml`.

**Signature**

```apex
HttpStubbing contentTypeXml();
```

**Example**

```apex
new HttpMock()
    .whenGetOn('/api/users')
    .body('<?xml version="1.0"?><users><user id="1">John</user></users>')
    .contentTypeXml()
    .mock();
```

## contentTypePdf {#pdf}

Set the content type to `application/pdf`.

**Signature**

```apex
HttpStubbing contentTypePdf();
```

**Example**

```apex
new HttpMock()
    .whenGetOn('/api/report.pdf')
    .body(pdfBlob)
    .contentTypePdf()
    .mock();
```

## contentTypeFormUrlencoded {#form-url-encoded}

Set the content type to `application/x-www-form-urlencoded`.

**Signature**

```apex
HttpStubbing contentTypeFormUrlencoded();
```

**Example**

```apex
new HttpMock()
    .whenPostOn('/api/token')
    .body('access_token=abc123&expires_in=3600')
    .contentTypeFormUrlencoded()
    .mock();
```

## contentType {#custom}

Set any other content type.

**Signature**

```apex
HttpStubbing contentType(String contentType);
```

**Example**

```apex
new HttpMock()
    .whenGetOn('/api/config')
    .body('key: value')
    .contentType('application/x-yaml')
    .mock();
```
