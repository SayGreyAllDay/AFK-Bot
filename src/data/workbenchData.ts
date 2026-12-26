export interface BugFinding {
  id: string;
  area: 'Water & Bubbles' | 'Iron Doors & Stairs' | 'Steering Lock' | 'Mod API & Docs';
  file: string;
  lines: string;
  title: string;
  rootCause: string;
  fix: string;
}

export interface FilePatchSummary {
  path: string;
  added: number;
  removed: number;
  purpose: string;
}

export interface ApiEntry {
  group: 'meta' | 'events' | 'bot' | 'world' | 'nav' | 'inv' | 'ui';
  signature: string;
  addedInV2: boolean;
  description: string;
}

export const REPO_META = {
  repo: 'SayGreyAllDay/MCafk-bot-android',
  baseCommit: 'eab27b5',
  patchFile: 'mcafk-play-and-mod-api-v2.patch',
  totalAdded: 475,
  totalRemoved: 106,
  filesChanged: 11,
};

export const BUG_FINDINGS: BugFinding[] = [
  {
    id: 'open-door-blocked',
    area: 'Iron Doors & Stairs',
    file: 'ModWorld.java',
    lines: '96-100',
    title: 'Open doors failed passable() checks',
    rootCause:
      'Even when open=true, Shapes.collision(door) returns the thin 3/16-block open door plate. ModWorld.passable() checked collision.length == 0, so the pathfinder treated every open iron door as a solid wall.',
    fix: 'Added ModWorld.isOpenPassage(state) for open DOOR, TRAPDOOR, and GATE blocks and allowed them in passable(x, y, z).',
  },
  {
    id: 'permanent-door-lock',
    area: 'Steering Lock',
    file: 'GameHud.java / Bot.java',
    lines: '744-750 / 356, 2384',
    title: 'Play controls could not break out of door traversal',
    rootCause:
      'Tapping an iron door set modControl = true and doorRoute/doorWaiting = true. Pushing the Play thumbstick or pressing Jump wrote inForward/inJump, which onTick() immediately overwrote every tick until timeout.',
    fix: 'Added Bot.cancelDoorTraversal() and called it on thumbstick movement past deadzone and Jump press. Tapping the door again cleanly resets instead of refusing control.',
  },
  {
    id: 'upper-door-half',
    area: 'Iron Doors & Stairs',
    file: 'Bot.java',
    lines: '335-438',
    title: 'Upper door half, stair goal Y, and button/lever reach',
    rootCause:
      'Tapping the upper block of an iron door searched triggers around the wrong Y height, World.reach() measured to block center instead of button outline box, and button/lever clicks had no retry or safe fallback.',
    fix: 'Normalized upper halves to lower half, measured closest point on trigger outline box, added one safe retry for buttons only (never double-toggling levers), snapped goal Y to standable cells across stairs, auto-jumped on horizontal stair lip collisions, and fell back to straight-line walkTo() if planning fails.',
  },
  {
    id: 'bubble-surface-stuck',
    area: 'Water & Bubbles',
    file: 'Bot.java',
    lines: '2554-2620',
    title: 'Single-point water check and drag canceling bubble elevator lift',
    rootCause:
      'inWater only sampled one point at (x, y + 0.4, z), ignored the player AABB and waterlogged blocks, missed the vanilla air-above surface launch boost (+0.1 up to 1.8), and applied vy * 0.8 - 0.02 right after upward push.',
    fix: 'Added sampleFluid() across the full player bounding box, added bubbleColumnPush(vy, dragDown, surfaceAbove) matching vanilla surface launch, cleared onGroundM during upward columns, and preserved upward lift velocity.',
  },
  {
    id: 'water-ledge-trap',
    area: 'Water & Bubbles',
    file: 'Bot.java',
    lines: '2614-2624, 2862',
    title: 'No vanilla water-ledge exit hop and step-up disabled in water',
    rootCause:
      'Line 2862 explicitly disabled stepHeights whenever inWater was true, and water physics lacked vanilla LivingEntity.travelInFluid’s vy = 0.3 wall-edge hop, leaving players unable to climb out of 1-block basins or elevator tops.',
    fix: 'Enabled step-up recovery near water exits and added the vanilla vy = 0.3 hop when colliding horizontally with free space 0.6 blocks above. Sprinting in water now uses 0.9 horizontal drag.',
  },
  {
    id: 'ray-nan-boundary',
    area: 'Iron Doors & Stairs',
    file: 'GameRay.java',
    lines: '11-16',
    title: 'Zero * Infinity NaN when eye aligns with voxel boundary',
    rootCause:
      'When ray direction component dx/dy/dz was 0 and player eye sat on an exact integer coordinate, (ox - x) * (1 / 0) evaluated to 0 * Infinity = NaN, causing raycasts to skip blocks.',
    fix: 'Guarded tdx/tdy/tdz against zero components using Double.MAX_VALUE so axis-aligned raycasts never produce NaN.',
  },
  {
    id: 'stale-mod-help',
    area: 'Mod API & Docs',
    file: 'MainActivity.java',
    lines: '2481-2517',
    title: 'In-app "How to write one" dialog was never updated in PRs #2, #3, or #4',
    rootCause:
      'PRs #2, #3, and #4 edited MODS.md only and never touched MOD_HELP in MainActivity.java, so the app UI still displayed the original v7.0 documentation with zero raycast, movement, block lookup, or prompt docs.',
    fix: 'Rewrote MOD_HELP in MainActivity.java to document the complete Mod API v2 surface including events, world lookups, raycastFrom, movement, UI prompts/clicks, and a working iron door button example.',
  },
];

