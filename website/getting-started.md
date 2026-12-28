# Introduction

HTTP Mock Lib is a lightweight Apex library for mocking HTTP callouts in unit tests with a fluent, chainable API.

## Why HTTP Mock Lib?

- **Clean Syntax** - Say what each endpoint returns, directly in the test
- **No Mock Classes** - No `HttpCalloutMock` implementation for every scenario
- **Multiple Endpoints** - Mock a whole integration in one chain
- **Failure Simulation** - Error status codes, exceptions and retries
- **Request Assertions** - Count callouts and check what your code sent
- **Sensible Defaults** - Set only what your test cares about

HTTP Mock Lib is part of [Apex Fluently](https://apexfluently.beyondthecloud.dev/), a suite of Salesforce libraries by [Beyond The Cloud](https://beyondthecloud.dev).

## Quick Example

**Standard Apex**

```apex
@IsTest
private class AuthorizationMock implements HttpCalloutMock {
    public HttpResponse respond(HttpRequest request) {
        HttpResponse response = new HttpResponse();
        response.setHeader('Content-Type', 'application/json');
        response.setBody('{ "token": "aZ3Xb7Qk" }');
        response.setStatusCode(200);
        return response;
    }
}

Test.setMock(HttpCalloutMock.class, new AuthorizationMock());
```

**HTTP Mock Lib**

```apex
new HttpMock()
    .whenGetOn('/api/v1/authorize')
    .body('{ "token": "aZ3Xb7Qk" }')
    .statusCodeOk()
    .mock();
```

## Your First Mock

A service registers a shipment with a courier API and returns the tracking number.

**Class**

```apex
public with sharing class ShipmentService {
    public static final String ENDPOINT = 'callout:Courier_API/api/v2/shipments';

    public String registerShipment(String orderNumber) {
        HttpRequest request = new HttpRequest();
        request.setEndpoint(ENDPOINT);
        request.setMethod('POST');
        request.setHeader('Content-Type', 'application/json');
        request.setBody(JSON.serialize(new Map<String, String>{ 'orderNumber' => orderNumber }));

        HttpResponse response = new Http().send(request);
        Map<String, Object> payload = (Map<String, Object>) JSON.deserializeUntyped(response.getBody());

        return (String) payload.get('trackingNumber');
    }
}
```

**Test**

```apex
@IsTest
private class ShipmentServiceTest {
    @IsTest
    static void shouldReturnTrackingNumber() {
        // 1. Mock the endpoint
        new HttpMock()
            .whenPostOn('/api/v2/shipments')
            .body('{ "trackingNumber": "1Z999AA10123456784" }')
            .statusCodeCreated()
            .mock();

        // 2. Execute
        Test.startTest();
        String trackingNumber = new ShipmentService().registerShipment('ORD-1042');
        Test.stopTest();

        // 3. Verify the result and the request
        HttpRequest sent = HttpMock.requestsTo(ShipmentService.ENDPOINT).lastPost();

        Assert.areEqual('1Z999AA10123456784', trackingNumber, 'Tracking number should come from the response');
        Assert.areEqual('{"orderNumber":"ORD-1042"}', sent.getBody(), 'Order number should be sent');
    }
}
```

The mock uses only a part of the endpoint, while `requestsTo()` needs the full one. See [Endpoint Matching](/api/endpoint-matching).

## Defaults

Every mocked endpoint starts with these values. Set only what your test needs.

| Setting | Default |
| --- | --- |
| Status code | `200` |
| Content type | `application/json` |
| Body | `{}` |

```apex
new HttpMock()
    .whenGetOn('/api/v2/shipments')
    .mock(); // responds 200 with {}
```

## Next Steps

- [Installation](/installation) - Add HTTP Mock Lib to your org
- [HTTP Methods](/api/http-methods) - Mock GET, POST, PUT, PATCH, DELETE and more
- [Requests](/api/requests) - Check what your code sent
- [Examples](/examples) - Complete scenarios
