import { beforeEach, describe, expect, it } from "vitest";

import type { CreateSpace } from "../src/spaces/types";
import { createTestClient } from "./helpers";

describe("Spaces", () => {
	let client: ReturnType<typeof createTestClient>["client"];
	let mock: ReturnType<typeof createTestClient>["mock"];

	const sampleSpace = {
		id: "90151551075",
		name: "IT-Abteilung",
		color: "#03A2FD",
	};

	beforeEach(() => {
		({ client, mock } = createTestClient());
	});

	it("fetches spaces for a team", async () => {
		const teamId = "123";
		mock.onGet(`/team/${teamId}/space`).reply(200, { spaces: [sampleSpace] });

		const spaces = await client.spaces.getAll(teamId);

		expect(spaces).toEqual([sampleSpace]);
		expect(mock.history.get[0]?.params).toEqual({ archived: "false" });
	});

	it("includes archived spaces when requested", async () => {
		const teamId = "123";
		mock.onGet(`/team/${teamId}/space`).reply(200, { spaces: [sampleSpace] });

		await client.spaces.getAll(teamId, true);

		expect(mock.history.get[0]?.params).toEqual({ archived: "true" });
	});

	it("fetches a single space", async () => {
		const spaceId = "90151551075";
		mock.onGet(`/space/${spaceId}`).reply(200, sampleSpace);

		const space = await client.spaces.get(spaceId);

		expect(space).toEqual(sampleSpace);
	});

	it("creates a space", async () => {
		const teamId = "123";
		const payload: CreateSpace = {
			name: "New Space",
			multiple_assignees: true,
			features: {
				due_dates: {
					enabled: true,
					start_date: false,
					remap_due_dates: false,
					remap_closed_due_date: false,
				},
				time_tracking: { enabled: false },
				tags: { enabled: true },
				time_estimates: { enabled: false },
				checklists: { enabled: true },
				custom_fields: { enabled: true },
				remap_dependencies: { enabled: false },
				dependency_warning: { enabled: false },
				portfolios: { enabled: false },
			},
		};
		mock.onPost(`/team/${teamId}/space`, payload).reply(201, sampleSpace);

		const space = await client.spaces.create(teamId, payload);

		expect(space).toEqual(sampleSpace);
	});

	it("updates a space", async () => {
		const spaceId = "90151551075";
		const updates = { name: "Renamed Space" };
		mock.onPut(`/space/${spaceId}`, updates).reply(200, {
			...sampleSpace,
			...updates,
		});

		const space = await client.spaces.update(spaceId, updates);

		expect(space.name).toBe("Renamed Space");
	});

	it("deletes a space", async () => {
		const spaceId = "90151551075";
		mock.onDelete(`/space/${spaceId}`).reply(200);

		await expect(client.spaces.delete(spaceId)).resolves.toBeUndefined();
	});
});
