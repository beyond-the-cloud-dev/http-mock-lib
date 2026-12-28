---
outline: deep
---

# Examples

Complete scenarios that combine several features.

## Mocking a Whole Integration

The code gets a token first and then calls the API with it. Both endpoints are mocked in one chain.

```apex
new HttpMock()
    .whenPostOn('/oauth/token')
        .body('{ "access_token": "a1b2c3" }')
    .whenPostOn('/api/v2/shipments')
        .body('{ "trackingNumber": "1Z999AA10123456784" }')
        .statusCodeCreated()
    .mock();
```

Each `when...On` method starts a new response. The methods after it, such as `body()` and `statusCodeCreated()`, apply to that response only.

## Create, Read, Update and Delete

One endpoint can answer differently for each HTTP method.

```apex
new HttpMock()
    .whenPostOn('/api/v1/users')
        .body('{ "id": "123" }')
        .statusCodeCreated()
    .whenGetOn('/api/v1/users/123')
        .body('{ "id": "123", "name": "John" }')
    .whenPutOn('/api/v1/users/123')
        .body('{ "updated": true }')
    .whenDeleteOn('/api/v1/users/123')
        .body('')
        .statusCodeNoContent()
    .mock();
```

## Handling an Error Response

Mock the failure your integration handles, and check the handling.

**Class**

```apex
public with sharing class ShipmentService {
    public class ShipmentException extends Exception {
    }

    public void registerShipment(String orderNumber) {
        HttpRequest request = new HttpRequest();
        request.setEndpoint('callout:Courier_API/api/v2/shipments');
        request.setMethod('POST');
        request.setBody(JSON.serialize(new Map<String, String>{ 'orderNumber' => orderNumber }));

        HttpResponse response = new Http().send(request);

        if (response.getStatusCode() != 201) {
            throw new ShipmentException('Courier returned ' + response.getStatusCode());
        }
    }
}
```

**Test**

```apex
@IsTest
static void shouldThrowWhenCourierRejectsShipment() {
    // Setup
    new HttpMock()
        .whenPostOn('/api/v2/shipments')
        .body('{ "error": "address_not_routable" }')
        .statusCodeBadRequest()
        .mock();

    // Test
    Exception thrown;

    Test.startTest();
    try {
        new ShipmentService().registerShipment('ORD-1042');
    } catch (ShipmentService.ShipmentException e) {
        thrown = e;
    }
    Test.stopTest();

    // Verify
    Assert.areEqual('Courier returned 400', thrown?.getMessage(), 'The error should reach the caller');
}
```

## Retrying After a Timeout

The first callout fails and the second one works. Responses for the same method and endpoint are used [in order](/api/response-order).

**Standard Apex**

```apex
@IsTest
private class RetryMock implements HttpCalloutMock {
    private Integer calls = 0;

    public HttpResponse respond(HttpRequest request) {
        this.calls++;

        if (this.calls == 1) {
            throw new CalloutException('Read timed out');
        }

        HttpResponse response = new HttpResponse();
        response.setStatusCode(201);
        response.setBody('{ "trackingNumber": "1Z999" }');
        return response;
    }
}

Test.setMock(HttpCalloutMock.class, new RetryMock());
```

**HTTP Mock Lib**

```apex
new HttpMock()
    .whenPostOn('/api/v2/shipments')
        .throwsException(new CalloutException('Read timed out'))
    .whenPostOn('/api/v2/shipments')
        .body('{ "trackingNumber": "1Z999" }')
        .statusCodeCreated()
    .mock();
```

## Checking Batches

The code splits 350 contacts into two callouts. The response is the same for both, so only the requests show that the split is right.

```apex
@IsTest
static void shouldSendContactsInTwoBatches() {
    // Setup
    new HttpMock()
        .whenPostOn('/api/contacts')
        .mock();

    // Test
    Test.startTest();
    new ContactApi().upload(contacts);
    Test.stopTest();

    // Verify
    List<HttpRequest> sent = HttpMock.requestsTo('/api/contacts').capturedPosts();

    Assert.areEqual(2, sent.size(), 'The upload should be split into two batches');
    Assert.areEqual(300, batchSizeOf(sent[0]), 'First batch should be full');
    Assert.areEqual(50, batchSizeOf(sent[1]), 'Second batch should have the remainder');
}
```

See [Requests](/api/requests).
