import { Folders } from "./folders/folders";
import { Lists } from "./lists/lists";
import { HttpClient } from "./shared/http-client";
import { Spaces } from "./spaces/spaces";
import { Tasks } from "./tasks/tasks";
import { Teams } from "./teams/teams";

export class ClickUp {
	teams: Teams;
	spaces: Spaces;
	folders: Folders;
	lists: Lists;
	tasks: Tasks;

	/**
	 * @param apiKey API Key from ClickUp. See https://clickup.com/api
	 * @param baseUrl Base URL for the ClickUp API. Default `https://api.clickup.com/api/v2`
	 * @param httpClient Optional HTTP client (useful for testing)
	 */
	constructor(
		apiKey: string,
		baseUrl = "https://api.clickup.com/api/v2",
		httpClient?: HttpClient,
	) {
		const client =
			httpClient ??
			new HttpClient(baseUrl, {
				Accept: "application/json",
				Authorization: apiKey,
			});

		this.teams = new Teams(client);
		this.spaces = new Spaces(client);
		this.folders = new Folders(client);
		this.lists = new Lists(client);
		this.tasks = new Tasks(client);
	}
}
