import type { HttpClient } from "../shared/http-client";
import type { Member } from "../shared/types";
import type { CreateTask, Task } from "./types";

export class Tasks {
	constructor(private http: HttpClient) {}

	/**
	 * Returns a list of tasks with details
	 * @param listId List the task belongs to
	 * @param includeArchived Include archived tasks in the response? `default: false`
	 */
	async getAll(
		listId: string | number,
		includeArchived = false,
	): Promise<Task[]> {
		const data = await this.http.get<{ tasks: Task[] }>(
			`/list/${listId}/task`,
			{ params: { archived: includeArchived } },
		);
		return data.tasks;
	}

	/**
	 * Returns details about a specific task
	 * @param taskId Id of the task
	 */
	async get(taskId: string | number): Promise<Task> {
		return this.http.get<Task>(`/task/${taskId}`);
	}

	/**
	 * Returns a list of assigned members of a task
	 * @param taskId Task id to get members of
	 */
	async getMembers(taskId: string | number): Promise<Member[]> {
		const data = await this.http.get<{ members: Member[] }>(
			`/task/${taskId}/member`,
		);
		return data.members;
	}

	/**
	 * Returns a list of task templates for a team
	 * @param teamId Team id to get task templates from
	 * @param page Page number to get templates from. `default: 0`
	 */
	async getTaskTemplates(teamId: string | number, page = 0): Promise<string[]> {
		const data = await this.http.get<{ templates: string[] }>(
			`/team/${teamId}/taskTemplate`,
			{ params: { page } },
		);
		return data.templates;
	}

	/**
	 * Creates a task
	 * @param listId List the task belongs to
	 * @param task Task details
	 */
	async create(listId: string | number, task: CreateTask): Promise<Task> {
		return this.http.post<Task>(`/list/${listId}/task`, task);
	}

	/**
	 * Creates a task from a task template
	 * @param listId List the task belongs to
	 * @param templateId Task template to create the task from
	 * @param task Task details
	 */
	async createFromTemplate(
		listId: string | number,
		templateId: string,
		task: CreateTask,
	): Promise<Task> {
		return this.http.post<Task>(
			`/list/${listId}/taskTemplate/${templateId}`,
			task,
		);
	}

	/**
	 * Updates a task
	 * @param taskId Task id to update
	 * @param task Task details to update
	 */
	async update(taskId: string | number, task: Partial<Task>): Promise<Task> {
		return this.http.put<Task>(`/task/${taskId}`, task);
	}

	/**
	 * Deletes a task
	 * @param taskId Task id to delete
	 */
	async delete(taskId: string | number): Promise<void> {
		await this.http.delete(`/task/${taskId}`);
	}
}
