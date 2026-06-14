import { sql } from "drizzle-orm";
import { sqliteTable, text, integer, real, primaryKey } from "drizzle-orm/sqlite-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = sqliteTable("users", {
  id: text("id").primaryKey().default(sql`(lower(hex(randomblob(16))))`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  role: text("role").notNull().default("admin"),
});

export const siteSettings = sqliteTable("site_settings", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  key: text("key").notNull().unique(),
  value: text("value").notNull(), // JSON string
  type: text("type").notNull().default("text"), // text, json, image, boolean
  group: text("group").notNull().default("general"), // general, contact, social, branding
  label: text("label").notNull(),
  description: text("description"),
  updatedAt: text("updated_at").default(sql`CURRENT_TIMESTAMP`),
});

export const pages = sqliteTable("pages", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  isPublished: integer("is_published").notNull().default(0),
  metaTitle: text("meta_title"),
  metaDescription: text("meta_description"),
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text("updated_at").default(sql`CURRENT_TIMESTAMP`),
});

export const menuItems = sqliteTable("menu_items", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  label: text("label").notNull(),
  url: text("url").notNull(),
  location: text("location").notNull(), // header, footer_1, footer_2
  order: integer("order").notNull().default(0),
  parentId: integer("parent_id").references((): any => menuItems.id),
  isVisible: integer("is_visible").notNull().default(1),
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
});

export const trips = sqliteTable("trips", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  departureDate: text("departure_date").notNull(),
  returnDate: text("return_date").notNull(),
  departureCity: text("departure_city").notNull(),
  hotelName: text("hotel_name").notNull(),
  price: real("price").notNull(),
  capacity: integer("capacity").notNull(),
  image: text("image").notNull(),
  secondaryImage: text("secondary_image"),
  daysCount: integer("days_count").notNull().default(3),
  gatheringLocationUrl: text("gathering_location_url"),
  hotelLocationUrl: text("hotel_location_url"),
  showPrice: integer("show_price").notNull().default(1), // SQLite uses 0/1 for boolean
  privateSingleRoomPrice: real("private_single_room_price"),
  privateDoubleRoomPrice: real("private_double_room_price"),
  privateTripleRoomPrice: real("private_triple_room_price"),
  madinahVisitPrice: real("madinah_visit_price"),
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
});

export const tripCityOptions = sqliteTable("trip_city_options", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  tripId: integer("trip_id").notNull().references(() => trips.id, { onDelete: "cascade" }),
  cityName: text("city_name").notNull(),
  gatheringLocationUrl: text("gathering_location_url"),
  price: real("price").notNull(),
});

export const tripFeatures = sqliteTable("trip_features", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  tripId: integer("trip_id").notNull().references(() => trips.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  icon: text("icon"),
});

export const bookings = sqliteTable("bookings", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  tripId: integer("trip_id").notNull().references(() => trips.id),
  customerName: text("customer_name").notNull(),
  nationalId: text("national_id").notNull(),
  nationality: text("nationality"),
  phone: text("phone").notNull(),
  gender: text("gender").notNull().default('male'), // male, female
  familyStatus: text("family_status").notNull().default('single'), // single, family
  passengersCount: integer("passengers_count").notNull(),
  adultsCount: integer("adults_count").notNull().default(1),
  childrenCount: integer("children_count").notNull().default(0),
  infantsCount: integer("infants_count").notNull().default(0),
  childrenAges: text("children_ages"),
  additionalPassengers: text("additional_passengers"),
  departureCity: text("departure_city"),
  roomType: text("room_type").notNull().default('shared'),
  madinahVisit: integer("madinah_visit").notNull().default(0),
  status: text("status").notNull().default('pending'),
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
});

export const contacts = sqliteTable("contacts", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  fullName: text("full_name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  subject: text("subject").notNull(),
  message: text("message").notNull(),
  isRead: integer("is_read").notNull().default(0),
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
});

export const companyInfo = sqliteTable("company_info", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  phone1: text("phone1").notNull(),
  phone2: text("phone2"),
  email1: text("email1").notNull(),
  email2: text("email2"),
  address: text("address").notNull(),
  city: text("city").notNull(),
  workHoursWeekdays: text("work_hours_weekdays").notNull(),
  workHoursFriday: text("work_hours_friday"),
  mapUrl: text("map_url"),
  whatsapp: text("whatsapp"),
  aboutUs: text("about_us"),
  aboutImage: text("about_image"),
  whyChooseUsImage: text("why_choose_us_image"),
});

export const departureCities = sqliteTable("departure_cities", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull().unique(),
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
});

