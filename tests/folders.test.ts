import { beforeEach, describe, expect, it } from "vitest";

import { createTestClient } from "./helpers";

describe("Folders", () => {
	let client: ReturnType<typeof createTestClient>["client"];
	let mock: ReturnType<typeof createTestClient>["mock"];

	const sampleFolder = {
		id: "90151938225",
		name: "Projects",
		orderindex: 0,
	};

	beforeEach(() => {
		({ client, mock } = createTestClient());
	});

	it("fetches folders for a space", async () => {
		const spaceId = "90151551075";
		mock
			.onGet(`/space/${spaceId}/folder`)
			.reply(200, { folders: [sampleFolder] });

		const folders = await client.folders.getAll(spaceId);

		expect(folders).toEqual([sampleFolder]);
		expect(mock.history.get[0]?.params).toEqual({ archived: "false" });
	});

	it("includes archived folders when requested", async () => {
		const spaceId = "90151551075";
		mock.onGet(`/space/${spaceId}/folder`).reply(200, { folders: [] });

		await client.folders.getAll(spaceId, true);

		expect(mock.history.get[0]?.params).toEqual({ archived: "true" });
	});

	it("fetches a single folder", async () => {
		const folderId = "90151938225";
		mock.onGet(`/folder/${folderId}`).reply(200, sampleFolder);

		const folder = await client.folders.get(folderId);

		expect(folder).toEqual(sampleFolder);
	});

	it("creates a folder", async () => {
		const spaceId = "90151551075";
		mock
			.onPost(`/space/${spaceId}/folder`, { name: "New Folder" })
			.reply(201, sampleFolder);

		const folder = await client.folders.create(spaceId, "New Folder");

		expect(folder).toEqual(sampleFolder);
	});

	it("creates a folder from a template", async () => {
		const spaceId = "90151551075";
		const templateId = "t-123";
		mock
			.onPost(`/space/${spaceId}/folder_template/${templateId}`)
			.reply(201, sampleFolder);

		const folder = await client.folders.createFromTemplate(spaceId, templateId);

		expect(folder).toEqual(sampleFolder);
	});

	it("updates a folder", async () => {
		const folderId = "90151938225";
		const updates = { name: "Renamed Folder" };
		mock.onPut(`/folder/${folderId}`, updates).reply(200, {
			...sampleFolder,
			...updates,
		});

		const folder = await client.folders.update(folderId, updates);

		expect(folder.name).toBe("Renamed Folder");
	});

	it("deletes a folder", async () => {
		const folderId = "90151938225";
		mock.onDelete(`/folder/${folderId}`).reply(200);

		await expect(client.folders.delete(folderId)).resolves.toBeUndefined();
	});
});
