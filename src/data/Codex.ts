import Buildings from '../data/Buildings';
import Abilities from '../data/Abilities';
import Player_Weapons from '../data/Player_Weapons';
import Enemy_Weapons from '../data/Enemy_Weapons';
import Player_Squads from '../data/Player_Squads';
import Player_Units from '../data/Player_Units';
import Enemy_Units from '../data/Enemy_Units';
import HelpText from '../data/HelpText';

export const Codex: Record<string, any> = {
    "Buildings": Buildings,
    "Abilities": Abilities,
    "HelpText": HelpText,
    "Player_Weapons": Player_Weapons,
    "Player_Squads": Player_Squads,
    "Player_Units": Player_Units,
    "Enemy_Weapons": Enemy_Weapons,
    "Enemy_Units": Enemy_Units,
};