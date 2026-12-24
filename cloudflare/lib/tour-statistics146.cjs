'use strict';

// A visit can have one initial mode, one photo flag, and one hit per selected
// building or reached facility. No input text, photo, location or extra user ID.
const directory = require('./campus-catalog146.cjs');
const allowed = {
  m: new Set(['tour','free','fresh']), p: new Set(['save']),
  b: new Set(Object.keys(directory.building)), f: new Set(Object.keys(directory.facility))
};
function installCampus146(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS campus_hits146(
      visit INTEGER NOT NULL REFERENCES visits(id) ON DELETE CASCADE,
      kind TEXT NOT NULL, item TEXT NOT NULL, PRIMARY KEY (visit,kind,item)
    ) WITHOUT ROWID;
    CREATE UNIQUE INDEX IF NOT EXISTS campus_first146 ON campus_hits146(visit) WHERE kind='m';
    CREATE TABLE IF NOT EXISTS campus_daily146(
      day INTEGER NOT NULL, environment TEXT NOT NULL, kind TEXT NOT NULL, item TEXT NOT NULL,
      hits INTEGER NOT NULL, PRIMARY KEY(day,environment,kind,item),
      FOREIGN KEY(day,environment) REFERENCES analytics_daily112(day,environment) ON DELETE CASCADE
    ) WITHOUT ROWID;`);
  const record=db.prepare('INSERT OR IGNORE INTO campus_hits146(visit,kind,item) VALUES(?,?,?)');
  return (visit, metrics) => {
    if (!Array.isArray(metrics) || metrics.length>24) return;
    for (const code of metrics) {
      if (typeof code!=='string' || code.length>40 || code[1]!==':') continue;
      const kind=code[0], item=code.slice(2);
      if (allowed[kind]?.has(item)) record.run(visit,kind,item);
    }
  };
}
const rawCampus = `SELECT h.kind,h.item,count(*) hits FROM visits v JOIN campus_hits146 h ON h.visit=v.id
  WHERE v.environment=? AND v.excluded=0 AND v.start>=? AND v.start<? GROUP BY h.kind,h.item`;
function campusStatistics146(db,environment,fromDate,now) {
  const args=period146(environment,fromDate,now);
  const result={modes:{tour:0,free:0,fresh:0},photos:0,buildings:[],facilities:[]};
  const items=db.prepare(`SELECT kind,item,sum(hits) hits FROM (
      ${rawCampus} UNION ALL SELECT kind,item,hits FROM campus_daily146 WHERE environment=? AND day>=? AND day<?
    ) GROUP BY kind,item ORDER BY hits DESC,item`).all(...args,...args);
  for(const {kind,item,hits} of items) {
    if(kind==='m' && allowed.m.has(item)) result.modes[item]=hits;
    if(kind==='p') result.photos=hits;
    if(kind==='b'||kind==='f'){
      const key=kind==='b'?'building':'facility', list=kind==='b'?result.buildings:result.facilities;
      if(list.length<5 && allowed[kind].has(item)) list.push({label:directory[key][item],hits});
    }
  }
  return result;
}
// The admin API returns totals only. Old visits have no row and remain unclassified.
const sources = new Set(['tour-reel', 'tour-quiz', 'snu-bear', 'instagram', 'youtube']);
const DAY = 86400000, KST = 32400000;
function installTour146(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS tour_visits146(
      visit INTEGER PRIMARY KEY REFERENCES visits(id) ON DELETE CASCADE,
      source TEXT NOT NULL, started INTEGER NOT NULL DEFAULT 0 CHECK(started IN (0,1)),
      completed INTEGER NOT NULL DEFAULT 0 CHECK(completed IN (0,1) AND completed<=started)
    );
    CREATE TABLE IF NOT EXISTS tour_daily146(
      day INTEGER NOT NULL, environment TEXT NOT NULL, source TEXT NOT NULL,
      visits INTEGER NOT NULL, explorations INTEGER NOT NULL, starts INTEGER NOT NULL, completions INTEGER NOT NULL,
      PRIMARY KEY(day,environment,source),
      FOREIGN KEY(day,environment) REFERENCES analytics_daily112(day,environment) ON DELETE CASCADE
    )`);
  const insert = db.prepare('INSERT OR IGNORE INTO tour_visits146(visit,source) VALUES(?,?)');
  const start = db.prepare('UPDATE tour_visits146 SET started=1 WHERE visit=? AND started=0');
  const finish = db.prepare('UPDATE tour_visits146 SET completed=1 WHERE visit=? AND started=1 AND completed=0');
  return (visit, fresh, source, tour) => {
    if (fresh && source !== undefined) insert.run(visit, sources.has(source) ? source : 'untagged');
    if (tour === 'start') {
      if (!fresh || source === undefined) insert.run(visit, 'untagged');
      start.run(visit);
    } else if (tour === 'complete') finish.run(visit);
  };
}

