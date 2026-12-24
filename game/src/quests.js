// The quest chain: five tasks that walk, boat and cart the player across the whole vale.
export const QUESTS = [
  { title: 'A Lantern for the Road', text: 'Speak with Elder Wren in Lantern Village', x: 930, y: 1490, reward: 'Vale Lantern' },
  { title: 'Ember Seeds', text: 'Gather 5 ember seeds glowing by old cypress roots', x: 1500, y: 620, need: 5, reward: 'Seed Pouch' },
  { title: 'Cross the River', text: 'Ride the reed boat from Reed-Boat Dock (E) to the far bank', x: 2150, y: 1400, reward: 'River Chart' },
  { title: 'Three Beacons', text: 'Light the beacons: Wheatwind Mill, Vale Lighthouse, Summit Shrine', x: 3050, y: 520, need: 3, reward: 'Beacon Keeper' },
  { title: 'Ring the Shrine Bell', text: 'Return to the Summit Shrine and ring the bell (E)', x: 2900, y: 2050, reward: 'Vale Restored' },
];
export const BEACONS = [
  { name: 'Wheatwind Beacon', x: 560, y: 560, lit: false },
  { name: 'Lighthouse Beacon', x: 3050, y: 470, lit: false },
  { name: 'Shrine Beacon', x: 2960, y: 1980, lit: false },
];
