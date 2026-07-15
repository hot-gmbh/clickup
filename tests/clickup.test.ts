import { describe, expect, it } from "vitest";

import { ClickUp } from "../src/clickup";
import { HttpError } from "../src/shared/http-client";
import { createMockHttpClient, createTestClient } from "./helpers";

describe("ClickUp", () => {
	it("initializes all resource clients", () => {
		const client = new ClickUp("test-api-key");

		expect(client.teams).toBeDefined();
		expect(client.spaces).toBeDefined();
		expect(client.folders).toBeDefined();
		expect(client.lists).toBeDefined();
		expect(client.tasks).toBeDefined();
	});

	it("uses the default base URL and authorization header", async () => {
		const { client, mock } = createTestClient("my-api-key");
		mock.onGet("/team").reply((request) => {
			expect(request.baseURL).toBe("https://api.clickup.com/api/v2");
			expect(request.headers.authorization).toBe("my-api-key");
			return [200, { teams: [] }];
		});

		await client.teams.getAll();
		expect(mock.history.get).toHaveLength(1);
	});

	it("accepts a custom base URL", async () => {
		const customBaseUrl = "https://custom.example/api/v2";
		const { mock, httpClient } = createMockHttpClient(customBaseUrl, "key");
		const client = new ClickUp("key", customBaseUrl, httpClient);

		mock.onGet("/team").reply((request) => {
			expect(request.baseURL).toBe(customBaseUrl);
			return [200, { teams: [] }];
		});

		await client.teams.getAll();
	});

	it("propagates API errors", async () => {
		const { client, mock } = createTestClient();
		mock.onGet("/team").reply(401, { err: "Unauthorized" });

		await expect(client.teams.getAll()).rejects.toBeInstanceOf(HttpError);
	});
});
