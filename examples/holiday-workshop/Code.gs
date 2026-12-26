/**
 * Themed seat-claiming game: data and rules.
 * Copyright (c) 2026 Phoenix Harvey
 * SPDX-License-Identifier: MIT
 *
 * Every team, facilitator and email below is fictional.
 *
 * In Apps Script, any function WITHOUT a trailing underscore can be called from
 * the browser by anyone who can open the app. Only getState, claimSeat and
 * resetGame are meant to be. Keep the underscore on every helper.
 */

/* ---------- 1. Edit these for each game ---------- */

var GAME_TITLE = 'The Holiday Workshop';
var ADMIN_EMAILS = ['admin1@example.com', 'admin2@example.com'];
var DEFAULT_KEY = 'REPLACE-WITH-YOUR-OWN-RANDOM-STRING';   // leave this line alone
var ADMIN_KEY = 'REPLACE-WITH-YOUR-OWN-RANDOM-STRING';     // change this one; ignored until you do
var STATE_KEY = 'GAME_STATE_WORKSHOP_V1';                  // change per game so states never collide

var REGIONS = [
  { id: 'team-a', name: 'Team Aspen' },
  { id: 'team-b', name: 'Team Birch' },
  { id: 'team-c', name: 'Team Cedar' },
  { id: 'team-d', name: 'Team Dogwood' },
  { id: 'team-e', name: 'Team Elm' },
  { id: 'team-f', name: 'Team Fir' },
  { id: 'team-g', name: 'Team Ginkgo' },
  { id: 'team-h', name: 'Team Holly' }
];

// presenters: one person per spot.  spots: one inner list per spot (pairs or groups).
// Put the widest station last so it can fill the row.
var OPTIONS = [
  { id: 'o1', num: 1,
    session: 'Sharpen your core message',
    title: 'The Whittling Bench',
    sub: 'Cut one message down to the words that matter.',
    presenters: ['Pip Thistledown', 'Marlo Fennimore'] },
  { id: 'o2', num: 2,
    session: 'Read the campaign data',
    title: 'The Tinker Table',
    sub: 'Take a campaign report apart and see what worked.',
    presenters: ['Odette Bramblewick', 'Jasper Quillfeather', 'Wren Applegarth'] },
  { id: 'o3', num: 3,
    session: 'Map the customer journey',
    title: 'The Toy Train Yard',
    sub: 'Lay the track from first touch to renewal.',
    spots: [['Tobin Larkspur', 'Isla Merriweather'], ['Cato Winterbourne', 'Posy Hollowell']] },
  { id: 'o4', num: 4,
    session: 'Plan the next launch',
    title: 'The Wrapping Station',
    sub: 'Leave with a launch plan, an owner for each step and a date.',
    spots: [['Rufus Candlewick', 'Nell Starling'], ['Ambrose Pennyfeather', 'Dahlia Frost'], ['Fitz Copperpot', 'Juno Evergreen']] }
];

// Optional appearance profiles. See RETHEME-GUIDE.md section 10.
var LOOKS = {
  'Pip Thistledown':      { c: 0, skin: '#c48a63', hair: '#1f1a1a', style: 'short', glasses: { t: 'round', c: '#d9b25f', w: 1.4 } },
  'Marlo Fennimore':      { c: 1, skin: '#f0c9a8', hair: '#a5532a', style: 'short', beard: '#a5532a' },
  'Odette Bramblewick':   { c: 2, skin: '#7a4a2f', hair: '#1c1413', style: 'braids', ear: 'hoop' },
  'Jasper Quillfeather':  { c: 3, skin: '#e3b08a', hair: '#5a3a24', style: 'short', glasses: { t: 'square', c: '#22242c', w: 2.8 } },
  'Wren Applegarth':      { c: 4, skin: '#f3d2b8', hair: '#d9b36a', style: 'long', len: 'bob', bangs: true },
  'Tobin Larkspur':       { c: 1, skin: '#5d3826', hair: '#17110f', style: 'short', beard: '#17110f' },
  'Isla Merriweather':    { c: 0, skin: '#e9bd98', hair: '#7b3f22', style: 'wavy', ear: 'drop', earc: '#ffffff' },
  'Cato Winterbourne':    { c: 3, skin: '#f0cdb0', hair: '#c9ccd2', style: 'short', beard: '#c9ccd2' },
  'Posy Hollowell':       { c: 2, skin: '#a86f49', hair: '#2a1a14', style: 'pulled', lip: '#a8323e', ear: 'statement' },
  'Rufus Candlewick':     { c: 4, skin: '#efc3a0', hair: '#8c4a25', style: 'mid' },
  'Nell Starling':        { c: 0, skin: '#8a563a', hair: '#201615', style: 'long', len: 'mid', glasses: { t: 'round', c: '#8f2f3a', w: 2.2 } },
  'Ambrose Pennyfeather': { c: 2, skin: '#d9a47c', hair: '#33241d', style: 'short', beard: '#4a352a' },
  'Dahlia Frost':         { c: 1, skin: '#f5d8c4', hair: '#dfe1e6', style: 'long', ear: 'stud', lip: '#b34752' },
  'Fitz Copperpot':       { c: 3, skin: '#b97c55', hair: '#2b1b14', style: 'short' },
  'Juno Evergreen':       { c: 4, skin: '#6b4029', hair: '#19110f', style: 'wavy', len: 'mid', ear: 'hoop' }
};

/* ---------- 2. Pages ---------- */

