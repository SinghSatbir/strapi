import bootstrap from './bootstrap';
import config from './config';
import permissions from './permissions';
import routes from './routes';
import controllers from './controllers/audit-logs';
import services from './services/builder';


export default () => ({
  bootstrap,
  config,
  permissions,
  routes,
  controllers,
  services,
});
