export class HttpError extends Error {
	constructor(
		public readonly status: number,
		public readonly body: string,
	) {
		super(`HTTP ${status}: ${body}`);
		this.name = "HttpError";
	}
}

export interface RequestOptions {
	params?: Record<string, string | number | boolean | undefined>;
	body?: unknown;
}

export type FetchFn = (
	input: RequestInfo | URL,
	init?: RequestInit,
) => Promise<Response>;

export class HttpClient {
	constructor(
		private readonly baseUrl: string,
		private readonly defaultHeaders: Record<string, string>,
		private readonly fetchFn: FetchFn = fetch,
	) {}

	get baseURL(): string {
		return this.baseUrl;
	}

	get headers(): Record<string, string> {
		return this.defaultHeaders;
	}

	private buildUrl(path: string, params?: RequestOptions["params"]): string {
		const url = new URL(
			`${this.baseUrl.replace(/\/$/, "")}${path.startsWith("/") ? path : `/${path}`}`,
		);

		if (params) {
			for (const [key, value] of Object.entries(params)) {
				if (value !== undefined) {
					url.searchParams.set(key, String(value));
				}
			}
		}

		return url.toString();
	}

	private async request<T>(
		method: string,
		path: string,
		options: RequestOptions = {},
	): Promise<T> {
		const headers = new Headers(this.defaultHeaders);

		let body: string | undefined;
		if (options.body !== undefined) {
			headers.set("Content-Type", "application/json");
			body = JSON.stringify(options.body);
		}

		const response = await this.fetchFn(this.buildUrl(path, options.params), {
			method,
			headers,
			body,
		});

		const text = await response.text();

		if (!response.ok) {
			throw new HttpError(response.status, text);
		}

		if (!text) {
			return undefined as T;
		}

		return JSON.parse(text) as T;
	}

	get<T>(path: string, options?: Pick<RequestOptions, "params">): Promise<T> {
		return this.request<T>("GET", path, options);
	}

	post<T>(path: string, body?: unknown): Promise<T> {
		return this.request<T>("POST", path, { body });
	}

	put<T>(path: string, body?: unknown): Promise<T> {
		return this.request<T>("PUT", path, { body });
	}

	delete(path: string): Promise<void> {
		return this.request<void>("DELETE", path);
	}
}
