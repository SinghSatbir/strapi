export default [
  {
    method: 'GET',
    path: '/audit-logs',
    handler: 'audit-logs.find',
    config: {
      auth: {
        scope: ['plugin::audit-logs.read_audit_logs']
      }
    }
  }
];
