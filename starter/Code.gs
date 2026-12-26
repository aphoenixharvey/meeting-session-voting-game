/**
 * Copyright (c) 2026 Phoenix Harvey
 * SPDX-License-Identifier: MIT
 *
 * Voting Game starter: Day 1, "The Tree Trimming Party" (example theme)
 * Teams claim a spot at themed stations. Each team is already in its own room.
 * When a team locks in a station, its marker is placed there, specific facilitators
 * are assigned to it, revealed to that team only, and announced on the presenter
 * dashboard so they know where to go.
 *
 * One web app URL, two kinds of visitors (everyone signs in with an organization
 * Google account):
 *   admin   (email on ADMIN_EMAILS, or ?k=ADMIN_KEY as a backup)
 *           -> every tab, plus Admin (links, reset) and the names of open spots
 *   everyone else in the organization
 *           -> Presenter, Teams and Status tabs; a team link (?r=team-a)
 *              opens just the voting page
 */

// Backup way in. Replace with your own random string and never commit a real one.
// The key does nothing while it still says CHANGE-ME.
var ADMIN_KEY = 'CHANGE-ME';

// Admins are identified by their Google sign-in. ADMIN_KEY is only a backup.
var ADMIN_EMAILS = [
  'admin1@example.com',
  'admin2@example.com'
];
var STATE_KEY = 'GAME_STATE_DAY1_V1';   // change per game so states never collide

var REGIONS = [
  { id: 'team-a', name: 'Team A' },
  { id: 'team-b', name: 'Team B' },
  { id: 'team-c', name: 'Team C' },
  { id: 'team-d', name: 'Team D' },
  { id: 'team-e', name: 'Team E' },
  { id: 'team-f', name: 'Team F' }
];

/**
 * Options (stations). Each is either a flat `presenters` list (one facilitator per
 * spot), or a `spots` list where each spot is an array of facilitators (a pair is [A, B]).
 * Order matters: the first team to claim gets the first spot (see assign_).
 * Array order is page order: put the widest station last so it can span the row.
 * `title` is the themed name on the sign; `sub` is the plain description under it.
 * Total spots should be at least the number of teams.
 */
var OPTIONS = [
  { id: 'o1', num: 1, session: 'Session name from your agenda',
    title: 'Themed Title One',
    sub: 'Plain one-line description',
    presenters: ['Facilitator 1', 'Facilitator 2'] },
  { id: 'o2', num: 2, session: 'Another session name',
    title: 'Themed Title Two',
    sub: 'Plain one-line description',
    presenters: ['Facilitator 3', 'Facilitator 4'] },
  { id: 'o3', num: 3, session: 'A paired session',
    title: 'Themed Title Three',
    sub: 'Each spot holds a pair of facilitators',
    spots: [['Facilitator 5', 'Facilitator 6'], ['Facilitator 7', 'Facilitator 8']] }
];

/**
 * Appearance profiles used to draw cartoon likenesses (optional).
 * Keyed by the facilitator name exactly as listed in OPTIONS. Only sent to a screen
 * once that facilitator is revealed (see getState), so faces can't leak before lock-in.
 *   c      0-4  outfit/hat color
 *   skin   hex  skin tone
 *   hair   hex  hair color
 *   style  'short' | 'pulled' | 'mid' | 'long' | 'wavy' | 'braids'
 *   len    hair length for long styles: 'bob' | 'mid' | 'long' (default long)
 *   bangs  true for a full fringe
 *   glasses { t: 'round' | 'square', c: color, w: line width }
 *   beard  hex  full beard color
 *   ear    'stud' | 'hoop' | 'statement' | 'drop' (earc = drop color)
 *   lip    hex  lipstick color
 * Facilitators with no entry get a generic look.
 */
