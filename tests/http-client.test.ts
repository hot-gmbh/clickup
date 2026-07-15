import { describe, expect, it } from "vitest";

import { HttpClient, type HttpError } from "../src/shared/http-client";
import { DEFAULT_BASE_URL, createMockHttpClient } from "./helpers";

describe("HttpClient", () => {
	it("builds URLs with query params", async () => {
		const { mock, httpClient } = createMockHttpClient();
		mock.onGet("/team/123/space").reply((request) => {
			expect(request.params).toEqual({ archived: "true" });
			return [200, { spaces: [] }];
		});

		await httpClient.get("/team/123/space", { params: { archived: true } });
	});

	it("throws HttpError for non-2xx responses", async () => {
		const { mock, httpClient } = createMockHttpClient();
		mock.onGet("/team").reply(401, { err: "Unauthorized" });

		await expect(httpClient.get("/team")).rejects.toMatchObject({
			status: 401,
			name: "HttpError",
		} satisfies Partial<HttpError>);
	});

	it("returns undefined for empty delete responses", async () => {
		const { mock, httpClient } = createMockHttpClient();
		mock.onDelete("/space/1").reply(200);

		await expect(httpClient.delete("/space/1")).resolves.toBeUndefined();
	});

	it("exposes base URL and default headers", () => {
		const { httpClient } = createMockHttpClient(DEFAULT_BASE_URL, "my-api-key");

		expect(httpClient.baseURL).toBe(DEFAULT_BASE_URL);
		expect(httpClient.headers).toEqual({
			Accept: "application/json",
			Authorization: "my-api-key",
		});
	});
});