const raw = `SELECT t.source, count(*) visits, sum(v.explored) explorations,
  sum(t.started) starts, sum(t.completed) completions
  FROM visits v JOIN tour_visits146 t ON t.visit=v.id
  WHERE v.environment=? AND v.excluded=0 AND v.start>=? AND v.start<? GROUP BY t.source`;

function archiveTour146(db, day, environment) {
  if (db.prepare("SELECT 1 FROM sqlite_schema WHERE type='table' AND name='campus_hits146'").get())
    db.prepare(`INSERT INTO campus_daily146 SELECT ?, ?, r.* FROM (${rawCampus}) r`)
      .run(day, environment, environment, day, day + DAY);
  // The standalone retention CLI may still be pointed at a pre-146 database.
  if (!db.prepare("SELECT 1 FROM sqlite_schema WHERE type='table' AND name='tour_visits146'").get()) return;
  db.prepare(`INSERT INTO tour_daily146 SELECT ?, ?, r.* FROM (${raw}) r`)
    .run(day, environment, environment, day, day + DAY);
}

function period146(environment, fromDate, now) {
  const from = fromDate ? Date.parse(fromDate + 'T00:00:00+09:00') : 0;
  const end = (Math.floor((now + KST) / DAY) + 1) * DAY - KST;
  return [environment, from, end];
}
function tourStatistics146(db, environment, fromDate, now) {
  const args = period146(environment,fromDate,now);
  const campaigns = db.prepare(`SELECT source, sum(visits) visits, sum(explorations) explorations,
    sum(starts) starts, sum(completions) completions FROM (
      ${raw} UNION ALL SELECT source, visits, explorations, starts, completions FROM tour_daily146
      WHERE environment=? AND day>=? AND day<?
    ) GROUP BY source ORDER BY visits DESC, source`).all(...args, ...args);
  const sum = key => campaigns.reduce((n, row) => n + row[key], 0);
  return { visits: sum('visits'), starts: sum('starts'), completions: sum('completions'), campaigns };
}
// Collection starts on a listening server. A backup, migration, stats read or
// retention dry run must never become the start date. For older installations
// the earliest retained visit day is evidence only, not a guessed release date.
function installCoverage146(db,environment) {
  db.exec(`CREATE TABLE IF NOT EXISTS analytics_coverage146(
    environment TEXT NOT NULL, feature TEXT NOT NULL,
    since_ms INTEGER NOT NULL, basis TEXT NOT NULL,
    PRIMARY KEY(environment,feature)
  ) WITHOUT ROWID`);
  const lookup=db.prepare('SELECT since_ms,basis FROM analytics_coverage146 WHERE environment=? AND feature=?');
  const save=db.prepare('INSERT OR IGNORE INTO analytics_coverage146(environment,feature,since_ms,basis) VALUES(?,?,?,?)');
  const features={
    tour:['tour_visits146','tour_daily146','visits'],
    campus:['campus_hits146','campus_daily146','hits']
  };
  function begin(now) {
    for(const [feature,[table,daily,column]] of Object.entries(features)){
      if(lookup.get(environment,feature))continue;
      const first=db.prepare(`SELECT min(t) t FROM (
        SELECT min(v.start) t FROM visits v JOIN ${table} h ON h.visit=v.id
          WHERE v.environment=? AND v.excluded=0 AND v.start<=?
        UNION ALL SELECT min(day) t FROM ${daily} WHERE environment=? AND ${column}>0 AND day<=?
      )`).get(environment,now,environment,now).t;
      save.run(environment,feature,first??now,first==null?'listening':'first-record');
    }
  }
  function read() {
    const result={};
    for(const feature of Object.keys(features)){
      const row=lookup.get(environment,feature);
      if(!row){result[feature]=null;continue}
      const local=new Date(row.since_ms+KST).toISOString();
      result[feature]={date:local.slice(0,10),time:row.basis==='listening'?local.slice(11,16):null,basis:row.basis};
    }
    return result;
  }
  return {begin,read};
}
module.exports = { installCoverage146, installTour146, archiveTour146, tourStatistics146, installCampus146, campusStatistics146 };
