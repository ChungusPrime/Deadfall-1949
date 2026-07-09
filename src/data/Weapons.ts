import Enemy_Weapons from "./Enemy_Weapons";
import Player_Weapons from "./Player_Weapons";

export const Weapons: Record<string, WeaponDefinition> = {
    ...Player_Weapons,
    ...Enemy_Weapons
};