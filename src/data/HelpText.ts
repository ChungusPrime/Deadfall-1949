const HelpText: { [key: string]: { title: string, text: string } } = {

    "research_help": {
        'title': 'Research',
        'text': `
- "Available" Research are upgrades available for you to unlock using RP.
- "Completed" Research refers to the research projects that you have already completed.
- "Active" Research refers to the research projects that you have activated and are currently in use.
- You can earn Research Points (RP) by killing enemies and completing objectives.
- Each project requires a specific amount of Research Points (RP) to complete. 
- To make use of Completed Research, you must activate it. 
- Each research project has a specific Army Point (AP) cost to activate, and you can only activate research projects if you have enough AP available.
- AP maximum is determined by the mission you are playing, and each mission has a maximum AP value that you can assign to research projects.`
    },

    "move_speed_help": {
        'title': 'Squad Move Speed',
        'text': `
- Move Speed is a measure of how quickly a unit can move across the battlefield. 
- Units with higher Move Speed can cover more ground in less time, allowing them to reach objectives faster and respond to threats more effectively.
- Move Speed can be improved through research or combat, as units gain experience, their Move Speed may increase as well.`
    },

    "scavenging_help": {
        'title': 'Squad Scavenging Skill',
        'text': `
- Scavenging Skill is a measure of a unit's ability to find and collect resources from buildings on missions. 
- Units with higher Scavenging Skill are more effective at gathering resources
- Scavenging Skill can be improved through research or combat, as units gain experience, their Scavenging Skill may increase as well.`
    },

    "building_help": {
        'title': 'Squad Building Skill',
        'text': `
- Building Skill is a measure of a unit's ability to construct building improvements.
- Building Skill can be improved through research or combat, as units gain experience, their Building Skill may increase as well.`
    },

    "production_help": {
        'title': 'Squad Production Skill',
        'text': `
- Production Skill is a measure of a unit's ability to produce resources on missions.
- Units with higher Production Skill are more effective at producing resources in Factories, Farms etc.
- Production Skill can be improved through research or combat, as units gain experience, their Production Skill may increase as well.`
    },

    "unit_health_help": {
        'title': 'Unit Health',
        'text': `
- Unit Health is a measure of how much damage a unit can take before being incapacitated or killed.
- Units with higher health can withstand more damage, making them more durable in combat situations.
- Health can be improved through research or combat, as units gain experience, their health may increase as well.
- Friendly units that lose all their health become invisible and follow their squad leader without delaying orders, but cannot attack or be targeted. Enemy deaths are permanent.
- Medical Tents show a 96-pixel healing radius. If any living squad member is within range, every member gains 1 health every 2 seconds.
- Living friendly Medics provide the same squad-wide healing and revival within 16 pixels, including their own squad. Overlapping healing sources do not stack.
- Healing starts only after the squad has gone 5 seconds without taking damage. Each hit resets this delay and the healing interval.
- Healing revives incapacitated members. Members inside buildings remain hidden until they leave.
- Healing requires at least one living squad member. If every member is incapacitated, the squad is permanently destroyed.`
    },

    "unit_resistances_help": {
        'title': 'Unit Resistances',
        'text': `
- Melee Resistance is a measure of a unit's ability to resist damage from close combat attacks.
- Ranged Resistance is a measure of a unit's ability to resist damage from ranged attacks.
- Explosive Resistance is a measure of a unit's ability to resist damage from explosive attacks.
- Units with higher resistances are more durable and can withstand more damage in combat situations.`
    },

    "unit_weapon_skill_help": {
        'title': 'Unit Weapon Skill',
        'text': `
- Weapon Skill is a measure of a unit's proficiency with their assigned weapon.
- Units with higher Weapon Skill are more accurate and effective in combat situations, allowing them to shoot faster, be more accurate, and deal more damage to enemies.
- Weapon Skill can be improved through research or combat, as units gain experience, their Weapon Skill may increase as well.`
    },

};

export default HelpText;