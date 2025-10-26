export default ({ strapi }) => ({
  async find(ctx) {
    const {
      contentType,
      userId,
      action,
      dateFrom,
      dateTo,
      page = 1,
      pageSize = 25,
      sort = 'timestamp:desc',
    } = ctx.query;

    const where: Record<string, any> = {};

    if (contentType) where.contentType = contentType;
    if (userId) where.userId = String(userId);
    if (action) where.action = action;
    if (dateFrom || dateTo) {
      where.timestamp = {};
      if (dateFrom) where.timestamp['$gte'] = new Date(dateFrom).toISOString();
      if (dateTo) where.timestamp['$lte'] = new Date(dateTo).toISOString();
    }

    const limit = Number(pageSize);
    const offset = (Number(page) - 1) * limit;

    const entries = await strapi.db.query('plugin::audit-logs.audit-log').findMany({
      where,
      limit,
      offset,
      orderBy: { timestamp: 'desc' },
    });

    const total = await strapi.db.query('plugin::audit-logs.audit-log').count({ where });

    ctx.body = {
      results: entries,
      pagination: { page: Number(page), pageSize: limit, total },
    };
  },
});
