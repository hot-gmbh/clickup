import type { Member } from "../shared/types";

export interface Team {
	id: string;
	name: string;
	color: string;
	avatar: string | null;
	members: Member[];
}
