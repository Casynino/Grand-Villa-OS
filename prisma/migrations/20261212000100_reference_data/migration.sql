-- Neutral rows the system itself needs (no hotel's business data): stock departments, the cash drawer, the online-payment account and its system user.
INSERT INTO "revenue_categories" (id, code, name, kind, "isActive", "sortOrder") VALUES ('revcat_room_service', 'ROOM_SERVICE', 'Room service fee', 'ROOM_SERVICE', true, 90);
INSERT INTO "revenue_categories" (id, code, name, kind, "isActive", "sortOrder") VALUES ('revcat_transport', 'TRANSPORT', 'Transport', 'TRANSPORT', true, 95);
INSERT INTO "inventory_departments" (id, code, name, "sortOrder", "isActive", "createdAt") VALUES ('invdep_kitchen', 'KITCHEN', 'Kitchen', 1, true, CURRENT_TIMESTAMP);
INSERT INTO "inventory_departments" (id, code, name, "sortOrder", "isActive", "createdAt") VALUES ('invdep_restaurant', 'RESTAURANT', 'Restaurant', 2, true, CURRENT_TIMESTAMP);
INSERT INTO "inventory_departments" (id, code, name, "sortOrder", "isActive", "createdAt") VALUES ('invdep_bar', 'BAR', 'Bar', 3, true, CURRENT_TIMESTAMP);
INSERT INTO "inventory_departments" (id, code, name, "sortOrder", "isActive", "createdAt") VALUES ('invdep_housekeeping', 'HOUSEKEEPING', 'Housekeeping', 4, true, CURRENT_TIMESTAMP);
INSERT INTO "inventory_departments" (id, code, name, "sortOrder", "isActive", "createdAt") VALUES ('invdep_maintenance', 'MAINTENANCE', 'Maintenance', 5, true, CURRENT_TIMESTAMP);
INSERT INTO "inventory_departments" (id, code, name, "sortOrder", "isActive", "createdAt") VALUES ('invdep_reception', 'RECEPTION', 'Reception', 6, true, CURRENT_TIMESTAMP);
INSERT INTO "inventory_departments" (id, code, name, "sortOrder", "isActive", "createdAt") VALUES ('invdep_office', 'OFFICE', 'Office', 7, true, CURRENT_TIMESTAMP);
INSERT INTO "inventory_departments" (id, code, name, "sortOrder", "isActive", "createdAt") VALUES ('invdep_general', 'GENERAL', 'General hotel', 8, true, CURRENT_TIMESTAMP);
INSERT INTO "inventory_categories" (id, name, "departmentId", "sortOrder", "isActive", "createdAt") VALUES ('invcat_food', 'Kitchen food', 'invdep_kitchen', 1, true, CURRENT_TIMESTAMP);
INSERT INTO "inventory_categories" (id, name, "departmentId", "sortOrder", "isActive", "createdAt") VALUES ('invcat_beverages', 'Beverages', 'invdep_bar', 2, true, CURRENT_TIMESTAMP);
INSERT INTO "inventory_categories" (id, name, "departmentId", "sortOrder", "isActive", "createdAt") VALUES ('invcat_housekeeping', 'Housekeeping', 'invdep_housekeeping', 3, true, CURRENT_TIMESTAMP);
INSERT INTO "inventory_categories" (id, name, "departmentId", "sortOrder", "isActive", "createdAt") VALUES ('invcat_maintenance', 'Maintenance', 'invdep_maintenance', 4, true, CURRENT_TIMESTAMP);
INSERT INTO "inventory_categories" (id, name, "departmentId", "sortOrder", "isActive", "createdAt") VALUES ('invcat_restaurant', 'Restaurant supplies', 'invdep_restaurant', 5, true, CURRENT_TIMESTAMP);
INSERT INTO "inventory_categories" (id, name, "departmentId", "sortOrder", "isActive", "createdAt") VALUES ('invcat_office', 'Office', 'invdep_office', 6, true, CURRENT_TIMESTAMP);
INSERT INTO "booking_sources" (id, code, name, "isActive", "isSystem", "sortOrder") VALUES ('src_hotel_qr', 'HOTEL_QR', 'Hotel QR', true, true, 1);
INSERT INTO "booking_qr_codes" (id, label, placement, token, active, "isActive", "sortOrder", "generatedById", "regeneratedAt", "revokedAt", "scanCount", "lastScannedAt", "createdAt", "updatedAt") VALUES ('bqr_reception', 'Reception', 'At the reception desk', substr(replace(gen_random_uuid()::text, '-', ''), 1, 24), true, true, 0, NULL, NULL, NULL, 0, NULL, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);
INSERT INTO "money_accounts" (id, code, name, kind, "openingBalance", "isActive", "sortOrder", "createdAt", "acceptsExpenses", "acceptsPayments", "accountNumber", currency, "holderName", "updatedAt") VALUES ('acct_cash', 'CASH_DRAWER', 'Cash', 'CASH', 0, true, 1, CURRENT_TIMESTAMP, true, true, NULL, 'TZS', NULL, CURRENT_TIMESTAMP);
INSERT INTO "money_accounts" (id, code, name, kind, "openingBalance", "isActive", "sortOrder", "createdAt", "acceptsExpenses", "acceptsPayments", "accountNumber", currency, "holderName", "updatedAt") VALUES ('acct_ntzs', 'NTZS', 'nTZS · Mobile money (phone)', 'MOBILE_MONEY', 0, true, 40, CURRENT_TIMESTAMP, false, false, NULL, 'TZS', NULL, CURRENT_TIMESTAMP);
INSERT INTO "payment_methods" (id, code, name, "isActive", "sortOrder", "accountId") VALUES ('pm_ntzs', 'NTZS', 'Mobile money (phone)', true, 40, 'acct_ntzs');
INSERT INTO "roles" ("id", "code", "name", "description", "isSystem", "updatedAt") VALUES ('role_system_online', 'SYSTEM_ONLINE', 'Customer phone payments (system)', 'Records payments customers make online through nTZS. Not a person; cannot sign in.', true, CURRENT_TIMESTAMP);
INSERT INTO "users" ("id", "email", "fullName", "passwordHash", "roleId", "isActive", "updatedAt") VALUES ('usr_online_ntzs', 'online-payments@system.invalid', 'Customer (paid by phone)', '!no-login', 'role_system_online', false, CURRENT_TIMESTAMP);
INSERT INTO "restaurant_locations" ("id", "kind", "area", "number", "name", "qrToken", "sortOrder", "updatedAt") VALUES
  ('loc_main', 'MAIN', NULL, NULL, 'Restaurant', substr(replace(gen_random_uuid()::text, '-', ''), 1, 16), 0, CURRENT_TIMESTAMP),
  ('loc_counter_out', 'COUNTER', 'OUTSIDE', NULL, 'Counter', substr(replace(gen_random_uuid()::text, '-', ''), 1, 16), 1, CURRENT_TIMESTAMP);
