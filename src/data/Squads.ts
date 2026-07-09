import Enemy_Squads from "./Enemy_Squads";
import Player_Squads from "./Player_Squads";

export const Squads: Record<string, SquadDefinition> = {
    ...Player_Squads,
    ...Enemy_Squads
};