export const fleet = sqliteTable("fleet", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  type: text("type").notNull(),
  description: text("description").notNull(),
  features: text("features"), // JSON string for arrays
  images: text("images"), // JSON string for arrays
  videoUrl: text("video_url"),
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
});

export const hotels = sqliteTable("hotels", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  city: text("city").notNull(),
  description: text("description").notNull(),
  stars: integer("stars").notNull().default(3),
  distanceToHaram: text("distance_to_haram"),
  features: text("features", { mode: "json" }).$type<string[]>(),
  images: text("images", { mode: "json" }).$type<string[]>(),
  locationUrl: text("location_url"),
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
});

export const gallery = sqliteTable("gallery", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  type: text("type").notNull(),
  url: text("url").notNull(),
  thumbnail: text("thumbnail"),
  tripName: text("trip_name"),
  date: text("date"),
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
});

export const heroSections = sqliteTable("hero_sections", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  page: text("page").notNull().default("home"),
  title: text("title").notNull(),
  subtitle: text("subtitle").notNull(),
  backgroundImage: text("background_image"),
  primaryButtonText: text("primary_button_text"),
  primaryButtonLink: text("primary_button_link"),
  secondaryButtonText: text("secondary_button_text"),
  secondaryButtonLink: text("secondary_button_link"),
  isActive: integer("is_active").notNull().default(1),
  order: integer("order").notNull().default(0),
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
});

export const services = sqliteTable("services", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  description: text("description").notNull(),
  icon: text("icon").notNull(),
  order: integer("order").notNull().default(0),
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
});

export const whyChooseUs = sqliteTable("why_choose_us", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  description: text("description").notNull(),
  icon: text("icon").notNull(),
  order: integer("order").notNull().default(0),
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
});

export const partners = sqliteTable("partners", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  description: text("description").notNull(),
  image: text("image").notNull(),
  type: text("type").notNull(),
  order: integer("order").notNull().default(0),
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
});

export const testimonials = sqliteTable("testimonials", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  role: text("role").notNull(),
  content: text("content").notNull(),
  rating: integer("rating").notNull().default(5),
  image: text("image").notNull(),
  order: integer("order").notNull().default(0),
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
});

export const blogCategories = sqliteTable("blog_categories", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  isActive: integer("is_active").notNull().default(1),
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
});

export const blogPosts = sqliteTable("blog_posts", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  content: text("content").notNull(),
  summary: text("summary"),
  coverImage: text("cover_image"),
  categoryId: integer("category_id").references(() => blogCategories.id),
  authorName: text("author_name"),
  isPublished: integer("is_published").notNull().default(0),
  publishedAt: text("published_at"),
  pdfUrl: text("pdf_url"),
  videoUrl: text("video_url"),
  views: integer("views").default(0),
  metaTitle: text("meta_title"),
  metaDescription: text("meta_description"),
  keywords: text("keywords"), // Comma separated
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
  role: true,
});

export const insertSiteSettingSchema = createInsertSchema(siteSettings);
export const insertPageSchema = createInsertSchema(pages).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export const insertMenuItemSchema = createInsertSchema(menuItems).omit({
  id: true,
  createdAt: true,
});

export const insertTripSchema = createInsertSchema(trips).omit({
  id: true,
  createdAt: true,
});

export const insertBookingSchema = createInsertSchema(bookings).omit({
  id: true,
  createdAt: true,
  status: true,
});

export const insertContactSchema = createInsertSchema(contacts).omit({
  id: true,
  createdAt: true,
  isRead: true,
});

export const insertCompanyInfoSchema = createInsertSchema(companyInfo).omit({
  id: true,
});

export const insertTripFeatureSchema = createInsertSchema(tripFeatures).omit({
  id: true,
});

export const insertTripCityOptionSchema = createInsertSchema(tripCityOptions).omit({
  id: true,
});

export const insertDepartureCitySchema = createInsertSchema(departureCities).omit({
  id: true,
  createdAt: true,
});

export const insertFleetSchema = createInsertSchema(fleet).omit({
  id: true,
  createdAt: true,
});

export const insertHotelSchema = createInsertSchema(hotels).omit({
  id: true,
  createdAt: true,
});

export const insertGallerySchema = createInsertSchema(gallery).omit({
  id: true,
  createdAt: true,
});

export const insertHeroSectionSchema = createInsertSchema(heroSections).omit({
  id: true,
  createdAt: true,
});

export const insertServiceSchema = createInsertSchema(services).omit({
  id: true,
  createdAt: true,
});

export const insertWhyChooseUsSchema = createInsertSchema(whyChooseUs).omit({
  id: true,
  createdAt: true,
});

