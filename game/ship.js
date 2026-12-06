// Ship physics and rendering for Starfall Survey.
const Ship = (() => {
  function createShip(home) {
    return { x: home.x + 42, y: home.y - 28, vx: 0, vy: 0, angle: -0.5, thrusting: false };
  }

  function updateShipPhysics(state, input, dt) {
    const ship = state.ship;
    let ax = 0;
    let ay = 0;
    if (input.left) ax -= 150;
    if (input.right) ax += 150;
    if (input.up) ay -= 150;
    if (input.down) ay += 150;
    if (state.waypoint && !ax && !ay) {
      const dx = state.waypoint.x - ship.x;
      const dy = state.waypoint.y - ship.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 14) state.waypoint = null;
      else { ax = (dx / dist) * 135; ay = (dy / dist) * 135; }
    }
    ship.thrusting = Boolean(ax || ay);
    if (ship.thrusting && state.fuel > 0) {
      ship.vx += ax * dt;
      ship.vy += ay * dt;
      state.fuel = Math.max(0, state.fuel - dt * 2.1);
      ship.angle = Math.atan2(ay, ax);
    }
    if (input.brake && state.fuel > 0) {
      ship.vx *= Math.pow(0.12, dt);
      ship.vy *= Math.pow(0.12, dt);
      state.fuel = Math.max(0, state.fuel - dt * 0.8);
    }
    ship.vx *= Math.pow(0.82, dt);
    ship.vy *= Math.pow(0.82, dt);
    ship.x += ship.vx * dt;
    ship.y += ship.vy * dt;
    ship.x = Math.max(18, Math.min(902, ship.x));
    ship.y = Math.max(18, Math.min(602, ship.y));
    if (Math.abs(ship.vx) + Math.abs(ship.vy) > 8 && !ship.thrusting) ship.angle = Math.atan2(ship.vy, ship.vx);
  }

  function drawShip(ctx, ship) {
    ctx.save();
    ctx.translate(ship.x, ship.y);
    ctx.rotate(ship.angle);
    if (ship.thrusting) {
      ctx.fillStyle = '#ffb347';
      ctx.beginPath();
      ctx.moveTo(-14, 0);
      ctx.lineTo(-30, -6);
      ctx.lineTo(-24, 0);
      ctx.lineTo(-30, 6);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#f4f7ff';
    ctx.beginPath();
    ctx.moveTo(20, 0);
    ctx.lineTo(-13, -11);
    ctx.lineTo(-7, 0);
    ctx.lineTo(-13, 11);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#57b7ff';
    ctx.beginPath();
    ctx.arc(5, 0, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  return { createShip, updateShipPhysics, drawShip };
})();
