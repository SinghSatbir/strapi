export default async ({ strapi }) => {
  console.log('✅ [audit-logs] bootstrap starting...');
  const config = strapi.config.get('plugin.audit-logs', {});
  if (!config.enabled) {
    strapi.log.info('[audit-logs] disabled by config');
    return;
  }

  const builder = strapi.plugin('audit-logs').service('builder');

  async function handleEntryEvent(action, event) {
    // event shape in Strapi v5: { model, entry, user, params }
    const model = event.model;
    const entry = event.entry;
    const user = event.user; // typically provided by Strapi when a user triggers an action
    const params = event.params;
    // Optionally fetch previous for updates if configured
    let previous = null;
    if (action === 'update' && config.fetchPreviousOnUpdate) {
      try {
        const id = entry.id;
        previous = await strapi.db.query(model).findOne({ where: { id } });
      } catch (e) {
        strapi.log.warn('[audit-logs] could not fetch previous', e);
      }
    }
    await builder.createAudit({ action, model, entry, user, params, previous });
  }

  strapi.eventHub.on('entry.create', (e) => handleEntryEvent('create', e));
  strapi.eventHub.on('entry.update', (e) => handleEntryEvent('update', e));
  strapi.eventHub.on('entry.delete', (e) => handleEntryEvent('delete', e));

  strapi.log.info('[audit-logs] subscribed to entry.* events');
};