var LOOKS = {
  'Facilitator 1': { c: 0, skin: '#c48a63', hair: '#1f1a1a', style: 'pulled',
                     glasses: { t: 'round', c: '#7a4a2a', w: 2.4 }, ear: 'stud' },
  'Facilitator 2': { c: 1, skin: '#7b4a32', hair: '#1a1412', style: 'braids' },
  'Facilitator 3': { c: 2, skin: '#f1c9a5', hair: '#b88a4a', style: 'wavy' },
  'Facilitator 4': { c: 3, skin: '#e3b08a', hair: '#4a3426', style: 'short', beard: '#8d8a86' }
};

// Normalize: presenters = flat facilitator list, groups = facilitators per spot, seats = spots.
OPTIONS.forEach(function (o) {
  var spots = o.spots || o.presenters.map(function (p) { return [p]; });
  o.presenters = [].concat.apply([], spots);
  o.groups = spots.map(function (g) { return g.length; });
  o.seats = spots.length;
});

// ---------- roles ----------

function isAdmin_(key) {
  if (key && ADMIN_KEY !== 'CHANGE-ME' && key === ADMIN_KEY) return true;
  var email = '';
  try { email = String(Session.getActiveUser().getEmail() || '').toLowerCase(); } catch (err) {}
  return !!email && ADMIN_EMAILS.indexOf(email) >= 0;
}

// ---------- web app entry ----------

