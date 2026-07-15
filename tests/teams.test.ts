import { beforeEach, describe, expect, it } from "vitest";

import { createTestClient } from "./helpers";

describe("Teams", () => {
	let client: ReturnType<typeof createTestClient>["client"];
	let mock: ReturnType<typeof createTestClient>["mock"];

	beforeEach(() => {
		({ client, mock } = createTestClient());
	});

	it("fetches all authorized teams", async () => {
		const mockTeams = [
			{
				id: "123",
				name: "My Workspace",
				color: "#000000",
				avatar: null,
				members: [],
			},
		];
		mock.onGet("/team").reply(200, { teams: mockTeams });

		const teams = await client.teams.getAll();

		expect(teams).toEqual(mockTeams);
		expect(mock.history.get[0]?.url).toBe("/team");
	});

	it("parses string JSON responses", async () => {
		const mockTeams = [
			{
				id: "123",
				name: "Workspace",
				color: "#fff",
				avatar: null,
				members: [],
			},
		];
		mock.onGet("/team").reply(200, JSON.stringify({ teams: mockTeams }));

		const teams = await client.teams.getAll();
		expect(teams).toEqual(mockTeams);
	});
});
