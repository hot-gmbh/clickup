import { ClickUp } from "../src/clickup";
import { HttpClient } from "../src/shared/http-client";

export const DEFAULT_BASE_URL = "https://api.clickup.com/api/v2";

export interface MockRequest {
	method: string;
	url: string;
	path: string;
	baseURL: string;
	params: Record<string, string>;
	headers: Record<string, string>;
	body?: unknown;
}

type ReplyHandler = (
	request: MockRequest,
) => [number, unknown?] | Promise<[number, unknown?]>;

interface MockRoute {
	method: string;
	path: string;
	body?: unknown;
	reply: ReplyHandler;
}

function pathFromUrl(url: string, baseUrl: string): string {
	const pathname = new URL(url).pathname;
	const basePath = new URL(baseUrl).pathname.replace(/\/$/, "");
	if (basePath && pathname.startsWith(basePath)) {
		return pathname.slice(basePath.length) || "/";
	}
	return pathname;
}

function parseBody(body: string | null): unknown {
	if (!body) {
		return undefined;
	}

	try {
		return JSON.parse(body);
	} catch {
		return body;
	}
}

function bodiesMatch(expected: unknown, actual: unknown): boolean {
	if (expected === undefined) {
		return true;
	}

	return JSON.stringify(expected) === JSON.stringify(actual);
}

class MockReplyBuilder {
	constructor(
		private readonly mock: MockFetch,
		private readonly method: string,
		private readonly path: string,
		private readonly body?: unknown,
	) {}

	reply(statusOrHandler: number | ReplyHandler, data?: unknown): MockFetch {
		const reply: ReplyHandler =
			typeof statusOrHandler === "function"
				? statusOrHandler
				: () => [statusOrHandler, data];

		this.mock.addRoute({
			method: this.method,
			path: this.path,
			body: this.body,
			reply,
		});

		return this.mock;
	}
}

export class MockFetch {
	readonly history = {
		get: [] as MockRequest[],
		post: [] as MockRequest[],
		put: [] as MockRequest[],
		delete: [] as MockRequest[],
	};

	private readonly routes: MockRoute[] = [];

	constructor(private readonly baseUrl: string) {}

	addRoute(route: MockRoute): void {
		this.routes.push(route);
	}

	onGet(path: string): MockReplyBuilder {
		return new MockReplyBuilder(this, "GET", path);
	}

	onPost(path: string, body?: unknown): MockReplyBuilder {
		return new MockReplyBuilder(this, "POST", path, body);
	}

	onPut(path: string, body?: unknown): MockReplyBuilder {
		return new MockReplyBuilder(this, "PUT", path, body);
	}

	onDelete(path: string): MockReplyBuilder {
		return new MockReplyBuilder(this, "DELETE", path);
	}

	fetch: typeof fetch = async (input, init) => {
		const url =
			typeof input === "string"
				? input
				: input instanceof URL
					? input.href
					: input.url;
		const method = (init?.method ?? "GET").toUpperCase();
		const path = pathFromUrl(url, this.baseUrl);
		const parsedUrl = new URL(url);
		const params: Record<string, string> = {};

		parsedUrl.searchParams.forEach((value, key) => {
			params[key] = value;
		});

		const headers: Record<string, string> = {};
		const initHeaders = new Headers(init?.headers);

		initHeaders.forEach((value, key) => {
			headers[key] = value;
		});

		const bodyText = typeof init?.body === "string" ? init.body : null;
		const body = parseBody(bodyText);
		const request: MockRequest = {
			method,
			url: path,
			path,
			baseURL: this.baseUrl,
			params,
			headers,
			body,
		};

		const historyKey = method.toLowerCase() as keyof MockFetch["history"];
		if (historyKey in this.history) {
			this.history[historyKey].push(request);
		}

		const route = [...this.routes]
			.reverse()
			.find(
				(candidate) =>
					candidate.method === method &&
					candidate.path === path &&
					bodiesMatch(candidate.body, body),
			);

		if (!route) {
			return new Response(
				JSON.stringify({ err: `No mock matched ${method} ${path}` }),
				{ status: 404, headers: { "Content-Type": "application/json" } },
			);
		}

		const [status, data] = await route.reply(request);
		if (status === 204 || data === undefined) {
			return new Response(null, { status });
		}

		if (typeof data === "string") {
			return new Response(data, {
				status,
				headers: { "Content-Type": "application/json" },
			});
		}

		return new Response(JSON.stringify(data), {
			status,
			headers: { "Content-Type": "application/json" },
		});
	};
}

export function createMockHttpClient(
	baseUrl = DEFAULT_BASE_URL,
	apiKey = "test-api-key",
) {
	const mock = new MockFetch(baseUrl);
	const httpClient = new HttpClient(
		baseUrl,
		{
			Accept: "application/json",
			Authorization: apiKey,
		},
		mock.fetch.bind(mock),
	);

	return { mock, httpClient };
}

export function createTestClient(
	apiKey = "test-api-key",
	baseUrl = DEFAULT_BASE_URL,
) {
	const { mock, httpClient } = createMockHttpClient(baseUrl, apiKey);
	const client = new ClickUp(apiKey, baseUrl, httpClient);

	return { client, mock, httpClient };
}
