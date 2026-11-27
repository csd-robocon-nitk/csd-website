'use strict';

/**
 * Strapi 5 middleware that preserves Strapi v4 REST API compatibility
 * (v4 response format and numeric ID lookups on single-entry GET routes)
 * so the existing Next.js frontend can run without immediate rewrites.
 */
module.exports = (config, { strapi }) => {
  return async (ctx, next) => {
    if (ctx.path.startsWith('/api/')) {
      ctx.request.headers['strapi-response-format'] = 'v4';

      const match =
        ctx.method === 'GET' && ctx.path.match(/^\/api\/([a-z0-9-]+)\/(\d+)$/);

      if (match) {
        const [, pluralName, numericId] = match;
        const contentType = Object.values(strapi.contentTypes).find(
          (ct) => ct.info?.pluralName === pluralName
        );

        if (contentType) {
          const entry = await strapi.db.query(contentType.uid).findOne({
            where: { id: Number(numericId) },
            select: ['documentId'],
          });

          if (entry?.documentId) {
            ctx.path = `/api/${pluralName}/${entry.documentId}`;
          }
        }
      }
    }

    await next();
  };
};
