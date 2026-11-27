
/*
 *
 * ============================================================
 * WARNING: THIS FILE HAS BEEN COMMENTED OUT
 * ============================================================
 *
 * CONTEXT:
 *
 * The lifecycles.js file has been commented out to prevent unintended side effects when starting Strapi 5 for the first time after migrating to the document service.
 *
 * STRAPI 5 introduces a new document service that handles lifecycles differently compared to previous versions. Without migrating your lifecycles to document service middlewares, you may experience issues such as:
 *
 * - `unpublish` actions triggering `delete` lifecycles for every locale with a published entity, which differs from the expected behavior in v4.
 * - `discardDraft` actions triggering both `create` and `delete` lifecycles, leading to potential confusion.
 *
 * MIGRATION GUIDE:
 *
 * For a thorough guide on migrating your lifecycles to document service middlewares, please refer to the following link:
 * [Document Services Middlewares Migration Guide](https://docs.strapi.io/dev-docs/migration/v4-to-v5/breaking-changes/lifecycle-hooks-document-service)
 *
 * IMPORTANT:
 *
 * Simply uncommenting this file without following the migration guide may result in unexpected behavior and inconsistencies. Ensure that you have completed the migration process before re-enabling this file.
 *
 * ============================================================
 */

// 
// /*
//  *
//  * ============================================================
//  * WARNING: THIS FILE HAS BEEN COMMENTED OUT
//  * ============================================================
//  *
//  * CONTEXT:
//  *
//  * The lifecycles.js file has been commented out to prevent unintended side effects when starting Strapi 5 for the first time after migrating to the document service.
//  *
//  * STRAPI 5 introduces a new document service that handles lifecycles differently compared to previous versions. Without migrating your lifecycles to document service middlewares, you may experience issues such as:
//  *
//  * - `unpublish` actions triggering `delete` lifecycles for every locale with a published entity, which differs from the expected behavior in v4.
//  * - `discardDraft` actions triggering both `create` and `delete` lifecycles, leading to potential confusion.
//  *
//  * MIGRATION GUIDE:
//  *
//  * For a thorough guide on migrating your lifecycles to document service middlewares, please refer to the following link:
//  * [Document Services Middlewares Migration Guide](https://docs.strapi.io/dev-docs/migration/v4-to-v5/breaking-changes/lifecycle-hooks-document-service)
//  *
//  * IMPORTANT:
//  *
//  * Simply uncommenting this file without following the migration guide may result in unexpected behavior and inconsistencies. Ensure that you have completed the migration process before re-enabling this file.
//  *
//  * ============================================================
//  */
// 
// // 'use strict';
// // 
// // module.exports = {
// //   async afterCreate(event) {
// //     const { result } = event;
// // 
// //     try {
// //       const employeeId = `CSD-${String(result.id).padStart(3, '0')}`;
// // 
// //       await strapi.entityService.create('api::verified-staff.verified-staff', {
// //         data: {
// //           employeeId,
// //           status: 'active',
// //           verified_date: new Date().toISOString().split('T')[0],
// //           person: result.id,
// //           publishedAt: new Date().toISOString()
// //         }
// //       });
// //       console.log(`[verified-staff] Created record for "${result.name}" (${employeeId})`);
// //     } catch (err) {
// //       console.error('[verified-staff] afterCreate error:', err);
// //     }
// //   }
// // };
// // 