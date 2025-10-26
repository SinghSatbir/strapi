# Audit Logs plugin

See DESIGN_NOTE.md at repo root for architecture details.

Provides:
- Automatic logging of entry create/update/delete
- Endpoint: GET /audit-logs
- RBAC: plugin::audit-logs.read_audit_logs
- Config: plugin.auditLogs.enabled, plugin.auditLogs.excludeContentTypes
