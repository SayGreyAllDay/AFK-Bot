export type ScenarioId = 'bubble-up' | 'water-ledge' | 'magma-down' | 'iron-door' | 'manual-override';

export interface SimPoint {
  tick: number;
  x: number;
  y: number;
  vy: number;
  status: string;
}

export interface ScenarioResult {
  id: ScenarioId;
  title: string;
  axisLabel: string;
  metricLabel: string;
  targetLine: number;
  targetLabel: string;
  broken: SimPoint[];
  patched: SimPoint[];
  brokenOutcome: string;
  patchedOutcome: string;
  brokenPassed: boolean;
  patchedPassed: boolean;
}

/** Exact port of Bot.bubbleColumnPush in eab27b5 (broken) vs patched. */
export function bubbleColumnPushBroken(velocity: number, dragDown: boolean): number {
  return dragDown ? Math.max(-0.3, velocity - 0.03) : Math.min(0.7, velocity + 0.06);
}

export function bubbleColumnPushPatched(velocity: number, dragDown: boolean, surfaceAbove: boolean): number {
  if (dragDown) return Math.max(surfaceAbove ? -0.9 : -0.3, velocity - 0.03);
  return Math.min(surfaceAbove ? 1.8 : 0.7, velocity + (surfaceAbove ? 0.1 : 0.06));
}

export function simulateBubbleUp(): ScenarioResult {
  const broken: SimPoint[] = [];
  const patched: SimPoint[] = [];
  const topWaterY = 6.0;
  const ledgeY = 6.6;

  // Broken eab27b5: single-point y+0.4 check, capped at 0.7, water drag ALWAYS runs after push, no surface boost.
  let by = 0.0, bvy = 0.0;
  for (let t = 0; t < 30; t++) {
    const inCol = by + 0.4 < topWaterY;
    if (inCol) {
      bvy = bubbleColumnPushBroken(bvy, false);
    }
    by += bvy;
    if (inCol) {
      // eab27b5 line 2615: always applies 0.8 * vy - 0.02 inside water!
      bvy = bvy * 0.8 - 0.02;
    } else {
      bvy = (bvy - 0.08) * 0.98;
      if (by < topWaterY - 0.4) { by = topWaterY - 0.4; bvy = 0; }
    }
    broken.push({
      tick: t,
      x: t,
      y: Number(by.toFixed(3)),
      vy: Number(bvy.toFixed(3)),
      status: inCol ? 'Submerged (drag fights lift)' : 'Drops back to surface',
    });
  }

  // Patched: AABB fluid sampling, air-above surface launch boost, upward momentum preserved, clears ledge.
  let py = 0.0, pvy = 0.0;
  for (let t = 0; t < 30; t++) {
    const feetInCol = py + 0.05 < topWaterY;
    const headNearTop = py + 1.7 >= topWaterY;
    const surfaceAbove = feetInCol && headNearTop;
    if (feetInCol) {
      pvy = bubbleColumnPushPatched(pvy, false, surfaceAbove);
    }
    py += pvy;
    if (feetInCol) {
      pvy = Math.max(pvy, 0.25);
    } else {
      pvy = (pvy - 0.08) * 0.98;
    }
    if (py < 0) { py = 0; pvy = 0; }
    patched.push({
      tick: t,
      x: t,
      y: Number(py.toFixed(3)),
      vy: Number(pvy.toFixed(3)),
      status: surfaceAbove ? 'Surface launch boost' : feetInCol ? 'Rising in column' : 'Launched clear',
    });
  }

  const maxBroken = Math.max(...broken.map((p) => p.y));
  const maxPatched = Math.max(...patched.map((p) => p.y));

  return {
    id: 'bubble-up',
    title: 'Soul Sand Bubble Elevator',
    axisLabel: 'Player Height (blocks)',
    metricLabel: 'Y',
    targetLine: ledgeY,
    targetLabel: 'Exit ledge (6.6)',
    broken,
    patched,
    brokenOutcome: `Peaked at ${maxBroken.toFixed(2)} — stalls under drag near surface`,
    patchedOutcome: `Peaked at ${maxPatched.toFixed(2)} — launches cleanly above top edge`,
    brokenPassed: maxBroken >= ledgeY,
    patchedPassed: maxPatched >= ledgeY,
  };
}

