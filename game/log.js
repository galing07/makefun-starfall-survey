// Discovery log, scanning and charting for Starfall Survey.
const Survey = (() => {
  function addLogEntry(state, text) {
    state.log.unshift(text);
    state.log = state.log.slice(0, 7);
    const list = document.getElementById('log');
    list.innerHTML = '';
    for (const item of state.log) {
      const li = document.createElement('li');
      li.textContent = item;
      list.appendChild(li);
    }
  }

  function nearestSite(state) {
    let best = null;
    let bestDist = Infinity;
    for (const site of state.world.sites) {
      const dist = Math.hypot(site.x - state.ship.x, site.y - state.ship.y);
      if (dist < bestDist) { best = site; bestDist = dist; }
    }
    return { site: best, dist: bestDist };
  }

  function scanNearestSite(state) {
    if (state.over) return;
    state.scanPulse = 1;
    const { site, dist } = nearestSite(state);
    if (!site || dist > 260) {
      addLogEntry(state, 'Scan returned only star noise.');
      return;
    }
    site.scanned = true;
    const warning = site.hazard ? ' Hazard marked: approach slowly.' : ' Approach looks clear.';
    addLogEntry(state, `Scanned ${site.name}: ${site.find}.${warning}`);
  }

  function chartSite(state, site) {
    site.charted = true;
    state.charted += 1;
    state.artifacts += 1;
    state.fuel = Math.min(100, state.fuel + site.yield);
    let note = `Charted ${site.name}: found ${site.find}; recovered ${site.yield} fuel.`;
    if (site.hazard && !site.scanned) {
      state.hull = Math.max(0, state.hull - 18);
      note += ' Unscanned hazard scorched the hull.';
    }
    if (site.hazard && site.scanned) note += ' The scan let the crew slip past safely.';
    addLogEntry(state, note);
  }

  function checkDiscoveries(state) {
    for (const site of state.world.sites) {
      if (!site.charted && Math.hypot(site.x - state.ship.x, site.y - state.ship.y) < site.r + 18) chartSite(state, site);
    }
  }

  function chartSiteForState(state, site) {
    if (!site.charted) chartSite(state, site);
  }

  return { addLogEntry, scanNearestSite, checkDiscoveries, chartSiteForState };
})();