function doGet(e) {
  var p = (e && e.parameter) || {};
  var key = p.k || '';
  var admin = isAdmin_(key);
  var role = admin ? 'admin' : 'org';

  // A region link (?r=...) opens just the voting page, with no tab bar.
  var regionLink = !!p.r && !p.page;
  var page = p.page || (regionLink ? 'vote' : admin ? 'status' : 'presenter');
  if (page === 'region') page = 'vote';

  var allowed = admin ? ['status', 'vote', 'presenter', 'regions', 'admin']
                      : ['vote', 'presenter', 'regions', 'status'];
  if (allowed.indexOf(page) < 0) page = regionLink ? 'vote' : 'presenter';

  var t = HtmlService.createTemplateFromFile(page);
  t.region = p.r || '';
  t.key = admin ? key : '';
  t.role = role;
  t.page = page;
  t.baseUrl = ScriptApp.getService().getUrl();
  t.nav = regionLink ? '' : navHtml_(role, key, page, t.baseUrl);
  return t.evaluate()
    .setTitle({ vote: 'Vote', presenter: 'Presenter', regions: 'Teams', status: 'Status', admin: 'Admin' }[page] + ' | The Tree Trimming Party')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

/** Tab bar. Admins get every tab; everyone else gets Presenter, Regions and Status. */
function navHtml_(role, key, page, baseUrl) {
  var tabs = role === 'admin'
    ? [['status', 'Status'], ['presenter', 'Presenter'], ['regions', 'Teams'], ['vote', 'Vote'], ['admin', 'Admin']]
    : [['presenter', 'Presenter'], ['regions', 'Teams'], ['status', 'Status']];
  return '<nav class="nav" aria-label="Views">' + tabs.map(function (t) {
    return '<a target="_top" class="' + (t[0] === page ? 'on" aria-current="page' : '') + '" href="' + baseUrl +
      '?page=' + t[0] + (key ? '&k=' + encodeURIComponent(key) : '') + '">' + t[1] + '</a>';
  }).join('') + '</nav>';
}

function include(name) {
  return HtmlService.createHtmlOutputFromFile(name).getContent();
}

// ---------- state ----------

function loadState_() {
  var raw = PropertiesService.getScriptProperties().getProperty(STATE_KEY);
  return raw ? JSON.parse(raw) : { claims: [], seq: 0 };
}
function saveState_(s) {
  PropertiesService.getScriptProperties().setProperty(STATE_KEY, JSON.stringify(s));
}

/**
 * The 1st region to lock in a table gets the 1st spot (the 1st facilitator, or the
 * 1st pair for a pair table), the 2nd region gets the 2nd spot, and so on.
 */
function assign_(opt, seatIdx) {
  var start = 0, out = [];
  for (var g = 0; g < seatIdx; g++) start += opt.groups[g];
  for (var k = 0; k < opt.groups[seatIdx]; k++) out.push(start + k);
  return out;
}

/** Can this viewer see presenter i of option o? Only assigned facilitators are ever revealed. */
function visible_(claims, viewer, optionId, i) {
  return claims.some(function (c) {
    if (c.optionId !== optionId || c.assigned.indexOf(i) < 0) return false;
    return viewer === 'presenter' || c.regionId === viewer;
  });
}

/**
 * Snapshot for a screen. `viewer` is a region id, or 'presenter' (needs a
 * presenter/admin key). Presenter names are withheld (null) until revealed to
 * that viewer, so names can't leak into the page before a region locks in.
 */
function getState(viewer, key) {
  var s = loadState_();
  var seatsTaken = {};
  OPTIONS.forEach(function (o) { seatsTaken[o.id] = []; });
  s.claims.forEach(function (c) { seatsTaken[c.optionId].push(c.regionId); });
  return {
    regions: REGIONS,
    options: OPTIONS.map(function (o) {
      return { id: o.id, num: o.num, session: o.session, title: o.title, sub: o.sub || '',
               seats: o.seats, groups: o.groups, taken: seatsTaken[o.id],
               presenters: o.presenters.map(function (name, i) {
                 var shown = visible_(s.claims, viewer, o.id, i);
                 return { name: shown ? name : null, look: shown ? (LOOKS[name] || null) : null };
               }) };
    }),
    claims: s.claims,      // [{seq, regionId, optionId, assigned:[idx], ts}]
    serverTime: Date.now()
  };
}

/** Claim a spot. Atomic via lock so two regions can't take the last spot. */
function claimSeat(regionId, optionId) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var region = REGIONS.filter(function (r) { return r.id === regionId; })[0];
    var opt = OPTIONS.filter(function (o) { return o.id === optionId; })[0];
    if (!region) return { ok: false, error: 'Unknown team.' };
    if (!opt) return { ok: false, error: 'Unknown station.' };
    var s = loadState_();
    var mine = s.claims.filter(function (c) { return c.regionId === regionId; })[0];
    if (mine) return { ok: false, error: 'Your team already has a station.', claim: mine };
    var taken = s.claims.filter(function (c) { return c.optionId === optionId; }).length;
    if (taken >= opt.seats) {
      return { ok: false, full: true, error: 'That station just filled up. Pick another!' };
    }
    s.seq += 1;
    var claim = { seq: s.seq, regionId: regionId, optionId: optionId,
                  assigned: assign_(opt, taken), ts: Date.now() };
    s.claims.push(claim);
    saveState_(s);
    return { ok: true, claim: claim };
  } finally {
    lock.releaseLock();
  }
}

/**
 * Status board data. Anyone in the company gets counts and who went where.
 * Only admins also get the names of facilitator spots that are still open.
 */
function getStatus(key) {
  var admin = isAdmin_(key);
  var s = loadState_();
  return {
    ok: true, admin: admin, regions: REGIONS, claims: s.claims,
    options: OPTIONS.map(function (o) {
      return { id: o.id, num: o.num, session: o.session, title: o.title, sub: o.sub || '', seats: o.seats, groups: o.groups,
               presenters: o.presenters.map(function (name, i) {
                 var c = s.claims.filter(function (cl) { return cl.optionId === o.id && cl.assigned.indexOf(i) >= 0; })[0];
                 return { name: (admin || c) ? name : null, regionId: c ? c.regionId : null, ts: c ? c.ts : null };
               }) };
    })
  };
}

function resetAll(key) {
  if (!isAdmin_(key)) return { ok: false, error: 'Not authorized.' };
  saveState_({ claims: [], seq: 0 });
  return { ok: true };
}
