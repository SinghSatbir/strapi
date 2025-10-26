export default {
  default: {
    enabled: true,
    excludeContentTypes: ['plugin::upload.file', 'plugin::audit-logs.audit-log'],
    fetchPreviousOnUpdate: false
  },
  validator() {}
};
