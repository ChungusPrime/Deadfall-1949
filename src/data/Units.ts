import Enemy_Units from "./Enemy_Units";
import Player_Units from "./Player_Units";

export const Units: Record<string, UnitDefinition> = {
    ...Player_Units,
    ...Enemy_Units
};