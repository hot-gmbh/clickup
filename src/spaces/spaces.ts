import type { HttpClient } from "../shared/http-client";
import type { CreateSpace, Space } from "./types";

export class Spaces {
	constructor(private http: HttpClient) {}

	/**
	 * Returns a list of spaces with details
	 * @param teamId Team the spaces belong to
	 * @param includeArchived Include archived spaces in the response? `default: false`
	 */
	async getAll(
		teamId: string | number,
		includeArchived = false,
	): Promise<Space[]> {
		const data = await this.http.get<{ spaces: Space[] }>(
			`/team/${teamId}/space`,
			{ params: { archived: includeArchived } },
		);
		return data.spaces;
	}

	/**
	 * Returns details about a space
	 * @param spaceId Id of the space
	 */
	async get(spaceId: string | number): Promise<Space> {
		return this.http.get<Space>(`/space/${spaceId}`);
	}

	/**
	 * Creates a new space in a team
	 * @param teamId Team the space belongs to
	 * @param space Space details
	 * @returns Created space
	 */
	async create(teamId: string | number, space: CreateSpace): Promise<Space> {
		return this.http.post<Space>(`/team/${teamId}/space`, space);
	}

	/**
	 * Updates a space
	 * @param spaceId Space to update
	 * @param space Space details to update
	 * @returns Updated space
	 */
	async update(
		spaceId: string | number,
		space: Partial<Space>,
	): Promise<Space> {
		return this.http.put<Space>(`/space/${spaceId}`, space);
	}

	/**
	 * Deletes a space
	 * @param spaceId Space to delete
	 */
	async delete(spaceId: string | number): Promise<void> {
		await this.http.delete(`/space/${spaceId}`);
	}
}