export const FILE_SUMMARIES: FilePatchSummary[] = [
  { path: 'app/src/main/java/app/afkbot/Bot.java', added: 201, removed: 50, purpose: 'Bubble elevator launch, AABB fluid sampling, water-ledge hop, door traversal, steering unlock, velocity/flag getters' },
  { path: 'app/src/main/java/app/afkbot/ModBridge.java', added: 135, removed: 4, purpose: 'apiCaps, full body telemetry, velocity, walkTo, cancelDoor, raycastFrom, blockInfo, findBlocks, ui click bridges' },
  { path: 'app/src/main/java/app/afkbot/MainActivity.java', added: 55, removed: 32, purpose: 'Updated in-app MOD_HELP dialog ("How to write one") to document full Mod API v2' },
  { path: 'app/src/main/java/app/afkbot/ModEngine.java', added: 25, removed: 0, purpose: 'Exposed mod.apiVersion, mod.capabilities(), ui.*, new bot.* and world.* JS bindings' },
  { path: 'app/src/main/java/app/afkbot/ModWorld.java', added: 19, removed: 1, purpose: 'isOpenPassage() for open doors/trapdoors/gates, isWaterlogged(), bubbleDirection()' },
  { path: 'desktop/src/app/afkbot/MovementTest.java', added: 12, removed: 2, purpose: 'Regression tests for bubble surface launch, Mod API v2 capabilities, findBlocks, edge raycast' },
  { path: 'MODS.md', added: 11, removed: 0, purpose: 'Appended Mod API v2 reference section matching the code' },
  { path: 'app/src/main/java/app/afkbot/GameRay.java', added: 6, removed: 2, purpose: 'Fixed 0 * Infinity NaN edge case on exact block boundaries' },
  { path: 'app/src/main/java/app/afkbot/GameHud.java', added: 5, removed: 1, purpose: 'Thumbstick and Jump immediately call cancelDoorTraversal()' },
  { path: '.github/workflows/build.yml', added: 4, removed: 12, purpose: 'Runs bash desktop/run.sh movement, builds AFKBot.apk, and publishes latest v7.21 release on default branch' },
  { path: 'app/build.gradle', added: 2, removed: 2, purpose: 'Bumped versionCode to 45 and versionName to 7.21' },
];

