const Enemy_Units: Record<string, UnitDefinition> = {
    "zombie": {
        Name: "Zombie",
        Health: 10,
        Weapon: ["zombie_claw"],
        Bullet_Res: 5,
        Explosive_Res: 5,
        Hazard_Res: 5,
        Weapon_Skill: 90,
        SpriteFrame: 3517,
    },
};

export default Enemy_Units;
