import { beforeEach, describe, expect, it } from "vitest";

import { createTestClient } from "./helpers";

describe("Lists", () => {
	let client: ReturnType<typeof createTestClient>["client"];
	let mock: ReturnType<typeof createTestClient>["mock"];

	const sampleList = {
		id: "90151938226",
		name: "Sprint Backlog",
		orderindex: 0,
	};

	beforeEach(() => {
		({ client, mock } = createTestClient());
	});

	it("fetches lists for a folder", async () => {
		const folderId = "90151938225";
		mock.onGet(`/folder/${folderId}/list`).reply(200, { lists: [sampleList] });

		const lists = await client.lists.getAll(folderId);

		expect(lists).toEqual([sampleList]);
		expect(mock.history.get[0]?.params).toEqual({ archived: "false" });
	});

	it("includes archived lists when requested", async () => {
		const folderId = "90151938225";
		mock.onGet(`/folder/${folderId}/list`).reply(200, { lists: [] });

		await client.lists.getAll(folderId, true);

		expect(mock.history.get[0]?.params).toEqual({ archived: "true" });
	});

	it("fetches a single list", async () => {
		const listId = "90151938226";
		mock.onGet(`/list/${listId}`).reply(200, sampleList);

		const list = await client.lists.get(listId);

		expect(list).toEqual(sampleList);
	});

	it("fetches folderless lists for a space", async () => {
		const spaceId = "90151551075";
		mock.onGet(`/space/${spaceId}/list`).reply(200, { lists: [sampleList] });

		const lists = await client.lists.getFolderless(spaceId);

		expect(lists).toEqual([sampleList]);
	});

	it("supports deprecated getAllFoldersLess alias", async () => {
		const spaceId = "90151551075";
		mock.onGet(`/space/${spaceId}/list`).reply(200, { lists: [sampleList] });

		const lists = await client.lists.getAllFoldersLess(spaceId);

		expect(lists).toEqual([sampleList]);
	});

	it("fetches list members", async () => {
		const listId = "90151938226";
		const members = [{ id: 1, username: "alice", email: "alice@example.com" }];
		mock.onGet(`/list/${listId}/member`).reply(200, { members });

		const result = await client.lists.getMembers(listId);

		expect(result).toEqual(members);
	});

	it("creates a list in a folder", async () => {
		const folderId = "90151938225";
		mock
			.onPost(`/folder/${folderId}/list`, { name: "New List" })
			.reply(201, sampleList);

		const list = await client.lists.create(folderId, "New List");

		expect(list).toEqual(sampleList);
	});

	it("creates a list from a template in a folder", async () => {
		const folderId = "90151938225";
		const templateId = "lt-123";
		mock
			.onPost(`/folder/${folderId}/list_template/${templateId}`)
			.reply(201, sampleList);

		const list = await client.lists.createFromTemplateInFolder(
			folderId,
			templateId,
		);

		expect(list).toEqual(sampleList);
	});

	it("creates a folderless list from a template", async () => {
		const spaceId = "90151551075";
		const templateId = "lt-456";
		mock
			.onPost(`/space/${spaceId}/list_template/${templateId}`)
			.reply(201, sampleList);

		const list = await client.lists.createFromTemplateFolderLess(
			spaceId,
			templateId,
		);

		expect(list).toEqual(sampleList);
	});

	it("creates a folderless list", async () => {
		const spaceId = "90151551075";
		mock
			.onPost(`/space/${spaceId}/list`, { name: "Folderless List" })
			.reply(201, sampleList);

		const list = await client.lists.createFolderlessList(
			spaceId,
			"Folderless List",
		);

		expect(list).toEqual(sampleList);
	});

	it("updates a list", async () => {
		const listId = "90151938226";
		const updates = { name: "Renamed List" };
		mock.onPut(`/list/${listId}`, updates).reply(200, {
			...sampleList,
			...updates,
		});

		const list = await client.lists.update(listId, updates);

		expect(list.name).toBe("Renamed List");
	});

	it("deletes a list", async () => {
		const listId = "90151938226";
		mock.onDelete(`/list/${listId}`).reply(200);

		await expect(client.lists.delete(listId)).resolves.toBeUndefined();
	});

	it("adds a task to a list", async () => {
		const listId = "90151938226";
		const taskId = "abc123";
		mock.onPost(`/list/${listId}/task/${taskId}`).reply(200);

		await expect(client.lists.addTask(listId, taskId)).resolves.toBeUndefined();
	});

	it("removes a task from a list", async () => {
		const listId = "90151938226";
		const taskId = "abc123";
		mock.onDelete(`/list/${listId}/task/${taskId}`).reply(200);

		await expect(
			client.lists.removeTask(listId, taskId),
		).resolves.toBeUndefined();
	});
});
