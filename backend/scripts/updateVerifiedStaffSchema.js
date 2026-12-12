// updateVerifiedStaffSchema.js  (run with: node updateVerifiedStaffSchema.js)
const { Client } = require('pg');
(async () => {
  const c = new Client({ connectionString: process.env.DATABASE_URL });
  await c.connect();
  const r = await c.query("SELECT value FROM strapi_core_store_settings WHERE key='strapi_content_types_schema'");
  const d = JSON.parse(r.rows[0].value);
  d['api::verified-staff.verified-staff'].options.draftAndPublish = false;
  await c.query("UPDATE strapi_core_store_settings SET value=$1 WHERE key='strapi_content_types_schema'", [JSON.stringify(d)]);
  await c.end();
})();
