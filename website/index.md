---
# https://vitepress.dev/reference/default-theme-home-page
layout: home

hero:
  name: "HTTP Mock Lib"
  text: "Apex HTTP Mocking Library"
  tagline: A fluent API for mocking HTTP callouts in Salesforce unit tests, with built-in request assertions
  actions:
    - theme: brand
      text: API Reference
      link: /api/http-methods
    - theme: alt
      text: Exceptions
      link: /api/exceptions
    - theme: alt
      text: Requests
      link: /api/requests
    - theme: alt
      text: Examples
      link: /examples

features:
  - title: Mock Callouts Without Mock Classes
    details: Define what each endpoint returns directly in the test. No HttpCalloutMock implementation for every scenario.
  - title: Fluent API
    details: Chain endpoints, bodies, status codes and headers with a clean, readable syntax.
  - title: Flexible Responses
    details: Return a String, an Object, a Blob or a Static Resource, with any content type and status code.
  - title: Failure Simulation
    details: Mock error status codes, throw exceptions, and queue responses per endpoint to test retries.
  - title: Request Assertions
    details: Count the callouts and check the body, headers and method of every request your code sent.
  - title: Zero Dependencies
    details: One Apex class and its test. Works with Named Credentials and full URLs.
---
