import _ from 'lodash';

function computeDiff(before, after) {
  if (!before || !after) return { before, after };
  const diff = {};
  const keys = new Set([...Object.keys(before), ...Object.keys(after)]);
  keys.forEach(k => {
    if (!_.isEqual(before[k], after[k])) {
      diff[k] = { before: before[k] === undefined ? null : before[k], after: after[k] === undefined ? null : after[k] };
    }
  });
  return diff;
}

function sanitizeParams(params) {
  if (!params) return null;
  const p = _.cloneDeep(params);
  if (p && p.data) {
    ['password', 'token', 'secret'].forEach(f => {
      if (p.data[f]) p.data[f] = '[REDACTED]';
    });
  }
  return { keys: Object.keys(p || {}), hasData: !!(p && p.data) };
}

export default ({ strapi }) => ({
  async createAudit({ action, model, entry, user, params, previous }) {
    const config = strapi.config.get('plugin.audit-logs') || {};
    if (!config.enabled) return;
    if (config.excludeContentTypes && config.excludeContentTypes.includes(model)) return;

    let changed;
    if (action === 'create') {
      changed = { full: entry };
    } else if (action === 'delete') {
      changed = { full: entry || params?.where || null };
    } else if (action === 'update') {
      if (previous) {
        changed = { diff: computeDiff(previous, entry) };
      } else {
        // if no previous available, compute using params.data if present
        const updatePayload = params && params.data ? params.data : null;
        if (updatePayload) changed = { diff: computeDiff(entry, updatePayload) };
        else changed = { full: entry };
      }
    }

    const data = {
      action,
      contentType: model,
      recordId: String(entry?.id ?? (params?.where?.id ?? '')),
      userId: user?.id ? String(user.id) : null,
      userDisplayName: user?.username ?? user?.email ?? null,
      timestamp: new Date(),
      changed,
      meta: sanitizeParams(params)
    };

    try {
      await strapi.db.query('plugin::audit-logs.audit-log').create({ data });
    } catch (err) {
      strapi.log.error('[audit-logs] failed to persist audit entry', err);
    }
  }
});