export const API_ENTRIES: ApiEntry[] = [
  { group: 'meta', signature: 'mod.apiVersion', addedInV2: true, description: 'Returns 2 so mods can detect the upgraded API at runtime.' },
  { group: 'meta', signature: 'mod.capabilities()', addedInV2: true, description: 'Returns an array of enabled capability strings (raycast, raycastFrom, blockInfo, findBlocks, doors, water, bubbleColumn, prompts, uiClick, etc.).' },
  { group: 'meta', signature: 'mod.storage.get(key, def) / set(key, val)', addedInV2: false, description: 'Persistent per-mod JSON storage (200 KB max).' },
  { group: 'meta', signature: 'mod.every(ms, fn) / after(ms, fn) / cancel(id)', addedInV2: false, description: 'Repeating and one-shot timers inside the mod thread.' },

  { group: 'events', signature: "mod.on('door', function(e) { ... })", addedInV2: true, description: 'Fires with {phase: opening|entered|done|failed|cancelled, x, y, z, note}.' },
  { group: 'events', signature: "mod.on('water', function(e) { ... })", addedInV2: true, description: 'Fires when entering/exiting water or bubble columns: {inWater, bubble: up|down|"", surface}.' },
  { group: 'events', signature: "mod.on('prompt', function(e) { ... })", addedInV2: false, description: 'Fires when a user taps a modal prompt action button in Play mode ({id}).' },
  { group: 'events', signature: "mod.on('button', function(e) { ... })", addedInV2: false, description: 'Fires when a mod button is tapped on Play, Home, or Modules.' },
  { group: 'events', signature: "mod.on('blockUpdate', function(e) { ... })", addedInV2: false, description: 'Batched server-confirmed block changes ({blocks: [{x, y, z, previous, block, state}]}).' },
  { group: 'events', signature: "mod.on('useBlock', function(e) { ... })", addedInV2: false, description: 'Player right-clicked a block: {x, y, z, face, item}.' },
  { group: 'events', signature: "mod.on('tick', fn)", addedInV2: false, description: 'Runs 20 times per second while inside a world.' },

  { group: 'bot', signature: 'bot.body()', addedInV2: true, description: 'Full physics state: x, y, z, vx, vy, vz, yaw, pitch, onGround, inWater, bubbleColumn, sprinting, sneaking, hCollide, minorHCollide, manual, doorActive, health, food, dimension, mode.' },
  { group: 'bot', signature: 'bot.velocity()', addedInV2: true, description: 'Returns {x, y, z} motion vector in blocks/tick.' },
  { group: 'bot', signature: 'bot.doorActive()', addedInV2: true, description: 'Returns true while automatic door traversal is waiting or walking.' },
  { group: 'bot', signature: 'bot.cancelDoor()', addedInV2: true, description: 'Immediately aborts door waiting/routing and releases steering.' },
  { group: 'bot', signature: 'bot.setManual(on)', addedInV2: true, description: 'Toggles manual movement physics mode directly.' },
  { group: 'bot', signature: 'bot.walkTo(x, z, ms)', addedInV2: true, description: 'Direct straight-line walk fallback toward (x, z) for up to ms.' },
  { group: 'bot', signature: 'bot.goThroughDoor(x, y, z)', addedInV2: true, description: 'Normalizes upper halves, triggers nearest reachable button/lever, retries buttons safely, and walks cleanly through.' },
  { group: 'bot', signature: 'bot.useBlock(x, y, z, face)', addedInV2: true, description: 'Right-clicks a block face with face-point aim validation.' },
  { group: 'bot', signature: 'bot.move(fwd, strafe, jump, sprint, sneak)', addedInV2: false, description: 'Direct continuous key control (-1..1) overriding anti-AFK.' },
  { group: 'bot', signature: 'bot.keys({forward, back, left, right, jump, sprint, sneak})', addedInV2: false, description: 'Object-based key state control.' },
  { group: 'bot', signature: 'bot.look(yaw, pitch) / bot.lookAt(x, y, z)', addedInV2: false, description: 'Turns head rotation cleanly in sync with movement packets.' },
  { group: 'bot', signature: 'bot.useLookedAt()', addedInV2: false, description: 'Interacts with whatever block the crosshair currently hits.' },
  { group: 'bot', signature: 'bot.interact(x, y, z, face, cx, cy, cz) / bot.useOn(...)', addedInV2: false, description: 'Right-clicks a specific local coordinate on a block face.' },
  { group: 'bot', signature: 'bot.hit / mine / mining / stopMining / useItem / swing', addedInV2: false, description: 'Left-click breaking, mining progress, item use, and arm swing.' },

  { group: 'world', signature: 'world.raycastFrom(ox, oy, oz, dx, dy, dz, reach)', addedInV2: true, description: 'Casts a voxel ray from any origin and direction up to 32 blocks, returning [x, y, z, face, distance] or null.' },
  { group: 'world', signature: 'world.blockInfo(x, y, z)', addedInV2: true, description: 'Single lookup returning {id, state, props, fluid, waterlogged, bubbleColumn, openPassage, passable, standable, replaceable, hardness, blockEntity, collision, outline}.' },
  { group: 'world', signature: 'world.findBlocks(ids, radius, limit)', addedInV2: true, description: 'Fast native search sorted by distance around player (radius up to 12, limit up to 256).' },
  { group: 'world', signature: 'world.nearestBlock(ids, radius)', addedInV2: true, description: 'Returns the closest matching block {x, y, z, id, state, distance} or null.' },
  { group: 'world', signature: 'world.isOpenDoor(x, y, z)', addedInV2: true, description: 'True for open doors, trapdoors, or fence gates.' },
  { group: 'world', signature: 'world.isWaterlogged(x, y, z)', addedInV2: true, description: 'True if the block state holds waterlogged=true.' },
  { group: 'world', signature: 'world.bubbleColumn(x, y, z)', addedInV2: true, description: 'Returns "up" (soul sand), "down" (magma), or null.' },
  { group: 'world', signature: 'world.raycast(yaw, pitch, reach)', addedInV2: false, description: 'Eye raycast up to 16 blocks using current or custom look angles.' },
  { group: 'world', signature: 'world.scan(min, max, opts)', addedInV2: false, description: 'Bounded inclusive cube scan (max 4096 cells) with optional id filter and shapes.' },
  { group: 'world', signature: 'world.block / state / prop / passable / standable / collision / outline', addedInV2: false, description: 'Direct cell and shape lookups.' },

  { group: 'ui', signature: 'ui.prompt({title, text, buttons: [{id, label}]})', addedInV2: true, description: 'Displays a modal action prompt over the Play screen (1-4 buttons).' },
  { group: 'ui', signature: 'ui.closePrompt()', addedInV2: true, description: 'Closes the active prompt overlay.' },
  { group: 'ui', signature: 'ui.buttons([{id, label, help}])', addedInV2: true, description: 'Shows tappable mod buttons on Play, Home, and Modules.' },
  { group: 'ui', signature: 'ui.status([{text, color}], {screen})', addedInV2: true, description: 'Displays colored status lines at top-left of Play screen.' },
  { group: 'ui', signature: 'ui.clickButton(id)', addedInV2: true, description: 'Programmatically triggers one of this mod’s button handlers.' },
  { group: 'ui', signature: 'ui.clickPrompt(id)', addedInV2: true, description: 'Programmatically selects one of this mod’s prompt actions.' },
  { group: 'ui', signature: 'ui.say(text) / ui.alert(title, text)', addedInV2: true, description: 'Local chat line or Android notification alert.' },

  { group: 'nav', signature: 'nav.plan(goal, bounds) / tick / path / arrived / stop / clear', addedInV2: false, description: 'A* pathfinder with open-door traversal support.' },
  { group: 'inv', signature: 'inv.items() / held() / select(i) / swap(slot, hb) / container() / quickMove(slot) / close()', addedInV2: false, description: 'Full client-predicted inventory and container management.' },
];

