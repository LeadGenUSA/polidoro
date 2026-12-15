import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emptyMembership, membershipPayload } from '../src/lib/membership';

test('staff can record a membership with just a customer name and no assumed payment or renewal', () => {
  const result = membershipPayload({ ...emptyMembership, customer_name: '  Sample Customer  ' });
  assert.equal(result.customer_name, 'Sample Customer');
  assert.equal(result.amount_paid, null);
  assert.equal(result.renewal_date, null);
});
test('memberships require a customer name', () => {
  assert.throws(() => membershipPayload({ ...emptyMembership, customer_name: ' ' }));
});
test('amount paid retains the actual entered amount', () => {
  assert.equal(membershipPayload({ ...emptyMembership, customer_name: 'Sample', amount_paid: '275.00' }).amount_paid, 275);
  assert.throws(() => membershipPayload({ ...emptyMembership, customer_name: 'Sample', amount_paid: '-1' }));
});
