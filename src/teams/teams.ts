import type { HttpClient } from "../shared/http-client";
import type { Team } from "./types";

export class Teams {
	constructor(private http: HttpClient) {}

	/**
	 * Returns the authorized workspaces (teams) for the API key.
	 */
	async getAll(): Promise<Team[]> {
		const data = await this.http.get<{ teams: Team[] }>("/team");
		return data.teams;
	}
}
