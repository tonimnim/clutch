import {
  pgTable,
  uuid,
  varchar,
  text,
  integer,
  boolean,
  decimal,
  timestamp,
  pgEnum,
  index,
} from "drizzle-orm/pg-core";

export const userRoleEnum = pgEnum("user_role", [
  "driver",
  "mechanic",
  "fleet_manager",
  "admin",
]);

export const jobStatusEnum = pgEnum("job_status", [
  "pending",
  "accepted",
  "en_route",
  "arrived",
  "in_progress",
  "completed",
  "cancelled",
]);

export const issueTypeEnum = pgEnum("issue_type", [
  "tyre",
  "battery",
  "engine",
  "tow",
  "electrical",
  "bodywork",
  "gearbox",
  "ac",
  "diagnostics",
  "brakes",
  "oil_change",
  "suspension",
  "other",
]);

export const paymentMethodEnum = pgEnum("payment_method", ["mpesa", "momo"]);

export const subscriptionStatusEnum = pgEnum("subscription_status", [
  "active",
  "inactive",
  "expired",
]);

export const verificationStatusEnum = pgEnum("verification_status", [
  "pending",
  "verified",
  "suspended",
]);

export const orgMemberRoleEnum = pgEnum("org_member_role", [
  "owner",
  "manager",
  "member",
]);

export const walletTxTypeEnum = pgEnum("wallet_tx_type", [
  "credit",
  "debit",
  "withdrawal",
]);

export const mechanicTypeEnum = pgEnum("mechanic_type", [
  "individual",
  "garage",
]);

export const codeTypeEnum = pgEnum("code_type", [
  "email_verification",
  "password_reset",
]);

// ── Users ──
export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  email: varchar("email", { length: 255 }).unique().notNull(),
  phone: varchar("phone", { length: 20 }).unique().notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  password: varchar("password", { length: 255 }).notNull(),
  role: userRoleEnum("role").notNull(),
  country: varchar("country", { length: 2 }).default("KE").notNull(),
  avatarUrl: text("avatar_url"),
  emailVerified: boolean("email_verified").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// ── Verification Codes ──
export const verificationCodes = pgTable("verification_codes", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .references(() => users.id)
    .notNull(),
  code: varchar("code", { length: 6 }).notNull(),
  type: codeTypeEnum("type").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  usedAt: timestamp("used_at"),
  attempts: integer("attempts").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  index("verification_codes_user_id_idx").on(table.userId),
]);

// ── Mechanic Profiles ──
export const mechanicProfiles = pgTable("mechanic_profiles", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .references(() => users.id)
    .notNull(),
  mechanicType: mechanicTypeEnum("mechanic_type").default("individual").notNull(),
  businessName: varchar("business_name", { length: 255 }),
  businessAddress: text("business_address"),
  isOnline: boolean("is_online").default(false).notNull(),
  lastLat: decimal("last_lat", { precision: 10, scale: 8 }),
  lastLng: decimal("last_lng", { precision: 11, scale: 8 }),
  locationUpdatedAt: timestamp("location_updated_at"),
  verificationStatus: verificationStatusEnum("verification_status")
    .default("pending")
    .notNull(),
  idDocumentUrl: text("id_document_url"),
  specializations: text("specializations").array(),
  carBrands: text("car_brands").array(),
  ratingAvg: decimal("rating_avg", { precision: 3, scale: 2 }).default("0"),
  totalJobs: integer("total_jobs").default(0).notNull(),
  walletBalance: integer("wallet_balance").default(0).notNull(),
  subscriptionStatus: subscriptionStatusEnum("subscription_status").default("inactive").notNull(),
  subscriptionExpiresAt: timestamp("subscription_expires_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  index("mechanic_profiles_user_id_idx").on(table.userId),
  index("mechanic_profiles_is_online_idx").on(table.isOnline),
]);

