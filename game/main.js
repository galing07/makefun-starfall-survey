// Game state, input, HUD and the main loop for Starfall Survey.
const canvas = document.getElementById('map');
const ctx = canvas.getContext('2d');
const input = { left: false, right: false, up: false, down: false, brake: false };
let state = createExpedition();

function createExpedition() {
  const world = World.createStarMap();
  const fresh = {
    world,
    ship: Ship.createShip(world.home),
    fuel: 100,
    hull: 100,
    charted: 0,
    artifacts: 0,
    clock: 0,
    log: [],
    waypoint: null,
    scanPulse: 0,
    over: false,
    won: false,
  };
  Survey.addLogEntry(fresh, 'Left Port with full tanks. Six sites wait in sector K-7.');
  Survey.addLogEntry(fresh, 'Scan a site before entering its ring if the chart feels thin.');
  return fresh;
}

function loadExpeditionState(name) {
  if (name === 'mid') {
    state.ship.x = 505;
    state.ship.y = 255;
    state.ship.angle = -0.4;
    state.fuel = 61;
    state.hull = 82;
    state.clock = 96;
    for (const site of state.world.sites.slice(0, 3)) { site.scanned = true; }
    Survey.chartSiteForState(state, state.world.sites[0]);
    Survey.chartSiteForState(state, state.world.sites[1]);
    state.waypoint = { x: 590, y: 330 };
    Survey.addLogEntry(state, 'Course set for Ember Dock: the fuel cache could decide the route home.');
  }
  if (name === 'win') {
    state.ship.x = 800;
    state.ship.y = 470;
    state.fuel = 34;
    state.hull = 76;
    state.clock = 214;
    for (const site of state.world.sites) { site.scanned = true; Survey.chartSiteForState(state, site); }
    state.over = true;
    state.won = true;
    Survey.addLogEntry(state, 'All six sites charted. The Far Lantern answers with a steady green blink.');
  }
  updateHud();
}

function updateHud() {
  document.getElementById('fuelText').textContent = Math.round(state.fuel);
  document.getElementById('hullText').textContent = Math.round(state.hull);
  document.getElementById('fuelBar').style.width = `${state.fuel}%`;
  document.getElementById('hullBar').style.width = `${state.hull}%`;
  document.getElementById('sitesText').textContent = `${state.charted} / 6`;
  document.getElementById('artText').textContent = state.artifacts;
  const mins = Math.floor(state.clock / 60);
  const secs = String(Math.floor(state.clock % 60)).padStart(2, '0');
  document.getElementById('clockText').textContent = `${mins}:${secs}`;
  const banner = document.getElementById('banner');
  if (state.won) banner.textContent = 'Expedition complete: sector K-7 is charted. Press R to fly again.';
  else if (state.over) banner.textContent = 'Expedition stranded. Press R to try a leaner route.';
  else banner.textContent = 'Chart all six sites before fuel or hull runs out.';
}

function endExpedition(won, reason) {
  state.over = true;
  state.won = won;
  Survey.addLogEntry(state, reason);
  updateHud();
}

function stepExpedition(dt) {
  if (!state.over) {
    state.clock += dt;
    Ship.updateShipPhysics(state, input, dt);
    Survey.checkDiscoveries(state);
    if (state.charted >= 6) endExpedition(true, 'All six sites charted. The Far Lantern answers with a steady green blink.');
    else if (state.fuel <= 0) endExpedition(false, 'Fuel exhausted between stars. The log ends mid-sentence.');
    else if (state.hull <= 0) endExpedition(false, 'Hull failure forced an emergency beacon.');
  }
  state.scanPulse = Math.max(0, state.scanPulse - dt * 0.9);
  World.drawStarMap(ctx, state);
  Ship.drawShip(ctx, state.ship);
  updateHud();
}

let lastTime = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  stepExpedition(dt);
  requestAnimationFrame(frame);
}

function setKey(event, down) {
  const key = event.key.toLowerCase();
  if (key === 'arrowleft' || key === 'a') input.left = down;
  if (key === 'arrowright' || key === 'd') input.right = down;
  if (key === 'arrowup' || key === 'w') input.up = down;
  if (key === 'arrowdown' || key === 's') input.down = down;
  if (key === 'b') input.brake = down;
  if (down && key === ' ') { event.preventDefault(); Survey.scanNearestSite(state); }
  if (down && key === 'r') { state = createExpedition(); updateHud(); }
}

document.addEventListener('keydown', (event) => setKey(event, true));
document.addEventListener('keyup', (event) => setKey(event, false));
canvas.addEventListener('click', (event) => {
  const rect = canvas.getBoundingClientRect();
  state.waypoint = {
    x: (event.clientX - rect.left) * (canvas.width / rect.width),
    y: (event.clientY - rect.top) * (canvas.height / rect.height),
  };
});
document.getElementById('scanBtn').addEventListener('click', () => Survey.scanNearestSite(state));
document.getElementById('brakeBtn').addEventListener('click', () => { state.ship.vx = 0; state.ship.vy = 0; });
document.getElementById('restartBtn').addEventListener('click', () => { state = createExpedition(); updateHud(); });

const preset = new URLSearchParams(location.search).get('state') || location.hash.slice(1);
if (preset) loadExpeditionState(preset);
updateHud();
requestAnimationFrame(frame);
