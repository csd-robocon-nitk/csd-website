const { Client } = require('pg');
(async () => {
  const c = new Client({ connectionString: 'postgresql://postgres:i19qm8z2@localhost:5432/csd' });
  await c.connect();

  // 1) rename column
  await c.query('ALTER TABLE verified_staffs RENAME COLUMN status TO verificationStatus');

  // 2) strapi_content_types_schema: draftAndPublish=false + rename status attr
  let r = await c.query("SELECT value FROM strapi_core_store_settings WHERE key='strapi_content_types_schema'");
  let d = JSON.parse(r.rows[0].value);
  let ct = d['api::verified-staff.verified-staff'];
  ct.options.draftAndPublish = false;
  ct.attributes.verificationStatus = ct.attributes.status; delete ct.attributes.status;
  await c.query("UPDATE strapi_core_store_settings SET value=$1 WHERE key='strapi_content_types_schema'", [JSON.stringify(d)]);

  // 3) content-manager config row: rename metadatas/layout field
  r = await c.query("SELECT value FROM strapi_core_store_settings WHERE key='plugin_content_manager_configuration_content_types::api::verified-staff.verified-staff'");
  let d2 = JSON.parse(r.rows[0].value);
  d2.metadatas.verificationStatus = d2.metadatas.status; delete d2.metadatas.status;
  const fix = (o) => { if (Array.isArray(o)) o.forEach(fix); else if (o && typeof o === 'object') { if (o.name === 'status') o.name = 'verificationStatus'; Object.values(o).forEach(fix); } };
  fix(d2.layouts);
  await c.query("UPDATE strapi_core_store_settings SET value=$1 WHERE key='plugin_content_manager_configuration_content_types::api::verified-staff.verified-staff'", [JSON.stringify(d2)]);

  // 4) delete draft rows
  await c.query('DELETE FROM verified_staffs WHERE published_at IS NULL');
  await c.query('DELETE FROM verified_staffs_person_lnk WHERE verified_staff_id NOT IN (SELECT id FROM verified_staffs)');

  await c.end();
})();