// ── Organisations ──
export const organisations = pgTable("organisations", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  country: varchar("country", { length: 2 }).default("KE").notNull(),
  subscriptionPlan: varchar("subscription_plan", { length: 50 }),
  subscriptionStatus: varchar("subscription_status", { length: 50 }),
  billingPhone: varchar("billing_phone", { length: 20 }),
  maxVehicles: integer("max_vehicles").default(10).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ── Organisation Members ──
export const organisationMembers = pgTable("organisation_members", {
  id: uuid("id").defaultRandom().primaryKey(),
  organisationId: uuid("organisation_id")
    .references(() => organisations.id)
    .notNull(),
  userId: uuid("user_id")
    .references(() => users.id)
    .notNull(),
  role: orgMemberRoleEnum("role").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ── Vehicles ──
export const vehicles = pgTable("vehicles", {
  id: uuid("id").defaultRandom().primaryKey(),
  organisationId: uuid("organisation_id")
    .references(() => organisations.id)
    .notNull(),
  plateNumber: varchar("plate_number", { length: 20 }).notNull(),
  make: varchar("make", { length: 100 }).notNull(),
  model: varchar("model", { length: 100 }).notNull(),
  year: integer("year").notNull(),
  assignedDriverId: uuid("assigned_driver_id").references(() => users.id),
  nextServiceDueKm: integer("next_service_due_km"),
  nextServiceDueDate: timestamp("next_service_due_date"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ── Driver Vehicles (personal, not fleet) ──
export const driverVehicles = pgTable("driver_vehicles", {
  id: uuid("id").defaultRandom().primaryKey(),
  driverId: uuid("driver_id")
    .references(() => users.id)
    .notNull(),
  make: varchar("make", { length: 100 }).notNull(),
  model: varchar("model", { length: 100 }).notNull(),
  year: integer("year"),
  plateNumber: varchar("plate_number", { length: 20 }),
  isDefault: boolean("is_default").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  index("driver_vehicles_driver_id_idx").on(table.driverId),
]);

// ── Jobs ──
export const jobs = pgTable("jobs", {
  id: uuid("id").defaultRandom().primaryKey(),
  driverId: uuid("driver_id")
    .references(() => users.id)
    .notNull(),
  mechanicId: uuid("mechanic_id").references(() => users.id),
  vehicleId: uuid("vehicle_id").references(() => vehicles.id),
  driverVehicleId: uuid("driver_vehicle_id").references(() => driverVehicles.id),
  organisationId: uuid("organisation_id").references(() => organisations.id),
  issueType: issueTypeEnum("issue_type").notNull(),
  description: text("description"),
  pickupLat: decimal("pickup_lat", { precision: 10, scale: 8 }).notNull(),
  pickupLng: decimal("pickup_lng", { precision: 11, scale: 8 }).notNull(),
  pickupAddress: text("pickup_address"),
  status: jobStatusEnum("status").default("pending").notNull(),
  agreedPrice: integer("agreed_price"),
  contactShared: boolean("contact_shared").default(false).notNull(),
  cancelledById: uuid("cancelled_by_id").references(() => users.id),
  cancellationReason: text("cancellation_reason"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
  index("jobs_driver_id_idx").on(table.driverId),
  index("jobs_mechanic_id_idx").on(table.mechanicId),
  index("jobs_status_idx").on(table.status),
]);

// ── Job Locations ──
export const jobLocations = pgTable("job_locations", {
  id: uuid("id").defaultRandom().primaryKey(),
  jobId: uuid("job_id")
    .references(() => jobs.id)
    .notNull(),
  lat: decimal("lat", { precision: 10, scale: 8 }).notNull(),
  lng: decimal("lng", { precision: 11, scale: 8 }).notNull(),
  recordedAt: timestamp("recorded_at").defaultNow().notNull(),
});

// ── Ratings ──
export const ratings = pgTable("ratings", {
  id: uuid("id").defaultRandom().primaryKey(),
  jobId: uuid("job_id")
    .references(() => jobs.id)
    .notNull(),
  ratedById: uuid("rated_by_id")
    .references(() => users.id)
    .notNull(),
  ratedUserId: uuid("rated_user_id")
    .references(() => users.id)
    .notNull(),
  score: integer("score").notNull(),
  comment: text("comment"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  index("ratings_rated_user_id_idx").on(table.ratedUserId),
  index("ratings_job_id_idx").on(table.jobId),
]);

// ── Wallet Transactions ──
export const walletTransactions = pgTable("wallet_transactions", {
  id: uuid("id").defaultRandom().primaryKey(),
  mechanicId: uuid("mechanic_id")
    .references(() => mechanicProfiles.id)
    .notNull(),
  amount: integer("amount").notNull(),
  type: walletTxTypeEnum("type").notNull(),
  reference: varchar("reference", { length: 255 }),
  jobId: uuid("job_id").references(() => jobs.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  index("wallet_transactions_mechanic_id_idx").on(table.mechanicId),
]);

// ── Mechanic Subscriptions ──
export const mechanicSubscriptions = pgTable("mechanic_subscriptions", {
  id: uuid("id").defaultRandom().primaryKey(),
  mechanicProfileId: uuid("mechanic_profile_id")
    .references(() => mechanicProfiles.id)
    .notNull(),
  amount: integer("amount").notNull(),
  currency: varchar("currency", { length: 3 }).default("USD").notNull(),
  paymentMethod: paymentMethodEnum("payment_method").notNull(),
  paymentReference: varchar("payment_reference", { length: 255 }),
  startsAt: timestamp("starts_at").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  index("mechanic_subscriptions_profile_id_idx").on(table.mechanicProfileId),
]);
