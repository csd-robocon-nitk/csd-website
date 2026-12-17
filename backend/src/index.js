'use strict';

const crypto = require('crypto');
const nodemailer = require('nodemailer');

const CONTACT_EMAIL_RECIPIENT = 'csd@nitk.edu.in';

function createTransporter() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT ? parseInt(process.env.SMTP_PORT, 10) : 587,
    secure: process.env.SMTP_SECURE === 'true',
    auth:
      process.env.SMTP_USER && process.env.SMTP_PASS
        ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
        : undefined,
  });
}

async function sendContactEmail(contact) {
  const transporter = createTransporter();
  await transporter.sendMail({
    from: process.env.SMTP_FROM || '"CSD" <no-reply@nitk.edu.in>',
    to: CONTACT_EMAIL_RECIPIENT,
    subject: `New contact message from ${contact.name}`,
    text:
      `Name: ${contact.name}\n` +
      `Email: ${contact.email}\n` +
      `Message: ${contact.message}`,
  });
}

function extractContactData(contact) {
  if (!contact) return {};
  if (contact.attributes && typeof contact.attributes === 'object') {
    return contact.attributes;
  }
  return contact;
}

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
              verificationStatus: 'active',
              verified_date: new Date().toISOString().split('T')[0],
              person: result.documentId,
            },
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

    strapi.documents.use(async (context, next) => {
      const result = await next();

      if (
        context.uid === 'api::contact.contact' &&
        context.action === 'create' &&
        result?.id
      ) {
        try {
          const data = extractContactData(result);
          const contact = {
            name: data.name ?? result?.name,
            email: data.email ?? result?.email,
            message: data.message ?? result?.message,
          };

          await sendContactEmail(contact);
          strapi.log.info(
            `[contact-email] Sent notification for contact from "${contact.name}"`
          );
        } catch (err) {
          strapi.log.error('[contact-email] Failed to send contact email:', err);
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
