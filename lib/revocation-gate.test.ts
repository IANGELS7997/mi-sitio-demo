import assert from 'node:assert/strict';
import { revocationDecision } from './revocation-gate';

const kitchen = 'cocina.minegocio.ejemplo';

assert.equal(
  revocationDecision({
    host: 'minegocio.ejemplo',
    pathname: '/',
    kitchenHost: kitchen,
    local: false,
  }),
  'blank-page'
);

assert.equal(
  revocationDecision({
    host: 'www.minegocio.ejemplo',
    pathname: '/menu',
    kitchenHost: kitchen,
    local: false,
  }),
  'blank-page'
);

assert.equal(
  revocationDecision({
    host: 'minegocio.ejemplo',
    pathname: '/checkout',
    kitchenHost: kitchen,
    local: false,
  }),
  'blank-page'
);

assert.equal(
  revocationDecision({
    host: 'minegocio.ejemplo',
    pathname: '/api/checkout',
    kitchenHost: kitchen,
    local: false,
  }),
  'blank-api'
);

assert.equal(
  revocationDecision({
    host: 'minegocio.ejemplo',
    pathname: '/api/iangel/queue',
    kitchenHost: kitchen,
    local: false,
  }),
  'keep'
);

assert.equal(
  revocationDecision({
    host: 'minegocio.ejemplo',
    pathname: '/api/ops/health',
    kitchenHost: kitchen,
    local: false,
  }),
  'keep'
);

assert.equal(
  revocationDecision({
    host: 'minegocio.ejemplo',
    pathname: '/api/store-status',
    kitchenHost: kitchen,
    local: false,
  }),
  'keep'
);

assert.equal(
  revocationDecision({
    host: 'minegocio.ejemplo',
    pathname: '/api/cron/experience-email',
    kitchenHost: kitchen,
    local: false,
  }),
  'keep'
);

assert.equal(
  revocationDecision({
    host: 'minegocio.ejemplo',
    pathname: '/api/uber/webhook',
    kitchenHost: kitchen,
    local: false,
  }),
  'keep'
);

assert.equal(
  revocationDecision({
    host: kitchen,
    pathname: '/',
    kitchenHost: kitchen,
    local: false,
  }),
  'blank-page'
);

assert.equal(
  revocationDecision({
    host: kitchen,
    pathname: '/admin/login',
    kitchenHost: kitchen,
    local: false,
  }),
  'blank-page'
);

assert.equal(
  revocationDecision({
    host: kitchen,
    pathname: '/api/kitchen/login',
    kitchenHost: kitchen,
    local: false,
  }),
  'blank-api'
);

assert.equal(
  revocationDecision({
    host: 'localhost',
    pathname: '/',
    kitchenHost: kitchen,
    local: true,
  }),
  'passthrough'
);

console.log('revocation-gate tests: ok');
