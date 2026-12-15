import { createMarkdownRenderer } from 'vitepress';

// Both versions of every example were compiled and tested in a scratch org.
// Do the same when you change them.
const examples = [
    {
        library: 'HTTP Mock Lib',
        repo: 'http-mock-lib',
        prompt: 'Test that ShipmentService tries again after a timeout.',
        skill: 'http-mock-lib-testing',
        before: {
            thought: 'The first call must fail and the second must work. I write a mock class that counts the calls.',
            code: `private class RetryMock implements HttpCalloutMock {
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

Test.setMock(HttpCalloutMock.class, new RetryMock());`
        },
        after: {
            thought: 'The first call must fail and the second must work. HTTP Mock Lib returns the responses in order.',
            code: `new HttpMock()
    .whenPostOn('/api/v2/shipments')
    .throwsException(new CalloutException('Read timed out'))
    .whenPostOn('/api/v2/shipments')
    .body('{ "trackingNumber": "1Z999" }')
    .statusCodeCreated()
    .mock();`
        }
    }
];

export default {
    async load() {
        const md = await createMarkdownRenderer(process.cwd());
        const render = ({ thought, code }) => ({
            thought,
            lines: code.split('\n').length,
            html: md.render('```apex:no-line-numbers\n' + code + '\n```')
        });

        return {
            title: 'Your AI agent can write HTTP Mock Lib code',
            intro: 'Add the free skill, and Claude Code, Cursor, Codex or GitHub Copilot knows the library.',
            installLink: '/ai-skills#install',
            examples: examples.map(example => ({
                ...example,
                before: render(example.before),
                after: render(example.after)
            }))
        };
    }
};
