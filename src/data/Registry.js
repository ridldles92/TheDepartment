// --- THE REGISTRY ---
// This is where all the Miro Board ideas live.

export const ITEM_TYPES = {
  PROGRAM: 'PROGRAM',
  CONSUMABLE: 'CONSUMABLE',
  UI: 'UI'
};

//INSTALLABLE 'LOOT'
export const PROGRAMS = {
  // .BAT FILES
  AUTO_V1: {
    id: 'auto_v1',
    name: 'SCRIPT_V1',
    cost: 100,
    command: 'install script_v1', // The magic words
    type: 'PROGRAM',
    stats: { burst: 50, interval: 3000 },
    desc: 'Burst: +50 / 3s'
  },
  JIGGLER: {
    id: 'jiggler',
    name: 'MOUSE_JIGGLER',
    cost: 200,
    command: 'install jiggler',
    type: 'PROGRAM',
    stats: { stealth: true },
    desc: 'Keeps Cliff happy.'
  }
};

  // .SYS BUTTONS
  // LOGIC STILL NEEDED

export const CONSUMABLES = {
    // CL- CONSUMABLES 
  COFFEE: {
    id: 'coffee',
    name: 'DARK ROAST',
    cost: 50,
    command: 'sudo buy coffee',
    type: 'CONSUMABLE',
    effect: 'HEAL_MOUSE', // We will map this string to logic later
    value: 20, // Heals 20%
    desc: 'Restores 20% Integrity'
  },

  FIREWALL: {
    id: 'firewall',
    name: 'Packet Filter',
    cost: 500,
    command: 'install firewall',
    type: 'CONSUMABLE',
    effect: 'INVISABILITY_CLOCK', // We will map this string to logic later
    value: 100, // Cloack at 100% integrity
    desc: 'Blocks 1 Cliff Scan.'
  }
};