function doGet(e) {
  var p = (e && e.parameter) || {};
  var admin = isAdmin_(p.k);
  var pages = ['vote', 'presenter', 'regions', 'status', 'admin'];
  var page = pages.indexOf(p.page) >= 0 ? p.page : (p.r ? 'vote' : (admin ? 'admin' : 'regions'));
  if (page === 'admin' && !admin) page = 'regions';

  var team = regionById_(p.r);
  var t = HtmlService.createTemplateFromFile(page);
  t.boot = safeJson_({
    page: page,
    title: GAME_TITLE,
    url: ScriptApp.getService().getUrl(),
    team: team ? { id: team.id, name: team.name } : null,
    admin: admin && page !== 'vote',
    k: admin && p.k ? String(p.k) : ''
  });
  return t.evaluate()
    .setTitle({ vote: team ? team.name : 'Team', presenter: 'Presenter', regions: 'Teams', status: 'Status', admin: 'Admin' }[page] + ' | ' + GAME_TITLE)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function include_(name) {
  return HtmlService.createHtmlOutputFromFile(name).getContent();
}

// JSON that is safe to print inside a <script> tag.
function safeJson_(obj) {
  return JSON.stringify(obj).replace(/</g, '\\u003c');
}

/* ---------- 3. Called from the browser ---------- */

/**
 * req: { view, r, k }
 * A facilitator's name and look are null unless this viewer may see them:
 *   vote       the team that claimed the spot
 *   presenter  every claimed spot (this is the host screen)
 *   status     every claimed spot, plus open spots for admins
 *   admin      everything, admins only
 *   regions    nothing
 */
function getState(req) {
  return buildState_(req || {}, load_());
}

function claimSeat(req) {
  req = req || {};
  var region = regionById_(req.r);
  var option = optionById_(req.optionId);
  if (!region || !option) return { ok: false, reason: 'unknown' };

  var view = { view: 'vote', r: region.id };
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) return { ok: false, reason: 'busy' };
  try {
    var state = load_();                       // read inside the lock, never before it
    if (claimFor_(state, region.id)) {
      return { ok: false, reason: 'already', state: buildState_(view, state) };
    }
    var spot = assign_(state, option);
    if (spot < 0) return { ok: false, reason: 'full', state: buildState_(view, state) };

    state.seq += 1;
    state.claims.push({
      seq: state.seq, regionId: region.id, optionId: option.id,
      assigned: [spot], ts: Date.now()
    });
    save_(state);
    return { ok: true, state: buildState_(view, state) };
  } finally {
    lock.releaseLock();
  }
}

function resetGame(req) {
  req = req || {};
  if (!isAdmin_(req.k)) return { ok: false, reason: 'denied' };
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) return { ok: false, reason: 'busy' };
  try {
    save_({ claims: [], seq: 0 });
    return { ok: true, state: buildState_({ view: 'admin', k: req.k }, load_()) };
  } finally {
    lock.releaseLock();
  }
}

/* ---------- 4. Rules ---------- */

// Spots go out in list order: the first team to claim gets spot 1, and so on.
function assign_(state, option) {
  var taken = {};
  state.claims.forEach(function (c) {
    if (c.optionId === option.id) c.assigned.forEach(function (i) { taken[i] = true; });
  });
  var spots = spotsOf_(option);
  for (var i = 0; i < spots.length; i++) if (!taken[i]) return i;
  return -1;
}

function buildState_(req, state) {
  var admin = isAdmin_(req.k);
  var view = req.view;
  var team = regionById_(req.r);
  if (view === 'admin' && !admin) view = 'regions';

  var bySpot = {};
  state.claims.forEach(function (c) {
    c.assigned.forEach(function (i) { bySpot[c.optionId + ':' + i] = c; });
  });

  function maySee(claim) {
    if (view === 'admin') return true;
    if (view === 'status') return !!claim || admin;
    if (view === 'presenter') return !!claim;
    if (view === 'vote') return !!claim && !!team && claim.regionId === team.id;
    return false;
  }

  return {
    seq: state.seq,
    teams: REGIONS.map(function (r) {
      return { id: r.id, name: r.name, done: !!claimFor_(state, r.id) };
    }),
    options: OPTIONS.map(function (o) {
      return {
        id: o.id, num: o.num, session: o.session, title: o.title, sub: o.sub,
        spots: spotsOf_(o).map(function (people, i) {
          var claim = bySpot[o.id + ':' + i] || null;
          var show = maySee(claim);
          return {
            team: claim ? regionById_(claim.regionId) : null,
            seq: claim ? claim.seq : 0,
            ts: claim ? claim.ts : 0,
            people: people.map(function (name) {
              return { name: show ? name : null, look: show ? (LOOKS[name] || null) : null };
            })
          };
        })
      };
    })
  };
}

function spotsOf_(o) {
  return o.spots || (o.presenters || []).map(function (name) { return [name]; });
}

function find_(list, id) {
  for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
  return null;
}
function regionById_(id) { return find_(REGIONS, id); }
function optionById_(id) { return find_(OPTIONS, id); }

function claimFor_(state, regionId) {
  for (var i = 0; i < state.claims.length; i++) {
    if (state.claims[i].regionId === regionId) return state.claims[i];
  }
  return null;
}

/* ---------- 5. Access and storage ---------- */

function isAdmin_(key) {
  if (key && ADMIN_KEY !== DEFAULT_KEY && String(key) === ADMIN_KEY) return true;
  var email = String(Session.getActiveUser().getEmail() || '').toLowerCase();
  return !!email && ADMIN_EMAILS.some(function (a) { return a.toLowerCase() === email; });
}

function load_() {
  var raw = PropertiesService.getScriptProperties().getProperty(STATE_KEY);
  return raw ? JSON.parse(raw) : { claims: [], seq: 0 };
}

function save_(state) {
  PropertiesService.getScriptProperties().setProperty(STATE_KEY, JSON.stringify(state));
}
