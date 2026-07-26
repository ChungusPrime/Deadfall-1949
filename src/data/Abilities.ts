const Abilities: Record<string, AbilityDefinition> = {
    
    // Bombardment Abilities
    "perimeter_artillery": {
        Name: "Perimeter Artillery",
        Description: "Call in an off-map artillery strike on a targeted area, delivering several high-explosive shells to the location. Has high accuracy.",
        Cooldown: 30000,
        Targeting: "Radius",
    },

    "mortar_barrage": {
        Name: "Mortar Barrage",
        Description: "Call in a sustained mortar strike on a targeted area, delivering several explosive shells to the location over an extended period, has reasonable accuracy, but beware of friendly fire.",
        Cooldown: 30000,
        Targeting: "Radius",
    },

    "rocket_barrage": {
        Name: "Rocket Barrage",
        Description: "Quickly launches a huge barrage of rockets on a targeted area, delivering several many explosive rockets. Accuracy is not guaranteed, but saturation of the area is likely to cause significant damage to all units within it, including friendly units.",
        Cooldown: 30000,
        Targeting: "Radius",
    },

    // Friendly aircraft support abilities
    "carpet_bombing": {
        Name: "Carpet Bomb Run",
        Description: "Call in a bombing run from a friendly aircraft, that drops a series of high-yield bombs across a targeted line, dealing massive damage to everything in its path.",
        Cooldown: 30000,
        Targeting: "Line",
    },

    "strafing_run": {
        Name: "Strafing Run",
        Description: "Call in a strafing run from friendly aircraft, delivering a line of gunfire across a targeted line.",
        Cooldown: 30000,
        Targeting: "Line",
    },

    "stun_bombs": {
        Name: "Stun Bombs",
        Description: "Call in a single massive bomb drop from a friendly aircraft that releases a concussive blast, stunning and disorienting all units within its radius. The stun effect will last for a short duration, and friendly units can be affected if they are caught in the blast.",
        Cooldown: 30000,
        Targeting: "Point",
    },

    "conflagration_bomb": {
        Name: "Conflagration Bomb",
        Description: "Call in a single massive bomb drop from a friendly aircraft that causes a massive fire, leaving a scorching area that damages everything within it. The fire will persist for a duration, and friendly units can be harmed if they enter the area.",
        Cooldown: 30000,
        Targeting: "Point",
    },

    // Squad Support Abilities
    "care_package": {
        Name: "Care Package",
        Description: "Call in a transport plane that air drops a care package to a targeted area. When activated by a friendly unit, it heals all squad members in an area and grants a temporary buff to their stats.",
        Cooldown: 30000,
        Targeting: "Point",
    },

    "rallying_cry": {
        Name: "Rallying Cry",
        Description: "Inspire bravery and courage in all friendly units within a targeted area, causing them to move faster, and reduce shooting cooldowns for a short duration.",
        Cooldown: 30000,
        Targeting: "Radius",
    },



}

export default Abilities;