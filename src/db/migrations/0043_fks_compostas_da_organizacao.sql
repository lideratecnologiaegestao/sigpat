-- V2-INTEGRIDADE (17/12/2026): FKs compostas (organization_id, <coluna>) -> (organization_id, id).
-- Garante no banco que a referência aponta para um registro DA MESMA organização.
-- Medido antes em HML e produção: zero referências cruzadas e zero órfãs (docs/security/DATABASE_INTEGRITY.md).
-- NOT VALID + VALIDATE separados; o migrador roda tudo numa transação, e no banco atual (produção < 1 MB) leva segundos.
-- Ficam de fora: referências a users (coluna de autor; o superadmin age em outras organizações) e kb_* (catálogo global).
-- Rollback: docs/security/DATABASE_INTEGRITY.md, seção 'Desfazer'.

ALTER TABLE "accessories" ADD CONSTRAINT "accessories_org_id_uq" UNIQUE ("organization_id", "id");--> statement-breakpoint
ALTER TABLE "asset_models" ADD CONSTRAINT "asset_models_org_id_uq" UNIQUE ("organization_id", "id");--> statement-breakpoint
ALTER TABLE "assets" ADD CONSTRAINT "assets_org_id_uq" UNIQUE ("organization_id", "id");--> statement-breakpoint
ALTER TABLE "categories" ADD CONSTRAINT "categories_org_id_uq" UNIQUE ("organization_id", "id");--> statement-breakpoint
ALTER TABLE "companies" ADD CONSTRAINT "companies_org_id_uq" UNIQUE ("organization_id", "id");--> statement-breakpoint
ALTER TABLE "components" ADD CONSTRAINT "components_org_id_uq" UNIQUE ("organization_id", "id");--> statement-breakpoint
ALTER TABLE "consumables" ADD CONSTRAINT "consumables_org_id_uq" UNIQUE ("organization_id", "id");--> statement-breakpoint
ALTER TABLE "contas_contabeis" ADD CONSTRAINT "contas_contabeis_org_id_uq" UNIQUE ("organization_id", "id");--> statement-breakpoint
ALTER TABLE "departments" ADD CONSTRAINT "departments_org_id_uq" UNIQUE ("organization_id", "id");--> statement-breakpoint
ALTER TABLE "indices_economicos" ADD CONSTRAINT "indices_economicos_org_id_uq" UNIQUE ("organization_id", "id");--> statement-breakpoint
ALTER TABLE "inventory_sessions" ADD CONSTRAINT "inventory_sessions_org_id_uq" UNIQUE ("organization_id", "id");--> statement-breakpoint
ALTER TABLE "kit_loans" ADD CONSTRAINT "kit_loans_org_id_uq" UNIQUE ("organization_id", "id");--> statement-breakpoint
ALTER TABLE "kits" ADD CONSTRAINT "kits_org_id_uq" UNIQUE ("organization_id", "id");--> statement-breakpoint
ALTER TABLE "licenses" ADD CONSTRAINT "licenses_org_id_uq" UNIQUE ("organization_id", "id");--> statement-breakpoint
ALTER TABLE "locations" ADD CONSTRAINT "locations_org_id_uq" UNIQUE ("organization_id", "id");--> statement-breakpoint
ALTER TABLE "manufacturers" ADD CONSTRAINT "manufacturers_org_id_uq" UNIQUE ("organization_id", "id");--> statement-breakpoint
ALTER TABLE "movements" ADD CONSTRAINT "movements_org_id_uq" UNIQUE ("organization_id", "id");--> statement-breakpoint
ALTER TABLE "net_installations" ADD CONSTRAINT "net_installations_org_id_uq" UNIQUE ("organization_id", "id");--> statement-breakpoint
ALTER TABLE "net_profiles" ADD CONSTRAINT "net_profiles_org_id_uq" UNIQUE ("organization_id", "id");--> statement-breakpoint
ALTER TABLE "roles" ADD CONSTRAINT "roles_org_id_uq" UNIQUE ("organization_id", "id");--> statement-breakpoint
ALTER TABLE "status_labels" ADD CONSTRAINT "status_labels_org_id_uq" UNIQUE ("organization_id", "id");--> statement-breakpoint
ALTER TABLE "suppliers" ADD CONSTRAINT "suppliers_org_id_uq" UNIQUE ("organization_id", "id");--> statement-breakpoint
ALTER TABLE "vehicles" ADD CONSTRAINT "vehicles_org_id_uq" UNIQUE ("organization_id", "id");--> statement-breakpoint
ALTER TABLE "webhooks" ADD CONSTRAINT "webhooks_org_id_uq" UNIQUE ("organization_id", "id");--> statement-breakpoint
ALTER TABLE "accessories" ADD CONSTRAINT "accessories_category_id_org_fk" FOREIGN KEY ("organization_id", "category_id") REFERENCES "categories" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "accessories" ADD CONSTRAINT "accessories_location_id_org_fk" FOREIGN KEY ("organization_id", "location_id") REFERENCES "locations" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "accessories" ADD CONSTRAINT "accessories_manufacturer_id_org_fk" FOREIGN KEY ("organization_id", "manufacturer_id") REFERENCES "manufacturers" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "accessories" ADD CONSTRAINT "accessories_supplier_id_org_fk" FOREIGN KEY ("organization_id", "supplier_id") REFERENCES "suppliers" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "accessory_checkouts" ADD CONSTRAINT "accessory_checkouts_accessory_id_org_fk" FOREIGN KEY ("organization_id", "accessory_id") REFERENCES "accessories" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "asset_models" ADD CONSTRAINT "asset_models_category_id_org_fk" FOREIGN KEY ("organization_id", "category_id") REFERENCES "categories" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "asset_models" ADD CONSTRAINT "asset_models_manufacturer_id_org_fk" FOREIGN KEY ("organization_id", "manufacturer_id") REFERENCES "manufacturers" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "assets" ADD CONSTRAINT "assets_category_id_org_fk" FOREIGN KEY ("organization_id", "category_id") REFERENCES "categories" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "assets" ADD CONSTRAINT "assets_company_id_org_fk" FOREIGN KEY ("organization_id", "company_id") REFERENCES "companies" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "assets" ADD CONSTRAINT "assets_department_id_org_fk" FOREIGN KEY ("organization_id", "department_id") REFERENCES "departments" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "assets" ADD CONSTRAINT "assets_location_id_org_fk" FOREIGN KEY ("organization_id", "location_id") REFERENCES "locations" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "assets" ADD CONSTRAINT "assets_manufacturer_id_org_fk" FOREIGN KEY ("organization_id", "manufacturer_id") REFERENCES "manufacturers" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "assets" ADD CONSTRAINT "assets_model_id_org_fk" FOREIGN KEY ("organization_id", "model_id") REFERENCES "asset_models" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "assets" ADD CONSTRAINT "assets_rtd_location_id_org_fk" FOREIGN KEY ("organization_id", "rtd_location_id") REFERENCES "locations" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "assets" ADD CONSTRAINT "assets_status_id_org_fk" FOREIGN KEY ("organization_id", "status_id") REFERENCES "status_labels" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "assets" ADD CONSTRAINT "assets_subcategory_id_org_fk" FOREIGN KEY ("organization_id", "subcategory_id") REFERENCES "categories" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "assets" ADD CONSTRAINT "assets_supplier_id_org_fk" FOREIGN KEY ("organization_id", "supplier_id") REFERENCES "suppliers" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "categories" ADD CONSTRAINT "categories_parent_id_org_fk" FOREIGN KEY ("organization_id", "parent_id") REFERENCES "categories" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "checkout_acceptances" ADD CONSTRAINT "checkout_acceptances_movement_id_org_fk" FOREIGN KEY ("organization_id", "movement_id") REFERENCES "movements" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "companies" ADD CONSTRAINT "companies_parent_id_org_fk" FOREIGN KEY ("organization_id", "parent_id") REFERENCES "companies" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "component_assets" ADD CONSTRAINT "component_assets_asset_id_org_fk" FOREIGN KEY ("organization_id", "asset_id") REFERENCES "assets" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "component_assets" ADD CONSTRAINT "component_assets_component_id_org_fk" FOREIGN KEY ("organization_id", "component_id") REFERENCES "components" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "components" ADD CONSTRAINT "components_category_id_org_fk" FOREIGN KEY ("organization_id", "category_id") REFERENCES "categories" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "components" ADD CONSTRAINT "components_location_id_org_fk" FOREIGN KEY ("organization_id", "location_id") REFERENCES "locations" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "components" ADD CONSTRAINT "components_supplier_id_org_fk" FOREIGN KEY ("organization_id", "supplier_id") REFERENCES "suppliers" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "consumables" ADD CONSTRAINT "consumables_category_id_org_fk" FOREIGN KEY ("organization_id", "category_id") REFERENCES "categories" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "consumables" ADD CONSTRAINT "consumables_location_id_org_fk" FOREIGN KEY ("organization_id", "location_id") REFERENCES "locations" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "consumables" ADD CONSTRAINT "consumables_manufacturer_id_org_fk" FOREIGN KEY ("organization_id", "manufacturer_id") REFERENCES "manufacturers" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "consumables" ADD CONSTRAINT "consumables_supplier_id_org_fk" FOREIGN KEY ("organization_id", "supplier_id") REFERENCES "suppliers" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "contas_contabeis" ADD CONSTRAINT "contas_contabeis_parent_id_org_fk" FOREIGN KEY ("organization_id", "parent_id") REFERENCES "contas_contabeis" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "departments" ADD CONSTRAINT "departments_parent_id_org_fk" FOREIGN KEY ("organization_id", "parent_id") REFERENCES "departments" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "indice_valores" ADD CONSTRAINT "indice_valores_indice_id_org_fk" FOREIGN KEY ("organization_id", "indice_id") REFERENCES "indices_economicos" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "inventory_counts" ADD CONSTRAINT "inventory_counts_session_id_org_fk" FOREIGN KEY ("organization_id", "session_id") REFERENCES "inventory_sessions" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "inventory_sessions" ADD CONSTRAINT "inventory_sessions_scope_location_id_org_fk" FOREIGN KEY ("organization_id", "scope_location_id") REFERENCES "locations" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "kit_items" ADD CONSTRAINT "kit_items_kit_id_org_fk" FOREIGN KEY ("organization_id", "kit_id") REFERENCES "kits" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "kit_loan_photos" ADD CONSTRAINT "kit_loan_photos_kit_loan_id_org_fk" FOREIGN KEY ("organization_id", "kit_loan_id") REFERENCES "kit_loans" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "kit_loans" ADD CONSTRAINT "kit_loans_kit_id_org_fk" FOREIGN KEY ("organization_id", "kit_id") REFERENCES "kits" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "kits" ADD CONSTRAINT "kits_category_id_org_fk" FOREIGN KEY ("organization_id", "category_id") REFERENCES "categories" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "kits" ADD CONSTRAINT "kits_location_id_org_fk" FOREIGN KEY ("organization_id", "location_id") REFERENCES "locations" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "license_seats" ADD CONSTRAINT "license_seats_license_id_org_fk" FOREIGN KEY ("organization_id", "license_id") REFERENCES "licenses" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "licenses" ADD CONSTRAINT "licenses_category_id_org_fk" FOREIGN KEY ("organization_id", "category_id") REFERENCES "categories" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "licenses" ADD CONSTRAINT "licenses_manufacturer_id_org_fk" FOREIGN KEY ("organization_id", "manufacturer_id") REFERENCES "manufacturers" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "licenses" ADD CONSTRAINT "licenses_supplier_id_org_fk" FOREIGN KEY ("organization_id", "supplier_id") REFERENCES "suppliers" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "locations" ADD CONSTRAINT "locations_parent_id_org_fk" FOREIGN KEY ("organization_id", "parent_id") REFERENCES "locations" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "maintenances" ADD CONSTRAINT "maintenances_supplier_id_org_fk" FOREIGN KEY ("organization_id", "supplier_id") REFERENCES "suppliers" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "net_commands" ADD CONSTRAINT "net_commands_asset_id_org_fk" FOREIGN KEY ("organization_id", "asset_id") REFERENCES "assets" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "net_commands" ADD CONSTRAINT "net_commands_installation_id_org_fk" FOREIGN KEY ("organization_id", "installation_id") REFERENCES "net_installations" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "net_commands" ADD CONSTRAINT "net_commands_profile_id_org_fk" FOREIGN KEY ("organization_id", "profile_id") REFERENCES "net_profiles" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "net_config_backups" ADD CONSTRAINT "net_config_backups_asset_id_org_fk" FOREIGN KEY ("organization_id", "asset_id") REFERENCES "assets" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "net_config_backups" ADD CONSTRAINT "net_config_backups_installation_id_org_fk" FOREIGN KEY ("organization_id", "installation_id") REFERENCES "net_installations" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "net_config_backups" ADD CONSTRAINT "net_config_backups_profile_id_org_fk" FOREIGN KEY ("organization_id", "profile_id") REFERENCES "net_profiles" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "net_diagnostics" ADD CONSTRAINT "net_diagnostics_asset_id_org_fk" FOREIGN KEY ("organization_id", "asset_id") REFERENCES "assets" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "net_diagnostics" ADD CONSTRAINT "net_diagnostics_installation_id_org_fk" FOREIGN KEY ("organization_id", "installation_id") REFERENCES "net_installations" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "net_diagnostics" ADD CONSTRAINT "net_diagnostics_profile_id_org_fk" FOREIGN KEY ("organization_id", "profile_id") REFERENCES "net_profiles" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "net_profiles" ADD CONSTRAINT "net_profiles_asset_id_org_fk" FOREIGN KEY ("organization_id", "asset_id") REFERENCES "assets" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "net_profiles" ADD CONSTRAINT "net_profiles_jump_profile_id_org_fk" FOREIGN KEY ("organization_id", "jump_profile_id") REFERENCES "net_profiles" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "people" ADD CONSTRAINT "people_department_id_org_fk" FOREIGN KEY ("organization_id", "department_id") REFERENCES "departments" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "real_estate" ADD CONSTRAINT "real_estate_category_id_org_fk" FOREIGN KEY ("organization_id", "category_id") REFERENCES "categories" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "real_estate" ADD CONSTRAINT "real_estate_location_id_org_fk" FOREIGN KEY ("organization_id", "location_id") REFERENCES "locations" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "real_estate" ADD CONSTRAINT "real_estate_subcategory_id_org_fk" FOREIGN KEY ("organization_id", "subcategory_id") REFERENCES "categories" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "role_scopes" ADD CONSTRAINT "role_scopes_category_id_org_fk" FOREIGN KEY ("organization_id", "category_id") REFERENCES "categories" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "role_scopes" ADD CONSTRAINT "role_scopes_company_id_org_fk" FOREIGN KEY ("organization_id", "company_id") REFERENCES "companies" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "role_scopes" ADD CONSTRAINT "role_scopes_department_id_org_fk" FOREIGN KEY ("organization_id", "department_id") REFERENCES "departments" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "role_scopes" ADD CONSTRAINT "role_scopes_location_id_org_fk" FOREIGN KEY ("organization_id", "location_id") REFERENCES "locations" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "role_scopes" ADD CONSTRAINT "role_scopes_role_id_org_fk" FOREIGN KEY ("organization_id", "role_id") REFERENCES "roles" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "stock_movements" ADD CONSTRAINT "stock_movements_consumable_id_org_fk" FOREIGN KEY ("organization_id", "consumable_id") REFERENCES "consumables" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "vehicle_docs" ADD CONSTRAINT "vehicle_docs_vehicle_id_org_fk" FOREIGN KEY ("organization_id", "vehicle_id") REFERENCES "vehicles" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "vehicle_fines" ADD CONSTRAINT "vehicle_fines_vehicle_id_org_fk" FOREIGN KEY ("organization_id", "vehicle_id") REFERENCES "vehicles" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "vehicle_fuelings" ADD CONSTRAINT "vehicle_fuelings_vehicle_id_org_fk" FOREIGN KEY ("organization_id", "vehicle_id") REFERENCES "vehicles" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "vehicle_insurances" ADD CONSTRAINT "vehicle_insurances_supplier_id_org_fk" FOREIGN KEY ("organization_id", "supplier_id") REFERENCES "suppliers" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "vehicle_insurances" ADD CONSTRAINT "vehicle_insurances_vehicle_id_org_fk" FOREIGN KEY ("organization_id", "vehicle_id") REFERENCES "vehicles" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "vehicle_parts" ADD CONSTRAINT "vehicle_parts_supplier_id_org_fk" FOREIGN KEY ("organization_id", "supplier_id") REFERENCES "suppliers" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "vehicle_parts" ADD CONSTRAINT "vehicle_parts_vehicle_id_org_fk" FOREIGN KEY ("organization_id", "vehicle_id") REFERENCES "vehicles" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "vehicle_tires" ADD CONSTRAINT "vehicle_tires_vehicle_id_org_fk" FOREIGN KEY ("organization_id", "vehicle_id") REFERENCES "vehicles" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "vehicle_trips" ADD CONSTRAINT "vehicle_trips_location_id_org_fk" FOREIGN KEY ("organization_id", "location_id") REFERENCES "locations" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "vehicle_trips" ADD CONSTRAINT "vehicle_trips_vehicle_id_org_fk" FOREIGN KEY ("organization_id", "vehicle_id") REFERENCES "vehicles" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "vehicles" ADD CONSTRAINT "vehicles_category_id_org_fk" FOREIGN KEY ("organization_id", "category_id") REFERENCES "categories" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "vehicles" ADD CONSTRAINT "vehicles_location_id_org_fk" FOREIGN KEY ("organization_id", "location_id") REFERENCES "locations" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "vehicles" ADD CONSTRAINT "vehicles_subcategory_id_org_fk" FOREIGN KEY ("organization_id", "subcategory_id") REFERENCES "categories" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "webhook_deliveries" ADD CONSTRAINT "webhook_deliveries_webhook_id_org_fk" FOREIGN KEY ("organization_id", "webhook_id") REFERENCES "webhooks" ("organization_id", "id") NOT VALID;--> statement-breakpoint
ALTER TABLE "accessories" VALIDATE CONSTRAINT "accessories_category_id_org_fk";--> statement-breakpoint
ALTER TABLE "accessories" VALIDATE CONSTRAINT "accessories_location_id_org_fk";--> statement-breakpoint
ALTER TABLE "accessories" VALIDATE CONSTRAINT "accessories_manufacturer_id_org_fk";--> statement-breakpoint
ALTER TABLE "accessories" VALIDATE CONSTRAINT "accessories_supplier_id_org_fk";--> statement-breakpoint
ALTER TABLE "accessory_checkouts" VALIDATE CONSTRAINT "accessory_checkouts_accessory_id_org_fk";--> statement-breakpoint
ALTER TABLE "asset_models" VALIDATE CONSTRAINT "asset_models_category_id_org_fk";--> statement-breakpoint
ALTER TABLE "asset_models" VALIDATE CONSTRAINT "asset_models_manufacturer_id_org_fk";--> statement-breakpoint
ALTER TABLE "assets" VALIDATE CONSTRAINT "assets_category_id_org_fk";--> statement-breakpoint
ALTER TABLE "assets" VALIDATE CONSTRAINT "assets_company_id_org_fk";--> statement-breakpoint
ALTER TABLE "assets" VALIDATE CONSTRAINT "assets_department_id_org_fk";--> statement-breakpoint
ALTER TABLE "assets" VALIDATE CONSTRAINT "assets_location_id_org_fk";--> statement-breakpoint
ALTER TABLE "assets" VALIDATE CONSTRAINT "assets_manufacturer_id_org_fk";--> statement-breakpoint
ALTER TABLE "assets" VALIDATE CONSTRAINT "assets_model_id_org_fk";--> statement-breakpoint
ALTER TABLE "assets" VALIDATE CONSTRAINT "assets_rtd_location_id_org_fk";--> statement-breakpoint
ALTER TABLE "assets" VALIDATE CONSTRAINT "assets_status_id_org_fk";--> statement-breakpoint
ALTER TABLE "assets" VALIDATE CONSTRAINT "assets_subcategory_id_org_fk";--> statement-breakpoint
ALTER TABLE "assets" VALIDATE CONSTRAINT "assets_supplier_id_org_fk";--> statement-breakpoint
ALTER TABLE "categories" VALIDATE CONSTRAINT "categories_parent_id_org_fk";--> statement-breakpoint
ALTER TABLE "checkout_acceptances" VALIDATE CONSTRAINT "checkout_acceptances_movement_id_org_fk";--> statement-breakpoint
ALTER TABLE "companies" VALIDATE CONSTRAINT "companies_parent_id_org_fk";--> statement-breakpoint
ALTER TABLE "component_assets" VALIDATE CONSTRAINT "component_assets_asset_id_org_fk";--> statement-breakpoint
ALTER TABLE "component_assets" VALIDATE CONSTRAINT "component_assets_component_id_org_fk";--> statement-breakpoint
ALTER TABLE "components" VALIDATE CONSTRAINT "components_category_id_org_fk";--> statement-breakpoint
ALTER TABLE "components" VALIDATE CONSTRAINT "components_location_id_org_fk";--> statement-breakpoint
ALTER TABLE "components" VALIDATE CONSTRAINT "components_supplier_id_org_fk";--> statement-breakpoint
ALTER TABLE "consumables" VALIDATE CONSTRAINT "consumables_category_id_org_fk";--> statement-breakpoint
ALTER TABLE "consumables" VALIDATE CONSTRAINT "consumables_location_id_org_fk";--> statement-breakpoint
ALTER TABLE "consumables" VALIDATE CONSTRAINT "consumables_manufacturer_id_org_fk";--> statement-breakpoint
ALTER TABLE "consumables" VALIDATE CONSTRAINT "consumables_supplier_id_org_fk";--> statement-breakpoint
ALTER TABLE "contas_contabeis" VALIDATE CONSTRAINT "contas_contabeis_parent_id_org_fk";--> statement-breakpoint
ALTER TABLE "departments" VALIDATE CONSTRAINT "departments_parent_id_org_fk";--> statement-breakpoint
ALTER TABLE "indice_valores" VALIDATE CONSTRAINT "indice_valores_indice_id_org_fk";--> statement-breakpoint
ALTER TABLE "inventory_counts" VALIDATE CONSTRAINT "inventory_counts_session_id_org_fk";--> statement-breakpoint
ALTER TABLE "inventory_sessions" VALIDATE CONSTRAINT "inventory_sessions_scope_location_id_org_fk";--> statement-breakpoint
ALTER TABLE "kit_items" VALIDATE CONSTRAINT "kit_items_kit_id_org_fk";--> statement-breakpoint
ALTER TABLE "kit_loan_photos" VALIDATE CONSTRAINT "kit_loan_photos_kit_loan_id_org_fk";--> statement-breakpoint
ALTER TABLE "kit_loans" VALIDATE CONSTRAINT "kit_loans_kit_id_org_fk";--> statement-breakpoint
ALTER TABLE "kits" VALIDATE CONSTRAINT "kits_category_id_org_fk";--> statement-breakpoint
ALTER TABLE "kits" VALIDATE CONSTRAINT "kits_location_id_org_fk";--> statement-breakpoint
ALTER TABLE "license_seats" VALIDATE CONSTRAINT "license_seats_license_id_org_fk";--> statement-breakpoint
ALTER TABLE "licenses" VALIDATE CONSTRAINT "licenses_category_id_org_fk";--> statement-breakpoint
ALTER TABLE "licenses" VALIDATE CONSTRAINT "licenses_manufacturer_id_org_fk";--> statement-breakpoint
ALTER TABLE "licenses" VALIDATE CONSTRAINT "licenses_supplier_id_org_fk";--> statement-breakpoint
ALTER TABLE "locations" VALIDATE CONSTRAINT "locations_parent_id_org_fk";--> statement-breakpoint
ALTER TABLE "maintenances" VALIDATE CONSTRAINT "maintenances_supplier_id_org_fk";--> statement-breakpoint
ALTER TABLE "net_commands" VALIDATE CONSTRAINT "net_commands_asset_id_org_fk";--> statement-breakpoint
ALTER TABLE "net_commands" VALIDATE CONSTRAINT "net_commands_installation_id_org_fk";--> statement-breakpoint
ALTER TABLE "net_commands" VALIDATE CONSTRAINT "net_commands_profile_id_org_fk";--> statement-breakpoint
ALTER TABLE "net_config_backups" VALIDATE CONSTRAINT "net_config_backups_asset_id_org_fk";--> statement-breakpoint
ALTER TABLE "net_config_backups" VALIDATE CONSTRAINT "net_config_backups_installation_id_org_fk";--> statement-breakpoint
ALTER TABLE "net_config_backups" VALIDATE CONSTRAINT "net_config_backups_profile_id_org_fk";--> statement-breakpoint
ALTER TABLE "net_diagnostics" VALIDATE CONSTRAINT "net_diagnostics_asset_id_org_fk";--> statement-breakpoint
ALTER TABLE "net_diagnostics" VALIDATE CONSTRAINT "net_diagnostics_installation_id_org_fk";--> statement-breakpoint
ALTER TABLE "net_diagnostics" VALIDATE CONSTRAINT "net_diagnostics_profile_id_org_fk";--> statement-breakpoint
ALTER TABLE "net_profiles" VALIDATE CONSTRAINT "net_profiles_asset_id_org_fk";--> statement-breakpoint
ALTER TABLE "net_profiles" VALIDATE CONSTRAINT "net_profiles_jump_profile_id_org_fk";--> statement-breakpoint
ALTER TABLE "people" VALIDATE CONSTRAINT "people_department_id_org_fk";--> statement-breakpoint
ALTER TABLE "real_estate" VALIDATE CONSTRAINT "real_estate_category_id_org_fk";--> statement-breakpoint
ALTER TABLE "real_estate" VALIDATE CONSTRAINT "real_estate_location_id_org_fk";--> statement-breakpoint
ALTER TABLE "real_estate" VALIDATE CONSTRAINT "real_estate_subcategory_id_org_fk";--> statement-breakpoint
ALTER TABLE "role_scopes" VALIDATE CONSTRAINT "role_scopes_category_id_org_fk";--> statement-breakpoint
ALTER TABLE "role_scopes" VALIDATE CONSTRAINT "role_scopes_company_id_org_fk";--> statement-breakpoint
ALTER TABLE "role_scopes" VALIDATE CONSTRAINT "role_scopes_department_id_org_fk";--> statement-breakpoint
ALTER TABLE "role_scopes" VALIDATE CONSTRAINT "role_scopes_location_id_org_fk";--> statement-breakpoint
ALTER TABLE "role_scopes" VALIDATE CONSTRAINT "role_scopes_role_id_org_fk";--> statement-breakpoint
ALTER TABLE "stock_movements" VALIDATE CONSTRAINT "stock_movements_consumable_id_org_fk";--> statement-breakpoint
ALTER TABLE "vehicle_docs" VALIDATE CONSTRAINT "vehicle_docs_vehicle_id_org_fk";--> statement-breakpoint
ALTER TABLE "vehicle_fines" VALIDATE CONSTRAINT "vehicle_fines_vehicle_id_org_fk";--> statement-breakpoint
ALTER TABLE "vehicle_fuelings" VALIDATE CONSTRAINT "vehicle_fuelings_vehicle_id_org_fk";--> statement-breakpoint
ALTER TABLE "vehicle_insurances" VALIDATE CONSTRAINT "vehicle_insurances_supplier_id_org_fk";--> statement-breakpoint
ALTER TABLE "vehicle_insurances" VALIDATE CONSTRAINT "vehicle_insurances_vehicle_id_org_fk";--> statement-breakpoint
ALTER TABLE "vehicle_parts" VALIDATE CONSTRAINT "vehicle_parts_supplier_id_org_fk";--> statement-breakpoint
ALTER TABLE "vehicle_parts" VALIDATE CONSTRAINT "vehicle_parts_vehicle_id_org_fk";--> statement-breakpoint
ALTER TABLE "vehicle_tires" VALIDATE CONSTRAINT "vehicle_tires_vehicle_id_org_fk";--> statement-breakpoint
ALTER TABLE "vehicle_trips" VALIDATE CONSTRAINT "vehicle_trips_location_id_org_fk";--> statement-breakpoint
ALTER TABLE "vehicle_trips" VALIDATE CONSTRAINT "vehicle_trips_vehicle_id_org_fk";--> statement-breakpoint
ALTER TABLE "vehicles" VALIDATE CONSTRAINT "vehicles_category_id_org_fk";--> statement-breakpoint
ALTER TABLE "vehicles" VALIDATE CONSTRAINT "vehicles_location_id_org_fk";--> statement-breakpoint
ALTER TABLE "vehicles" VALIDATE CONSTRAINT "vehicles_subcategory_id_org_fk";--> statement-breakpoint
ALTER TABLE "webhook_deliveries" VALIDATE CONSTRAINT "webhook_deliveries_webhook_id_org_fk";