export const insertPartnerSchema = createInsertSchema(partners).omit({
  id: true,
  createdAt: true,
});

export const insertTestimonialSchema = createInsertSchema(testimonials).omit({
  id: true,
  createdAt: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type SiteSetting = typeof siteSettings.$inferSelect;
export type InsertSiteSetting = z.infer<typeof insertSiteSettingSchema>;

export type Page = typeof pages.$inferSelect;
export type InsertPage = z.infer<typeof insertPageSchema>;

export type MenuItem = typeof menuItems.$inferSelect;
export type InsertMenuItem = z.infer<typeof insertMenuItemSchema>;

export type Trip = typeof trips.$inferSelect;
export type InsertTrip = z.infer<typeof insertTripSchema>;

export type Booking = typeof bookings.$inferSelect;
export type InsertBooking = z.infer<typeof insertBookingSchema>;

export type Contact = typeof contacts.$inferSelect;
export type InsertContact = z.infer<typeof insertContactSchema>;

export type TripFeature = typeof tripFeatures.$inferSelect;
export type InsertTripFeature = z.infer<typeof insertTripFeatureSchema>;

export type TripCityOption = typeof tripCityOptions.$inferSelect;
export type InsertTripCityOption = z.infer<typeof insertTripCityOptionSchema>;

export type DepartureCity = typeof departureCities.$inferSelect;
export type InsertDepartureCity = z.infer<typeof insertDepartureCitySchema>;

export type Fleet = typeof fleet.$inferSelect;
export type InsertFleet = z.infer<typeof insertFleetSchema>;

export type Hotel = typeof hotels.$inferSelect;
export type InsertHotel = z.infer<typeof insertHotelSchema>;

export type Gallery = typeof gallery.$inferSelect;
export type InsertGallery = z.infer<typeof insertGallerySchema>;

export type HeroSection = typeof heroSections.$inferSelect;
export type InsertHeroSection = z.infer<typeof insertHeroSectionSchema>;

export type CompanyInfo = typeof companyInfo.$inferSelect;
export type InsertCompanyInfo = z.infer<typeof insertCompanyInfoSchema>;

export type Service = typeof services.$inferSelect;
export type InsertService = z.infer<typeof insertServiceSchema>;

export type WhyChooseUs = typeof whyChooseUs.$inferSelect;
export type InsertWhyChooseUs = z.infer<typeof insertWhyChooseUsSchema>;

export type Partner = typeof partners.$inferSelect;
export type InsertPartner = z.infer<typeof insertPartnerSchema>;

export type Testimonial = typeof testimonials.$inferSelect;
export type InsertTestimonial = z.infer<typeof insertTestimonialSchema>;

export const insertBlogCategorySchema = createInsertSchema(blogCategories).omit({
  id: true,
  createdAt: true,
});

export const insertBlogPostSchema = createInsertSchema(blogPosts).omit({
  id: true,
  createdAt: true,
  views: true,
});

export type BlogCategory = typeof blogCategories.$inferSelect;
export type InsertBlogCategory = z.infer<typeof insertBlogCategorySchema>;

export type BlogPost = typeof blogPosts.$inferSelect;
export type InsertBlogPost = z.infer<typeof insertBlogPostSchema>;

// ============================================
// نظام إدارة المناديب - Delegate Management System
// ============================================

// جدول المناديب
export const delegates = sqliteTable("delegates", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  fullName: text("full_name").notNull(),
  nationalId: text("national_id").notNull(),
  phone: text("phone").notNull(),
  branch: text("branch").notNull(),
  commissionAmount: real("commission_amount").notNull().default(100), // العمولة الثابتة بالريال لكل معتمر
  status: text("status").notNull().default("active"), // active, inactive
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text("updated_at").default(sql`CURRENT_TIMESTAMP`),
});

// جدول المعتمرين
export const pilgrims = sqliteTable("pilgrims", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  delegateId: integer("delegate_id").notNull().references(() => delegates.id, { onDelete: "cascade" }),
  fullName: text("full_name").notNull(),
  nationalId: text("national_id").notNull(),
  passportNumber: text("passport_number"),
  nationality: text("nationality").notNull(),
  phone: text("phone").notNull(),
  email: text("email"),
  gender: text("gender").notNull().default("male"), // male, female
  birthDate: text("birth_date"),
  packageType: text("package_type").notNull(), // economy, standard, vip
  packagePrice: real("package_price").notNull(),
  departureCity: text("departure_city").notNull(),
  travelDate: text("travel_date").notNull(),
  returnDate: text("return_date"),
  hotelName: text("hotel_name"),
  roomType: text("room_type"), // single, double, triple, quad
  status: text("status").notNull().default("pending"), // confirmed, pending, cancelled
  statusReason: text("status_reason"), // سبب الإلغاء أو التعليق
  notes: text("notes"),
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text("updated_at").default(sql`CURRENT_TIMESTAMP`),
});

