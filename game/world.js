// Star map generation and rendering for Starfall Survey.
const World = (() => {
  function seededRandom(seed) {
    let value = seed >>> 0;
    return () => {
      value = (value * 1664525 + 1013904223) >>> 0;
      return value / 4294967296;
    };
  }

  function createStarMap() {
    const random = seededRandom(7122026);
    const stars = Array.from({ length: 180 }, () => ({
      x: random() * 920,
      y: random() * 620,
      r: 0.7 + random() * 1.9,
      a: 0.35 + random() * 0.65,
    }));
    const sites = [
      { name: 'Verdant Reach', x: 150, y: 120, r: 34, color: '#58c472', yield: 18, hazard: false, find: 'chlorophyll lakes', charted: false, scanned: false },
      { name: 'Cinder Vault', x: 430, y: 95, r: 28, color: '#e07a4f', yield: 26, hazard: true, find: 'a buried reactor', charted: false, scanned: false },
      { name: 'Pale Meridian', x: 760, y: 150, r: 38, color: '#8fd0ff', yield: 12, hazard: false, find: 'glass dunes', charted: false, scanned: false },
      { name: 'The Listening Reef', x: 250, y: 360, r: 30, color: '#b79cff', yield: 22, hazard: true, find: 'a singing signal', charted: false, scanned: false },
      { name: 'Ember Dock', x: 590, y: 330, r: 26, color: '#ffd76a', yield: 30, hazard: false, find: 'a fuel cache', charted: false, scanned: false },
      { name: 'Far Lantern', x: 820, y: 500, r: 32, color: '#ff9db1', yield: 16, hazard: true, find: 'an ancient beacon', charted: false, scanned: false },
    ];
    return { stars, sites, home: { x: 80, y: 540, r: 22 } };
  }

  function drawStarMap(ctx, state) {
    ctx.fillStyle = '#071126';
    ctx.fillRect(0, 0, 920, 620);
    for (const star of state.world.stars) {
      ctx.globalAlpha = star.a;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = 'rgba(127,178,255,.25)';
    ctx.lineWidth = 1;
    for (let x = 80; x < 920; x += 80) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 620); ctx.stroke(); }
    for (let y = 80; y < 620; y += 80) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(920, y); ctx.stroke(); }
    drawHomePort(ctx, state.world.home);
    for (const site of state.world.sites) drawSite(ctx, site, state);
    if (state.waypoint) {
      ctx.strokeStyle = '#ffd76a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(state.ship.x, state.ship.y);
      ctx.lineTo(state.waypoint.x, state.waypoint.y);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(state.waypoint.x, state.waypoint.y, 9, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (state.scanPulse > 0) {
      ctx.strokeStyle = 'rgba(87,183,255,.8)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(state.ship.x, state.ship.y, 40 + (1 - state.scanPulse) * 190, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  function drawHomePort(ctx, home) {
    ctx.fillStyle = '#dfe9ff';
    ctx.beginPath();
    ctx.arc(home.x, home.y, home.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#071126';
    ctx.font = 'bold 13px Verdana';
    ctx.textAlign = 'center';
    ctx.fillText('PORT', home.x, home.y + 4);
  }

  function drawSite(ctx, site, state) {
    const near = Math.hypot(site.x - state.ship.x, site.y - state.ship.y) < 190;
    ctx.fillStyle = site.color;
    ctx.beginPath();
    ctx.arc(site.x, site.y, site.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.35)';
    ctx.beginPath();
    ctx.arc(site.x - site.r * 0.3, site.y - site.r * 0.3, site.r * 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = site.charted ? '#57d977' : '#ffffff';
    ctx.lineWidth = site.charted ? 4 : 2;
    ctx.beginPath();
    ctx.arc(site.x, site.y, site.r + 6, 0, Math.PI * 2);
    ctx.stroke();
    if (site.hazard && site.scanned && !site.charted) {
      ctx.fillStyle = '#ffdf6b';
      ctx.font = 'bold 20px Verdana';
      ctx.textAlign = 'center';
      ctx.fillText('!', site.x, site.y + 7);
    }
    if (site.scanned || site.charted || near) {
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 14px Verdana';
      ctx.textAlign = 'center';
      ctx.fillText(site.name, site.x, site.y + site.r + 24);
    }
  }

  return { createStarMap, drawStarMap };
})();