export const MOD_HELP_TEXT = `A mod is a JavaScript file (Mod API v2). Start it with a header:

// @name My Mod
// @description What it does
// @version 1.0

META
  mod.apiVersion          2
  mod.capabilities()      list of supported features

EVENTS  mod.on(name, function (e) { ... })
  join / leave / kicked / health / death / second
  tick                    20x per second in world
  chat                    e.message, e.sender, e.raw, e.system
  playerEnter / Leave     e.name, e.distance, e.friend
  button / prompt         e.id (Play or Home card taps)
  settings                e.key, e.value
  useBlock                e.x, e.y, e.z, e.face, e.item
  blockUpdate             e.blocks[] confirmed changes
  door                    e.phase (opening/entered/done/failed/cancelled), x, y, z
  water                   e.inWater, e.bubble (up/down/''), e.surface

TIMERS & STORAGE
  mod.every(ms, fn), mod.after(ms, fn), mod.cancel(id)
  mod.storage.get(key, default), mod.storage.set(key, val)

BOT & MOVEMENT
  bot.pos(), bot.velocity(), bot.body() (full physics state)
  bot.control(on), bot.setManual(on), bot.stop()
  bot.keys({forward, back, left, right, jump, sprint, sneak})
  bot.move(fwd, strafe, jump, sprint, sneak)
  bot.look(yaw, pitch), bot.lookAt(x, y, z)
  bot.walkTo(x, z, ms), bot.goThroughDoor(x, y, z)
  bot.doorActive(), bot.cancelDoor()
  bot.useBlock(x, y, z, face), bot.useLookedAt()
  bot.interact(x, y, z, face, cx, cy, cz), bot.useOn(...)
  bot.hit(x, y, z, face), bot.mine(x, y, z, face), bot.stopMining()
  bot.chat(t), bot.command(c), bot.jump(), bot.log(t), bot.disconnect(r)

WORLD, RAYCAST & BLOCK LOOKUP
  world.block(x, y, z), world.state(x, y, z), world.prop(x, y, z, k)
  world.blockInfo(x, y, z)      id, props, fluid, shapes, passable
  world.raycast(yaw, pitch, reach)
  world.raycastFrom(ox, oy, oz, dx, dy, dz, reach)
  world.lookedAt()              current crosshair target
  world.scan(min, max, opts)    up to 4096 cells
  world.findBlocks(ids, r, lim), world.nearestBlock(ids, r)
  world.passable / standable / wet / fluid / replaceable
  world.isOpenDoor / isWaterlogged / bubbleColumn (x, y, z)
  world.collision(x, y, z), world.outline(x, y, z), world.flood(x, y, z, r)

NAV & INVENTORY
  nav.plan(goal, bounds), nav.tick(), nav.path(), nav.arrived(), nav.stop()
  inv.items(), inv.held(), inv.select(i), inv.swap(s, hb), inv.container()
  inv.quickMove(slot), inv.close()

UI & PROMPTS
  ui.buttons([...]), ui.status([...], {screen: true})
  ui.prompt({title, text, buttons: [{id, label}]}), ui.closePrompt()
  ui.clickButton(id), ui.clickPrompt(id), ui.say(t), ui.alert(title, t)
  mod.settings([...]), mod.command(['name'], fn)`;

