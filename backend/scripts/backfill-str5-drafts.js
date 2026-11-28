'use strict';

/**
 * One-time backfill for Strapi 5 SQLite (.tmp/data.db) after importing a Strapi 4 export.
 *
 * In Strapi 5, Content Manager lists draft rows (published_at IS NULL) while the public
 * REST API serves published rows (published_at IS NOT NULL). A v4 import only creates
 * one row per entry, leaving published entries invisible in Content Manager.
 *
 * Usage (with Strapi stopped):
 *   node backend/scripts/backfill-str5-drafts.js
 */

const path = require('path');
const Database = require(path.join(
  __dirname,
  '..',
  'node_modules',
  'better-sqlite3'
));

const DB_PATH = path.join(__dirname, '..', '.tmp', 'data.db');
const db = new Database(DB_PATH);

const CONTENT_TABLES = [
  'articles',
  'blogs',
  'contacts',
  'events',
  'facilities',
  'home_page_about_uses',
  'home_page_announcements',
  'images',
  'milestones',
  'peoples',
  'projects',
  'research_publications',
  'sponsors',
  'testimonials',
  'updates',
  'visits',
  'vlabs_contributions',
  'vlabs_labs_developed',
  'vlabs_outreaches',
  'vlabs_teams',
  'verified_staffs',
];

// Map Strapi UID (used in files_related_mph.related_type) -> SQLite table name
const UID_TO_TABLE = {
  'api::article.article': 'articles',
  'api::blog.blog': 'blogs',
  'api::contact.contact': 'contacts',
  'api::event.event': 'events',
  'api::facility.facility': 'facilities',
  'api::home-page-about-us.home-page-about-us': 'home_page_about_uses',
  'api::home-page-announcement.home-page-announcement': 'home_page_announcements',
  'api::image.image': 'images',
  'api::milestone.milestone': 'milestones',
  'api::people.people': 'peoples',
  'api::project.project': 'projects',
  'api::research-publication.research-publication': 'research_publications',
  'api::sponsor.sponsor': 'sponsors',
  'api::testimonial.testimonial': 'testimonials',
  'api::update.update': 'updates',
  'api::visit.visit': 'visits',
  'api::vlabs-contribution.vlabs-contribution': 'vlabs_contributions',
  'api::vlabs-lab-developed.vlabs-lab-developed': 'vlabs_labs_developed',
  'api::vlabs-outreach.vlabs-outreach': 'vlabs_outreaches',
  'api::vlabs-team.vlabs-team': 'vlabs_teams',
  'api::verified-staff.verified-staff': 'verified_staffs',
};

const run = db.transaction(() => {
  /** @type {Record<string, Map<number, number>>} */
  const idMaps = {};

  for (const table of CONTENT_TABLES) {
    const cols = db
      .prepare(`PRAGMA table_info("${table}")`)
      .all()
      .map((c) => c.name)
      .filter((c) => c !== 'id');

    const missing = db
      .prepare(
        `SELECT * FROM "${table}" p
         WHERE p.published_at IS NOT NULL
           AND NOT EXISTS (
             SELECT 1 FROM "${table}" d
             WHERE d.document_id = p.document_id
               AND d.published_at IS NULL
           )`
      )
      .all();

    const map = new Map();
    idMaps[table] = map;

    if (missing.length === 0) continue;

    const colList = cols.map((c) => `"${c}"`).join(', ');
    const placeholders = cols.map(() => '?').join(', ');
    const insertStmt = db.prepare(
      `INSERT INTO "${table}" (${colList}) VALUES (${placeholders})`
    );

    for (const row of missing) {
      const values = cols.map((c) => (c === 'published_at' ? null : row[c]));
      const info = insertStmt.run(...values);
      map.set(row.id, Number(info.lastInsertRowid));
    }

    console.log(`${table}: created ${missing.length} draft row(s)`);
  }

  // Duplicate media links (files_related_mph) for newly created draft rows
  const mediaRows = db.prepare('SELECT * FROM files_related_mph').all();
  const insertMedia = db.prepare(
    'INSERT INTO files_related_mph (file_id, related_id, related_type, field, "order") VALUES (?, ?, ?, ?, ?)'
  );
  let mediaCount = 0;
  for (const r of mediaRows) {
    const table = UID_TO_TABLE[r.related_type];
    const draftId = table ? idMaps[table]?.get(r.related_id) : undefined;
    if (draftId) {
      insertMedia.run(r.file_id, draftId, r.related_type, r.field, r.order);
      mediaCount++;
    }
  }
  console.log(`files_related_mph: created ${mediaCount} draft media link(s)`);

  // Duplicate project component links (projects_cmps)
  const projMap = idMaps.projects;
  if (projMap.size > 0) {
    const cmpRows = db.prepare('SELECT * FROM projects_cmps').all();
    const insertCmp = db.prepare(
      'INSERT INTO projects_cmps (entity_id, cmp_id, component_type, field, "order") VALUES (?, ?, ?, ?, ?)'
    );
    let cmpCount = 0;
    for (const r of cmpRows) {
      const draftId = projMap.get(r.entity_id);
      if (draftId) {
        insertCmp.run(draftId, r.cmp_id, r.component_type, r.field, r.order);
        cmpCount++;
      }
    }
    console.log(`projects_cmps: created ${cmpCount} draft component link(s)`);
  }

  // Duplicate relation links (*_lnk)
  const peopleMap = idMaps.peoples;
  const vsMap = idMaps.verified_staffs;
  const vtMap = idMaps.vlabs_teams;

  const ptRows = db.prepare('SELECT * FROM projects_team_lnk').all();
  const insertPt = db.prepare(
    'INSERT INTO projects_team_lnk (project_id, people_id, people_ord, project_ord) VALUES (?, ?, ?, ?)'
  );
  for (const r of ptRows) {
    const pDraft = projMap.get(r.project_id);
    const mDraft = peopleMap.get(r.people_id);
    if (pDraft || mDraft) {
      insertPt.run(pDraft ?? r.project_id, mDraft ?? r.people_id, r.people_ord, r.project_ord);
    }
  }

  const vsRows = db.prepare('SELECT * FROM verified_staffs_person_lnk').all();
  const insertVs = db.prepare(
    'INSERT INTO verified_staffs_person_lnk (verified_staff_id, people_id) VALUES (?, ?)'
  );
  for (const r of vsRows) {
    const vDraft = vsMap.get(r.verified_staff_id);
    const pDraft = peopleMap.get(r.people_id);
    if (vDraft || pDraft) {
      insertVs.run(vDraft ?? r.verified_staff_id, pDraft ?? r.people_id);
    }
  }

  const vtRows = db.prepare('SELECT * FROM vlabs_teams_person_lnk').all();
  const insertVt = db.prepare(
    'INSERT INTO vlabs_teams_person_lnk (vlabs_team_id, people_id) VALUES (?, ?)'
  );
  for (const r of vtRows) {
    const tDraft = vtMap.get(r.vlabs_team_id);
    const pDraft = peopleMap.get(r.people_id);
    if (tDraft || pDraft) {
      insertVt.run(tDraft ?? r.vlabs_team_id, pDraft ?? r.people_id);
    }
  }
});

run();
console.log('Done backfilling Strapi 5 draft rows.');