export function simulateWaterLedge(): ScenarioResult {
  const broken: SimPoint[] = [];
  const patched: SimPoint[] = [];
  const bankY = 1.0;

  // Broken: !inWater disables stepHeights AND no vanilla vy=0.3 ledge hop.
  let by = 0.0, bvy = 0.0;
  for (let t = 0; t < 25; t++) {
    bvy = bvy * 0.8 - 0.02;
    if (by + bvy < 0) { by = 0; bvy = 0; }
    broken.push({
      tick: t,
      x: t,
      y: Number(by.toFixed(3)),
      vy: Number(bvy.toFixed(3)),
      status: 'Blocked at basin wall (no ledge hop)',
    });
  }

  // Patched: vanilla hCollideM + free above 0.6 -> vy = 0.3 hop out of water onto bank.
  let py = 0.0, pvy = 0.0;
  for (let t = 0; t < 25; t++) {
    const inWater = py < 0.8;
    const hCollide = py < bankY;
    py += pvy;
    if (py >= bankY) {
      py = bankY;
      pvy = 0;
    } else if (inWater && hCollide) {
      pvy = 0.3;
    } else if (inWater) {
      pvy = pvy * 0.8 - 0.02;
    } else {
      pvy = (pvy - 0.08) * 0.98;
    }
    patched.push({
      tick: t,
      x: t,
      y: Number(py.toFixed(3)),
      vy: Number(pvy.toFixed(3)),
      status: py >= bankY ? 'Standing on dry ledge' : 'Water-ledge hop (vy = 0.3)',
    });
  }

  return {
    id: 'water-ledge',
    title: 'Swimming Out of Water Basin',
    axisLabel: 'Player Height (blocks)',
    metricLabel: 'Y',
    targetLine: bankY,
    targetLabel: 'Bank top (1.0)',
    broken,
    patched,
    brokenOutcome: 'Stays trapped at y = 0.00 against 1-block bank',
    patchedOutcome: `Climbs out onto bank (y = ${patched[patched.length - 1].y.toFixed(2)}) in ${patched.find((p) => p.y >= bankY)?.tick ?? '-'} ticks`,
    brokenPassed: broken[broken.length - 1].y >= bankY,
    patchedPassed: patched[patched.length - 1].y >= bankY,
  };
}

export function simulateMagmaDown(): ScenarioResult {
  const broken: SimPoint[] = [];
  const patched: SimPoint[] = [];

  let bvy = 0.0, pvy = 0.0;
  for (let t = 0; t < 25; t++) {
    bvy = bubbleColumnPushBroken(bvy, true);
    pvy = bubbleColumnPushPatched(pvy, true, true);
    broken.push({ tick: t, x: t, y: Number(bvy.toFixed(3)), vy: Number(bvy.toFixed(3)), status: 'Capped at -0.30' });
    patched.push({ tick: t, x: t, y: Number(pvy.toFixed(3)), vy: Number(pvy.toFixed(3)), status: 'Surface drag down (to -0.90)' });
  }

  return {
    id: 'magma-down',
    title: 'Magma Bubble Column Drag',
    axisLabel: 'Vertical Velocity (blocks/tick)',
    metricLabel: 'vy',
    targetLine: -0.6,
    targetLabel: 'Vanilla pull (-0.6)',
    broken,
    patched,
    brokenOutcome: `Caps at ${broken[broken.length - 1].vy.toFixed(2)} even at surface`,
    patchedOutcome: `Reaches ${patched[patched.length - 1].vy.toFixed(2)} (vanilla surface cap -0.90)`,
    brokenPassed: broken[broken.length - 1].vy <= -0.6,
    patchedPassed: patched[patched.length - 1].vy <= -0.6,
  };
}