export const SMART_DOOR_MOD_JS = `// @name Smart Doors & Water Assist
// @description One-tap iron door traversal with stair-lip hop, bubble elevator assist, and live prompt control.
// @version 2.0
// @author MCafk Fix Workbench

var hasV2 = (mod.apiVersion || 1) >= 2;
var cfg = mod.settings([
  { key: 'autoAssistWater', tab: 'Water', type: 'toggle', default: true, label: 'Auto jump at top of bubble elevators' },
  { key: 'doorRange', tab: 'Doors', type: 'slider', min: 2, max: 6, default: 4, label: 'Door search range: {v} blocks' }
]);

ui.buttons([
  { id: 'door', label: 'Go Through Door', help: 'Finds the nearest iron door, clicks its button/lever, and walks through.' },
  { id: 'cancel', label: 'Unlock Controls', help: 'Immediately cancels active door movement.' }
]);

function updateStatus(line, color) {
  ui.status([{ text: line, color: color || 'gray' }], { screen: true });
}

mod.on('door', function (e) {
  var color = e.phase === 'done' ? 'green' : e.phase === 'failed' ? 'red' : 'gold';
  updateStatus('Door: ' + e.phase + (e.note ? ' (' + e.note + ')' : ''), color);
});

mod.on('water', function (e) {
  if (e.bubble === 'up') updateStatus(e.surface ? 'Bubble top — launching' : 'Bubble elevator ↑', 'aqua');
  else if (e.bubble === 'down') updateStatus('Magma column ↓', 'yellow');
  else if (e.inWater) updateStatus('Swimming', 'aqua');
  else updateStatus('On land', 'gray');
});

mod.on('button', function (e) {
  if (e.id === 'cancel') {
    bot.cancelDoor();
    bot.stop();
    updateStatus('Controls unlocked', 'green');
    return;
  }
  if (e.id !== 'door') return;

  var hit = world.lookedAt();
  var target = null;
  if (hit) {
    var info = hasV2 ? world.blockInfo(hit[0], hit[1], hit[2]) : null;
    if (info && (info.id === 'iron_door' || info.id === 'iron_trapdoor')) {
      target = { x: hit[0], y: hit[1], z: hit[2] };
    }
  }
  if (!target && hasV2) {
    target = world.nearestBlock(['iron_door', 'iron_trapdoor'], cfg.doorRange);
  }
  if (!target) {
    ui.say('No iron door found within ' + cfg.doorRange + ' blocks.');
    return;
  }
  var msg = bot.goThroughDoor(target.x, target.y, target.z);
  ui.say(msg);
});

mod.on('tick', function () {
  if (!cfg.autoAssistWater || !hasV2) return;
  var b = bot.body();
  if (!b || !b.inWater) return;
  if (b.bubbleColumn === 'up' && b.hCollide) {
    // Assist escaping the very lip of a bubble elevator into a hallway
    bot.move(1, 0, true, true, false);
  }
});

updateStatus(hasV2 ? 'Ready (Mod API v2)' : 'Needs Mod API v2 patch', hasV2 ? 'green' : 'red');
`;
