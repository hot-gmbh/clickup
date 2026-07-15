import type { HttpClient } from "../shared/http-client";
import type { Member } from "../shared/types";
import type { List } from "./types";

export class Lists {
	constructor(private http: HttpClient) {}

	/**
	 * Returns the lists of a specific folder
	 * @param folderId Folder the lists belong to
	 * @param includeArchived Include archived lists in the response? `default: false`
	 */
	async getAll(
		folderId: string | number,
		includeArchived = false,
	): Promise<List[]> {
		const data = await this.http.get<{ lists: List[] }>(
			`/folder/${folderId}/list`,
			{ params: { archived: includeArchived } },
		);
		return data.lists;
	}

	/**
	 * Returns details about a specific list
	 * @param listId Id of the list
	 */
	async get(listId: string | number): Promise<List> {
		return this.http.get<List>(`/list/${listId}`);
	}

	/**
	 * Returns a list of lists without folder connection
	 * @param spaceId Space the lists belong to
	 * @param includeArchived Include archived lists in the response? `default: false`
	 */
	async getFolderless(
		spaceId: string | number,
		includeArchived = false,
	): Promise<List[]> {
		const data = await this.http.get<{ lists: List[] }>(
			`/space/${spaceId}/list`,
			{ params: { archived: includeArchived } },
		);
		return data.lists;
	}

	/** @deprecated Use getFolderless instead */
	async getAllFoldersLess(
		spaceId: string | number,
		includeArchived = false,
	): Promise<List[]> {
		return this.getFolderless(spaceId, includeArchived);
	}

	/**
	 * Returns a list of assigned members of a list
	 * @param listId List to get members of
	 */
	async getMembers(listId: string | number): Promise<Member[]> {
		const data = await this.http.get<{ members: Member[] }>(
			`/list/${listId}/member`,
		);
		return data.members;
	}

	/**
	 * Creates a new list in a folder
	 * @param folderId Folder the list belongs to
	 * @param listName Name of the list to create
	 */
	async create(folderId: string | number, listName: string): Promise<List> {
		return this.http.post<List>(`/folder/${folderId}/list`, {
			name: listName,
		});
	}

	/**
	 * Creates a list from a list template in a folder
	 * @param folderId Folder the list belongs to
	 * @param listTemplateId List template to create the list from
	 */
	async createFromTemplateInFolder(
		folderId: string | number,
		listTemplateId: string,
	): Promise<List> {
		return this.http.post<List>(
			`/folder/${folderId}/list_template/${listTemplateId}`,
		);
	}

	/**
	 * Creates a list from a list template in a space (folderless)
	 * @param spaceId Space the list belongs to
	 * @param listTemplateId List template to create the list from
	 */
	async createFromTemplateFolderLess(
		spaceId: string | number,
		listTemplateId: string,
	): Promise<List> {
		return this.http.post<List>(
			`/space/${spaceId}/list_template/${listTemplateId}`,
		);
	}

	/**
	 * Creates a folderless list in a space
	 * @param spaceId Space the list belongs to
	 * @param listName Name of the list to create
	 */
	async createFolderlessList(
		spaceId: string | number,
		listName: string,
	): Promise<List> {
		return this.http.post<List>(`/space/${spaceId}/list`, {
			name: listName,
		});
	}

	/**
	 * Updates a list
	 * @param listId List to update
	 * @param list List details to update
	 */
	async update(listId: string | number, list: Partial<List>): Promise<List> {
		return this.http.put<List>(`/list/${listId}`, list);
	}

	/**
	 * Deletes a list
	 * @param listId List to delete
	 */
	async delete(listId: string | number): Promise<void> {
		await this.http.delete(`/list/${listId}`);
	}

	/**
	 * Adds a task to a list
	 * @param listId List to add task to
	 * @param taskId Task to add
	 */
	async addTask(
		listId: string | number,
		taskId: string | number,
	): Promise<void> {
		await this.http.post(`/list/${listId}/task/${taskId}`);
	}

	/**
	 * Removes a task from a list
	 * @param listId List to remove task from
	 * @param taskId Task to remove
	 */
	async removeTask(
		listId: string | number,
		taskId: string | number,
	): Promise<void> {
		await this.http.delete(`/list/${listId}/task/${taskId}`);
	}
}
