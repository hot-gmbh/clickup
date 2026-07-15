import { beforeEach, describe, expect, it } from "vitest";

import type { CreateTask } from "../src/tasks/types";
import { createTestClient } from "./helpers";

describe("Tasks", () => {
	let client: ReturnType<typeof createTestClient>["client"];
	let mock: ReturnType<typeof createTestClient>["mock"];

	const sampleTask = {
		id: "86bxg4wbh",
		name: "Implement feature",
	};

	beforeEach(() => {
		({ client, mock } = createTestClient());
	});

	it("fetches tasks for a list", async () => {
		const listId = "90151938226";
		mock.onGet(`/list/${listId}/task`).reply(200, { tasks: [sampleTask] });

		const tasks = await client.tasks.getAll(listId);

		expect(tasks).toEqual([sampleTask]);
		expect(mock.history.get[0]?.params).toEqual({ archived: "false" });
	});

	it("includes archived tasks when requested", async () => {
		const listId = "90151938226";
		mock.onGet(`/list/${listId}/task`).reply(200, { tasks: [] });

		await client.tasks.getAll(listId, true);

		expect(mock.history.get[0]?.params).toEqual({ archived: "true" });
	});

	it("fetches a single task", async () => {
		const taskId = "86bxg4wbh";
		mock.onGet(`/task/${taskId}`).reply(200, sampleTask);

		const task = await client.tasks.get(taskId);

		expect(task).toEqual(sampleTask);
	});

	it("fetches task members", async () => {
		const taskId = "86bxg4wbh";
		const members = [{ id: 1, username: "bob", email: "bob@example.com" }];
		mock.onGet(`/task/${taskId}/member`).reply(200, { members });

		const result = await client.tasks.getMembers(taskId);

		expect(result).toEqual(members);
	});

	it("fetches task templates for a team", async () => {
		const teamId = "123";
		const templates = ["template-1", "template-2"];
		mock.onGet(`/team/${teamId}/taskTemplate`).reply(200, { templates });

		const result = await client.tasks.getTaskTemplates(teamId);

		expect(result).toEqual(templates);
		expect(mock.history.get[0]?.params).toEqual({ page: "0" });
	});

	it("fetches task templates with a custom page", async () => {
		const teamId = "123";
		mock.onGet(`/team/${teamId}/taskTemplate`).reply(200, { templates: [] });

		await client.tasks.getTaskTemplates(teamId, 2);

		expect(mock.history.get[0]?.params).toEqual({ page: "2" });
	});

	it("creates a task", async () => {
		const listId = "90151938226";
		const payload: CreateTask = {
			name: "New task",
			description: "Details",
		};
		mock.onPost(`/list/${listId}/task`, payload).reply(201, sampleTask);

		const task = await client.tasks.create(listId, payload);

		expect(task).toEqual(sampleTask);
	});

	it("creates a task from a template", async () => {
		const listId = "90151938226";
		const templateId = "tt-123";
		const payload: CreateTask = { name: "From template", description: "" };
		mock
			.onPost(`/list/${listId}/taskTemplate/${templateId}`, payload)
			.reply(201, sampleTask);

		const task = await client.tasks.createFromTemplate(
			listId,
			templateId,
			payload,
		);

		expect(task).toEqual(sampleTask);
	});

	it("updates a task", async () => {
		const taskId = "86bxg4wbh";
		const updates = { name: "Updated task" };
		mock.onPut(`/task/${taskId}`, updates).reply(200, {
			...sampleTask,
			...updates,
		});

		const task = await client.tasks.update(taskId, updates);

		expect(task.name).toBe("Updated task");
	});

	it("deletes a task", async () => {
		const taskId = "86bxg4wbh";
		mock.onDelete(`/task/${taskId}`).reply(200);

		await expect(client.tasks.delete(taskId)).resolves.toBeUndefined();
	});
});