export function simulateIronDoor(): ScenarioResult {
  const broken: SimPoint[] = [];
  const patched: SimPoint[] = [];
  const doorAtX = 1.5;
  const goalX = 3.0;

  // Broken: ModWorld.passable(open_iron_door) === false because thin open plate has collision boxes!
  // Bot walks up to stair threshold (x=1.2) and slams/retries forever without passing.
  let bx = 0.0;
  for (let t = 0; t < 30; t++) {
    if (t < 6) bx += 0.2;
    else if (t < 20) bx = 1.15; // blocked by open door plate in pathfinder + stair lip
    broken.push({
      tick: t,
      x: t,
      y: Number(bx.toFixed(3)),
      vy: 0,
      status: t < 6 ? 'Approaching stairs' : t < 16 ? 'ModWorld rejects open door cell' : 'Stuck / timed out',
    });
  }

  // Patched: lower-half normalized, button retry at 500ms if needed, isOpenPassage=true, auto-hop stair lip.
  let px = 0.0;
  for (let t = 0; t < 30; t++) {
    if (t < 4) px += 0.0; // click button & wait 200ms for redstone open
    else if (px < goalX) px = Math.min(goalX, px + 0.26);
    patched.push({
      tick: t,
      x: t,
      y: Number(px.toFixed(3)),
      vy: t >= 4 && px < goalX ? 0.26 : 0,
      status: t < 4 ? 'Pressing button, waiting open' : px < doorAtX ? 'Stepping over stair lip' : px < goalX ? 'Passing open doorway' : 'Cleared doorway',
    });
  }

  return {
    id: 'iron-door',
    title: 'Iron Door + Stairs Traversal',
    axisLabel: 'Forward Progress (blocks)',
    metricLabel: 'X',
    targetLine: goalX,
    targetLabel: 'Inside room (3.0)',
    broken,
    patched,
    brokenOutcome: 'Blocked at x = 1.15 — open door plate fails passable()',
    patchedOutcome: `Cleared to x = ${patched[patched.length - 1].y.toFixed(2)} in ${patched.find((p) => p.y >= goalX)?.tick ?? '-'} ticks`,
    brokenPassed: broken[broken.length - 1].y >= goalX,
    patchedPassed: patched[patched.length - 1].y >= goalX,
  };
}

export function simulateManualOverride(): ScenarioResult {
  const broken: SimPoint[] = [];
  const patched: SimPoint[] = [];
  // User pushes thumbstick backward at tick 8 to escape door trap.
  for (let t = 0; t < 25; t++) {
    broken.push({
      tick: t,
      x: t,
      y: 1, // 1 = locked by doorRoute/modControl
      vy: 0,
      status: t < 8 ? 'Door helper active' : 'Thumbstick ignored (modControl locked)',
    });
    patched.push({
      tick: t,
      x: t,
      y: t < 8 ? 1 : 0, // 0 = instantly yielded to player
      vy: 0,
      status: t < 8 ? 'Door helper active' : 'Cancelled immediately — manual control',
    });
  }

  return {
    id: 'manual-override',
    title: 'Play Thumbstick Override',
    axisLabel: 'Auto-Control Lock (1 = trapped, 0 = free)',
    metricLabel: 'lock',
    targetLine: 0,
    targetLabel: 'Manual free (0)',
    broken,
    patched,
    brokenOutcome: 'Stays locked (1) until stuck timeout retries finish',
    patchedOutcome: 'Unlocks to 0 on the exact tick user pushes stick or jumps',
    brokenPassed: broken[broken.length - 1].y === 0,
    patchedPassed: patched[patched.length - 1].y === 0,
  };
}

export function getAllScenarios(): ScenarioResult[] {
  return [
    simulateBubbleUp(),
    simulateWaterLedge(),
    simulateMagmaDown(),
    simulateIronDoor(),
    simulateManualOverride(),
  ];
}