// سجل تعديلات الحالة
export const statusLogs = sqliteTable("status_logs", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  pilgrimId: integer("pilgrim_id").notNull().references(() => pilgrims.id, { onDelete: "cascade" }),
  oldStatus: text("old_status").notNull(),
  newStatus: text("new_status").notNull(),
  reason: text("reason"),
  changedBy: text("changed_by").notNull().references(() => users.id),
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
});

// إشعارات المناديب
export const delegateNotifications = sqliteTable("delegate_notifications", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  delegateId: integer("delegate_id").notNull().references(() => delegates.id, { onDelete: "cascade" }),
  type: text("type").notNull(), // new_pilgrim, status_change, payment
  title: text("title").notNull(),
  message: text("message").notNull(),
  isRead: integer("is_read").notNull().default(0),
  relatedId: integer("related_id"), // معرف العنصر المرتبط (معتمر أو دفعة)
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
});

// مدفوعات المناديب
export const delegatePayments = sqliteTable("delegate_payments", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  delegateId: integer("delegate_id").notNull().references(() => delegates.id, { onDelete: "cascade" }),
  amount: real("amount").notNull(),
  type: text("type").notNull(), // commission, payment, deduction
  description: text("description"),
  createdBy: text("created_by").notNull().references(() => users.id),
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
});

// Insert Schemas
export const insertDelegateSchema = createInsertSchema(delegates).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPilgrimSchema = createInsertSchema(pilgrims).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  status: true,
  statusReason: true,
});

export const insertStatusLogSchema = createInsertSchema(statusLogs).omit({
  id: true,
  createdAt: true,
});

export const insertDelegateNotificationSchema = createInsertSchema(delegateNotifications).omit({
  id: true,
  createdAt: true,
  isRead: true,
});

export const insertDelegatePaymentSchema = createInsertSchema(delegatePayments).omit({
  id: true,
  createdAt: true,
});

// Types
export type Delegate = typeof delegates.$inferSelect;
export type InsertDelegate = z.infer<typeof insertDelegateSchema>;

export type Pilgrim = typeof pilgrims.$inferSelect;
export type InsertPilgrim = z.infer<typeof insertPilgrimSchema>;

export type StatusLog = typeof statusLogs.$inferSelect;
export type InsertStatusLog = z.infer<typeof insertStatusLogSchema>;

export type DelegateNotification = typeof delegateNotifications.$inferSelect;
export type InsertDelegateNotification = z.infer<typeof insertDelegateNotificationSchema>;

export type DelegatePayment = typeof delegatePayments.$inferSelect;
export type InsertDelegatePayment = z.infer<typeof insertDelegatePaymentSchema>;

// ============================================
// نظام إدارة حركة الباصات وتأجيرها
// ============================================

// شركات النقل
export const transportCompanies = sqliteTable("transport_companies", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  contractNumber: text("contract_number"),
  phone: text("phone"),
  email: text("email"),
  address: text("address"),
  status: text("status").notNull().default("active"), // active, inactive
  notes: text("notes"),
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text("updated_at").default(sql`CURRENT_TIMESTAMP`),
});

// الباصات
export const buses = sqliteTable("buses", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  companyId: integer("company_id").references(() => transportCompanies.id, { onDelete: "set null" }),
  busNumber: text("bus_number").notNull(),
  plateNumber: text("plate_number").notNull(),
  seatsCount: integer("seats_count").notNull(),
  status: text("status").notNull().default("available"), // available, in_use, out_of_service
  model: text("model"),
  year: integer("year"),
  notes: text("notes"),
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text("updated_at").default(sql`CURRENT_TIMESTAMP`),
});

// السائقين
export const drivers = sqliteTable("drivers", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  fullName: text("full_name").notNull(),
  nationalId: text("national_id").notNull(),
  phone: text("phone").notNull(),
  residencyExpiry: text("residency_expiry"),
  licenseExpiry: text("license_expiry"),
  companyId: integer("company_id").references(() => transportCompanies.id, { onDelete: "set null" }),
  status: text("status").notNull().default("active"), // active, inactive
  notes: text("notes"),
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text("updated_at").default(sql`CURRENT_TIMESTAMP`),
});

