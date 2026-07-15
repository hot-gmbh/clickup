import type { HttpClient } from "../shared/http-client";
import type { Folder } from "./types";

export class Folders {
	constructor(private http: HttpClient) {}

	/**
	 * Returns a list of folders with details
	 * @param spaceId Space the folders belong to
	 * @param includeArchived Include archived folder in the response? `default: false`
	 */
	async getAll(
		spaceId: string | number,
		includeArchived = false,
	): Promise<Folder[]> {
		const data = await this.http.get<{ folders: Folder[] }>(
			`/space/${spaceId}/folder`,
			{ params: { archived: includeArchived } },
		);
		return data.folders;
	}

	/**
	 * Returns details about a specific folder
	 * @param folderId Id of the folder
	 */
	async get(folderId: string | number): Promise<Folder> {
		return this.http.get<Folder>(`/folder/${folderId}`);
	}

	/**
	 * Creates a new folder in a space
	 * @param spaceId Space the folder belongs to
	 * @param folderName Name of the folder to create
	 * @returns Created folder
	 */
	async create(spaceId: string | number, folderName: string): Promise<Folder> {
		return this.http.post<Folder>(`/space/${spaceId}/folder`, {
			name: folderName,
		});
	}

	/**
	 * Creates a folder from a folder template
	 * @param spaceId Space the folder belongs to
	 * @param folderTemplateId Folder template to create the folder from
	 * @returns Created folder
	 */
	async createFromTemplate(
		spaceId: string | number,
		folderTemplateId: string,
	): Promise<Folder> {
		return this.http.post<Folder>(
			`/space/${spaceId}/folder_template/${folderTemplateId}`,
		);
	}

	/**
	 * Updates a folder
	 * @param folderId Folder to update
	 * @param folder Folder details to update
	 * @returns Updated folder
	 */
	async update(
		folderId: string | number,
		folder: Partial<Folder>,
	): Promise<Folder> {
		return this.http.put<Folder>(`/folder/${folderId}`, folder);
	}

	/**
	 * Deletes a folder
	 * @param folderId Folder to delete
	 */
	async delete(folderId: string | number): Promise<void> {
		await this.http.delete(`/folder/${folderId}`);
	}
}
