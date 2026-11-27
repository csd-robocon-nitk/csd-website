'use strict';

const crypto = require('crypto');

module.exports = {
  /**
   * An asynchronous register function that runs before
   * your application is initialized.
   *
   * This gives you an opportunity to extend code.
   */
  register({ strapi }) {
    strapi.documents.use(async (context, next) => {
      const result = await next();

      if (
        context.uid === 'api::people.people' &&
        context.action === 'create' &&
        result?.id
      ) {
        try {
          const employeeId = `CSD-${String(result.id).padStart(3, '0')}`;

          await strapi.documents('api::verified-staff.verified-staff').create({
            data: {
              uid: crypto.randomUUID(),
              employeeId,
              status: 'active',
              verified_date: new Date().toISOString().split('T')[0],
              person: result.documentId,
            },
            status: 'published',
          });

          strapi.log.info(
            `[verified-staff] Created record for "${result.name}" (${employeeId})`
          );
        } catch (err) {
          strapi.log.error('[verified-staff] Document service create error:', err);
        }
      }

      return result;
    });
  },

  /**
   * An asynchronous bootstrap function that runs before
   * your application gets started.
   *
   * This gives you an opportunity to set up your data model,
   * run jobs, or perform some special logic.
   */
  bootstrap(/*{ strapi }*/) {},
};