// تعيين السائقين للباصات
export const busDriverAssignments = sqliteTable("bus_driver_assignments", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  busId: integer("bus_id").notNull().references(() => buses.id, { onDelete: "cascade" }),
  primaryDriverId: integer("primary_driver_id").references(() => drivers.id, { onDelete: "set null" }),
  backupDriverId: integer("backup_driver_id").references(() => drivers.id, { onDelete: "set null" }),
  assignedAt: text("assigned_at").default(sql`CURRENT_TIMESTAMP`),
  status: text("status").notNull().default("active"), // active, ended
});

// رحلات الباصات
export const busTrips = sqliteTable("bus_trips", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  busId: integer("bus_id").notNull().references(() => buses.id, { onDelete: "cascade" }),
  primaryDriverId: integer("primary_driver_id").references(() => drivers.id, { onDelete: "set null" }),
  backupDriverId: integer("backup_driver_id").references(() => drivers.id, { onDelete: "set null" }),
  tripId: integer("trip_id").references(() => trips.id, { onDelete: "set null" }), // ربط برحلة المعتمرين
  departureDate: text("departure_date").notNull(),
  departureTime: text("departure_time"),
  arrivalDate: text("arrival_date"),
  arrivalTime: text("arrival_time"),
  fromLocation: text("from_location").notNull(),
  toLocation: text("to_location").notNull(),
  pilgrimsCount: integer("pilgrims_count").default(0),
  status: text("status").notNull().default("scheduled"), // scheduled, departed, completed, cancelled
  notes: text("notes"),
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text("updated_at").default(sql`CURRENT_TIMESTAMP`),
});

// عقود التأجير
export const busRentals = sqliteTable("bus_rentals", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  busTripId: integer("bus_trip_id").references(() => busTrips.id, { onDelete: "set null" }),
  busId: integer("bus_id").notNull().references(() => buses.id, { onDelete: "cascade" }),
  companyId: integer("company_id").references(() => transportCompanies.id, { onDelete: "set null" }),
  contractNumber: text("contract_number"),
  rentalAmount: real("rental_amount").notNull(),
  receivedBy: text("received_by"),
  paymentStatus: text("payment_status").notNull().default("unpaid"), // paid, unpaid, partial
  paidAmount: real("paid_amount").default(0),
  paymentMethod: text("payment_method"), // cash, transfer, check
  dueDate: text("due_date"),
  notes: text("notes"),
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text("updated_at").default(sql`CURRENT_TIMESTAMP`),
});

// سجل التدقيق
export const busAuditLogs = sqliteTable("bus_audit_logs", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  entityType: text("entity_type").notNull(), // bus, driver, trip, rental, company, assignment
  entityId: integer("entity_id").notNull(),
  action: text("action").notNull(), // create, update, delete, status_change, driver_change
  oldValue: text("old_value"), // JSON
  newValue: text("new_value"), // JSON
  reason: text("reason"),
  userId: text("user_id").references(() => users.id),
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
});

// Insert Schemas for Bus System
export const insertTransportCompanySchema = createInsertSchema(transportCompanies).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertBusSchema = createInsertSchema(buses).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertDriverSchema = createInsertSchema(drivers).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertBusDriverAssignmentSchema = createInsertSchema(busDriverAssignments).omit({
  id: true,
  assignedAt: true,
});

export const insertBusTripSchema = createInsertSchema(busTrips).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertBusRentalSchema = createInsertSchema(busRentals).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertBusAuditLogSchema = createInsertSchema(busAuditLogs).omit({
  id: true,
  createdAt: true,
});

// Types for Bus System
export type TransportCompany = typeof transportCompanies.$inferSelect;
export type InsertTransportCompany = z.infer<typeof insertTransportCompanySchema>;

export type Bus = typeof buses.$inferSelect;
export type InsertBus = z.infer<typeof insertBusSchema>;

export type Driver = typeof drivers.$inferSelect;
export type InsertDriver = z.infer<typeof insertDriverSchema>;

export type BusDriverAssignment = typeof busDriverAssignments.$inferSelect;
export type InsertBusDriverAssignment = z.infer<typeof insertBusDriverAssignmentSchema>;

export type BusTrip = typeof busTrips.$inferSelect;
export type InsertBusTrip = z.infer<typeof insertBusTripSchema>;

export type BusRental = typeof busRentals.$inferSelect;
export type InsertBusRental = z.infer<typeof insertBusRentalSchema>;

export type BusAuditLog = typeof busAuditLogs.$inferSelect;
export type InsertBusAuditLog = z.infer<typeof insertBusAuditLogSchema>;
