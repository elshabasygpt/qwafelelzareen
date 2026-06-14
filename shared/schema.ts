import { sql } from "drizzle-orm";
import { mysqlTable, varchar, int, text, double, timestamp, boolean } from "drizzle-orm/mysql-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = mysqlTable("users", {
    id: varchar("id", { length: 36 }).primaryKey().default(sql`(UUID())`),
    username: varchar("username", { length: 255 }).notNull().unique(),
    password: varchar("password", { length: 255 }).notNull(),
    role: varchar("role", { length: 50 }).notNull().default("admin"),
});

export const siteSettings = mysqlTable("site_settings", {
    id: int("id").primaryKey().autoincrement(),
    key: varchar("key", { length: 255 }).notNull().unique(),
    value: text("value").notNull(),
    type: varchar("type", { length: 50 }).notNull().default("text"),
    group: varchar("group", { length: 50 }).notNull().default("general"),
    label: varchar("label", { length: 255 }).notNull(),
    description: text("description"),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow(),
});

export const pages = mysqlTable("pages", {
    id: int("id").primaryKey().autoincrement(),
    slug: varchar("slug", { length: 255 }).notNull().unique(),
    title: varchar("title", { length: 255 }).notNull(),
    content: text("content").notNull(),
    isPublished: boolean("is_published").notNull().default(false),
    metaTitle: varchar("meta_title", { length: 255 }),
    metaDescription: text("meta_description"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow(),
});

export const menuItems = mysqlTable("menu_items", {
    id: int("id").primaryKey().autoincrement(),
    label: varchar("label", { length: 255 }).notNull(),
    url: varchar("url", { length: 500 }).notNull(),
    location: varchar("location", { length: 50 }).notNull(),
    order: int("order").notNull().default(0),
    parentId: int("parent_id").references((): any => menuItems.id),
    isVisible: boolean("is_visible").notNull().default(true),
    createdAt: timestamp("created_at").defaultNow(),
});

export const trips = mysqlTable("trips", {
    id: int("id").primaryKey().autoincrement(),
    title: varchar("title", { length: 255 }).notNull(),
    departureDate: varchar("departure_date", { length: 50 }).notNull(),
    returnDate: varchar("return_date", { length: 50 }).notNull(),
    departureCity: varchar("departure_city", { length: 255 }).notNull(),
    hotelName: varchar("hotel_name", { length: 255 }).notNull(),
    price: double("price").notNull(),
    capacity: int("capacity").notNull(),
    image: varchar("image", { length: 500 }).notNull(),
    secondaryImage: varchar("secondary_image", { length: 500 }),
    daysCount: int("days_count").notNull().default(3),
    gatheringLocationUrl: varchar("gathering_location_url", { length: 500 }),
    hotelLocationUrl: varchar("hotel_location_url", { length: 500 }),
    showPrice: boolean("show_price").notNull().default(true),
    privateSingleRoomPrice: double("private_single_room_price"),
    privateDoubleRoomPrice: double("private_double_room_price"),
    privateTripleRoomPrice: double("private_triple_room_price"),
    madinahVisitPrice: double("madinah_visit_price"),
    createdAt: timestamp("created_at").defaultNow(),
});

export const tripCityOptions = mysqlTable("trip_city_options", {
    id: int("id").primaryKey().autoincrement(),
    tripId: int("trip_id").notNull().references(() => trips.id, { onDelete: "cascade" }),
    cityName: varchar("city_name", { length: 255 }).notNull(),
    gatheringLocationUrl: varchar("gathering_location_url", { length: 500 }),
    price: double("price").notNull(),
});

export const tripFeatures = mysqlTable("trip_features", {
    id: int("id").primaryKey().autoincrement(),
    tripId: int("trip_id").notNull().references(() => trips.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 255 }).notNull(),
    icon: varchar("icon", { length: 100 }),
});

export const bookings = mysqlTable("bookings", {
    id: int("id").primaryKey().autoincrement(),
    tripId: int("trip_id").notNull().references(() => trips.id),
    customerName: varchar("customer_name", { length: 255 }).notNull(),
    nationalId: varchar("national_id", { length: 50 }).notNull(),
    nationality: varchar("nationality", { length: 100 }),
    phone: varchar("phone", { length: 50 }).notNull(),
    gender: varchar("gender", { length: 20 }).notNull().default("male"),
    familyStatus: varchar("family_status", { length: 20 }).notNull().default("single"),
    passengersCount: int("passengers_count").notNull(),
    adultsCount: int("adults_count").notNull().default(1),
    childrenCount: int("children_count").notNull().default(0),
    infantsCount: int("infants_count").notNull().default(0),
    childrenAges: text("children_ages"),
    additionalPassengers: text("additional_passengers"),
    departureCity: varchar("departure_city", { length: 255 }),
    roomType: varchar("room_type", { length: 50 }).notNull().default("shared"),
    madinahVisit: boolean("madinah_visit").notNull().default(false),
    status: varchar("status", { length: 50 }).notNull().default("pending"),
    createdAt: timestamp("created_at").defaultNow(),
});

export const contacts = mysqlTable("contacts", {
    id: int("id").primaryKey().autoincrement(),
    fullName: varchar("full_name", { length: 255 }).notNull(),
    email: varchar("email", { length: 255 }).notNull(),
    phone: varchar("phone", { length: 50 }).notNull(),
    subject: varchar("subject", { length: 255 }).notNull(),
    message: text("message").notNull(),
    isRead: boolean("is_read").notNull().default(false),
    createdAt: timestamp("created_at").defaultNow(),
});

export const companyInfo = mysqlTable("company_info", {
    id: int("id").primaryKey().autoincrement(),
    phone1: varchar("phone1", { length: 50 }).notNull(),
    phone2: varchar("phone2", { length: 50 }),
    email1: varchar("email1", { length: 255 }).notNull(),
    email2: varchar("email2", { length: 255 }),
    address: text("address").notNull(),
    city: varchar("city", { length: 100 }).notNull(),
    workHoursWeekdays: varchar("work_hours_weekdays", { length: 100 }).notNull(),
    workHoursFriday: varchar("work_hours_friday", { length: 100 }),
    mapUrl: varchar("map_url", { length: 500 }),
    whatsapp: varchar("whatsapp", { length: 50 }),
    aboutUs: text("about_us"),
    aboutImage: varchar("about_image", { length: 500 }),
    whyChooseUsImage: varchar("why_choose_us_image", { length: 500 }),
});

export const departureCities = mysqlTable("departure_cities", {
    id: int("id").primaryKey().autoincrement(),
    name: varchar("name", { length: 255 }).notNull().unique(),
    createdAt: timestamp("created_at").defaultNow(),
});

export const fleet = mysqlTable("fleet", {
    id: int("id").primaryKey().autoincrement(),
    name: varchar("name", { length: 255 }).notNull(),
    type: varchar("type", { length: 100 }).notNull(),
    description: text("description").notNull(),
    features: text("features"),
    images: text("images"),
    videoUrl: varchar("video_url", { length: 500 }),
    createdAt: timestamp("created_at").defaultNow(),
});

export const hotels = mysqlTable("hotels", {
    id: int("id").primaryKey().autoincrement(),
    name: varchar("name", { length: 255 }).notNull(),
    city: varchar("city", { length: 100 }).notNull(),
    description: text("description").notNull(),
    stars: int("stars").notNull().default(3),
    distanceToHaram: varchar("distance_to_haram", { length: 100 }),
    features: text("features"),
    images: text("images"),
    locationUrl: varchar("location_url", { length: 500 }),
    createdAt: timestamp("created_at").defaultNow(),
});

export const gallery = mysqlTable("gallery", {
    id: int("id").primaryKey().autoincrement(),
    title: varchar("title", { length: 255 }).notNull(),
    type: varchar("type", { length: 50 }).notNull(),
    url: varchar("url", { length: 500 }).notNull(),
    thumbnail: varchar("thumbnail", { length: 500 }),
    tripName: varchar("trip_name", { length: 255 }),
    date: varchar("date", { length: 50 }),
    createdAt: timestamp("created_at").defaultNow(),
});

export const heroSections = mysqlTable("hero_sections", {
    id: int("id").primaryKey().autoincrement(),
    page: varchar("page", { length: 50 }).notNull().default("home"),
    title: varchar("title", { length: 255 }).notNull(),
    subtitle: text("subtitle").notNull(),
    backgroundImage: varchar("background_image", { length: 500 }),
    primaryButtonText: varchar("primary_button_text", { length: 100 }),
    primaryButtonLink: varchar("primary_button_link", { length: 500 }),
    secondaryButtonText: varchar("secondary_button_text", { length: 100 }),
    secondaryButtonLink: varchar("secondary_button_link", { length: 500 }),
    isActive: boolean("is_active").notNull().default(true),
    order: int("order").notNull().default(0),
    createdAt: timestamp("created_at").defaultNow(),
});

export const services = mysqlTable("services", {
    id: int("id").primaryKey().autoincrement(),
    title: varchar("title", { length: 255 }).notNull(),
    description: text("description").notNull(),
    icon: varchar("icon", { length: 100 }).notNull(),
    order: int("order").notNull().default(0),
    createdAt: timestamp("created_at").defaultNow(),
});

export const whyChooseUs = mysqlTable("why_choose_us", {
    id: int("id").primaryKey().autoincrement(),
    title: varchar("title", { length: 255 }).notNull(),
    description: text("description").notNull(),
    icon: varchar("icon", { length: 100 }).notNull(),
    order: int("order").notNull().default(0),
    createdAt: timestamp("created_at").defaultNow(),
});

export const partners = mysqlTable("partners", {
    id: int("id").primaryKey().autoincrement(),
    name: varchar("name", { length: 255 }).notNull(),
    description: text("description").notNull(),
    image: varchar("image", { length: 500 }).notNull(),
    type: varchar("type", { length: 100 }).notNull(),
    order: int("order").notNull().default(0),
    createdAt: timestamp("created_at").defaultNow(),
});

export const testimonials = mysqlTable("testimonials", {
    id: int("id").primaryKey().autoincrement(),
    name: varchar("name", { length: 255 }).notNull(),
    role: varchar("role", { length: 100 }).notNull(),
    content: text("content").notNull(),
    rating: int("rating").notNull().default(5),
    image: varchar("image", { length: 500 }).notNull(),
    order: int("order").notNull().default(0),
    createdAt: timestamp("created_at").defaultNow(),
});

export const blogCategories = mysqlTable("blog_categories", {
    id: int("id").primaryKey().autoincrement(),
    name: varchar("name", { length: 255 }).notNull(),
    slug: varchar("slug", { length: 255 }).notNull().unique(),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at").defaultNow(),
});

export const blogPosts = mysqlTable("blog_posts", {
    id: int("id").primaryKey().autoincrement(),
    title: varchar("title", { length: 255 }).notNull(),
    slug: varchar("slug", { length: 255 }).notNull().unique(),
    content: text("content").notNull(),
    summary: text("summary"),
    coverImage: varchar("cover_image", { length: 500 }),
    categoryId: int("category_id").references(() => blogCategories.id),
    authorName: varchar("author_name", { length: 255 }),
    isPublished: boolean("is_published").notNull().default(false),
    publishedAt: timestamp("published_at"),
    pdfUrl: varchar("pdf_url", { length: 500 }),
    videoUrl: varchar("video_url", { length: 500 }),
    views: int("views").default(0),
    metaTitle: varchar("meta_title", { length: 255 }),
    metaDescription: text("meta_description"),
    keywords: text("keywords"),
    createdAt: timestamp("created_at").defaultNow(),
});

// ============================================
// نظام إدارة المناديب - Delegate Management System
// ============================================

export const delegates = mysqlTable("delegates", {
    id: int("id").primaryKey().autoincrement(),
    userId: varchar("user_id", { length: 36 }).notNull().references(() => users.id, { onDelete: "cascade" }),
    fullName: varchar("full_name", { length: 255 }).notNull(),
    nationalId: varchar("national_id", { length: 50 }).notNull(),
    phone: varchar("phone", { length: 50 }).notNull(),
    branch: varchar("branch", { length: 255 }).notNull(),
    commissionAmount: double("commission_amount").notNull().default(100),
    status: varchar("status", { length: 20 }).notNull().default("active"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow(),
});

export const pilgrims = mysqlTable("pilgrims", {
    id: int("id").primaryKey().autoincrement(),
    delegateId: int("delegate_id").notNull().references(() => delegates.id, { onDelete: "cascade" }),
    fullName: varchar("full_name", { length: 255 }).notNull(),
    nationalId: varchar("national_id", { length: 50 }).notNull(),
    passportNumber: varchar("passport_number", { length: 50 }),
    nationality: varchar("nationality", { length: 100 }).notNull(),
    phone: varchar("phone", { length: 50 }).notNull(),
    email: varchar("email", { length: 255 }),
    gender: varchar("gender", { length: 20 }).notNull().default("male"),
    birthDate: varchar("birth_date", { length: 50 }),
    packageType: varchar("package_type", { length: 50 }).notNull(),
    packagePrice: double("package_price").notNull(),
    departureCity: varchar("departure_city", { length: 255 }).notNull(),
    travelDate: varchar("travel_date", { length: 50 }).notNull(),
    returnDate: varchar("return_date", { length: 50 }),
    hotelName: varchar("hotel_name", { length: 255 }),
    roomType: varchar("room_type", { length: 50 }),
    status: varchar("status", { length: 20 }).notNull().default("pending"),
    statusReason: text("status_reason"),
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow(),
});

export const statusLogs = mysqlTable("status_logs", {
    id: int("id").primaryKey().autoincrement(),
    pilgrimId: int("pilgrim_id").notNull().references(() => pilgrims.id, { onDelete: "cascade" }),
    oldStatus: varchar("old_status", { length: 50 }).notNull(),
    newStatus: varchar("new_status", { length: 50 }).notNull(),
    reason: text("reason"),
    changedBy: varchar("changed_by", { length: 36 }).notNull().references(() => users.id),
    createdAt: timestamp("created_at").defaultNow(),
});

export const delegateNotifications = mysqlTable("delegate_notifications", {
    id: int("id").primaryKey().autoincrement(),
    delegateId: int("delegate_id").notNull().references(() => delegates.id, { onDelete: "cascade" }),
    type: varchar("type", { length: 50 }).notNull(),
    title: varchar("title", { length: 255 }).notNull(),
    message: text("message").notNull(),
    isRead: boolean("is_read").notNull().default(false),
    relatedId: int("related_id"),
    createdAt: timestamp("created_at").defaultNow(),
});

export const delegatePayments = mysqlTable("delegate_payments", {
    id: int("id").primaryKey().autoincrement(),
    delegateId: int("delegate_id").notNull().references(() => delegates.id, { onDelete: "cascade" }),
    amount: double("amount").notNull(),
    type: varchar("type", { length: 50 }).notNull(),
    description: text("description"),
    createdBy: varchar("created_by", { length: 36 }).notNull().references(() => users.id),
    createdAt: timestamp("created_at").defaultNow(),
});

// ============================================
// نظام إدارة حركة الباصات وتأجيرها
// ============================================

export const transportCompanies = mysqlTable("transport_companies", {
    id: int("id").primaryKey().autoincrement(),
    name: varchar("name", { length: 255 }).notNull(),
    contractNumber: varchar("contract_number", { length: 100 }),
    phone: varchar("phone", { length: 50 }),
    email: varchar("email", { length: 255 }),
    address: text("address"),
    status: varchar("status", { length: 20 }).notNull().default("active"),
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow(),
});

export const buses = mysqlTable("buses", {
    id: int("id").primaryKey().autoincrement(),
    companyId: int("company_id").references(() => transportCompanies.id, { onDelete: "set null" }),
    busNumber: varchar("bus_number", { length: 50 }).notNull(),
    plateNumber: varchar("plate_number", { length: 50 }).notNull(),
    seatsCount: int("seats_count").notNull(),
    status: varchar("status", { length: 20 }).notNull().default("available"),
    model: varchar("model", { length: 100 }),
    year: int("year"),
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow(),
});

export const drivers = mysqlTable("drivers", {
    id: int("id").primaryKey().autoincrement(),
    fullName: varchar("full_name", { length: 255 }).notNull(),
    nationalId: varchar("national_id", { length: 50 }).notNull(),
    phone: varchar("phone", { length: 50 }).notNull(),
    // Login credentials
    username: varchar("username", { length: 100 }),
    password: varchar("password", { length: 255 }),
    languagePreference: varchar("language_preference", { length: 10 }).default("ar"),
    // Other fields
    residencyExpiry: varchar("residency_expiry", { length: 50 }),
    licenseExpiry: varchar("license_expiry", { length: 50 }),
    companyId: int("company_id").references(() => transportCompanies.id, { onDelete: "set null" }),
    status: varchar("status", { length: 20 }).notNull().default("active"),
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow(),
});

// ============================================
// نظام نقاط التجمع وسجل حركة المعتمرين
// ============================================

// نقاط التجمع
export const collectionPoints = mysqlTable("collection_points", {
    id: int("id").primaryKey().autoincrement(),
    tripId: int("trip_id").notNull().references(() => trips.id, { onDelete: "cascade" }),
    busTripId: int("bus_trip_id").references(() => busTrips.id, { onDelete: "set null" }),
    name: varchar("name", { length: 255 }).notNull(),
    locationUrl: varchar("location_url", { length: 500 }),
    latitude: double("latitude"),
    longitude: double("longitude"),
    expectedTime: varchar("expected_time", { length: 50 }),
    orderIndex: int("order_index").notNull().default(0),
    expectedPassengers: int("expected_passengers").default(0),
    status: varchar("status", { length: 20 }).notNull().default("pending"),
    createdAt: timestamp("created_at").defaultNow(),
});

// ربط المعتمرين بنقاط التجمع
export const pilgrimCollectionPoints = mysqlTable("pilgrim_collection_points", {
    id: int("id").primaryKey().autoincrement(),
    pilgrimId: int("pilgrim_id").notNull().references(() => pilgrims.id, { onDelete: "cascade" }),
    collectionPointId: int("collection_point_id").notNull().references(() => collectionPoints.id, { onDelete: "cascade" }),
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow(),
});

// سجل صعود المعتمرين
export const boardingLogs = mysqlTable("boarding_logs", {
    id: int("id").primaryKey().autoincrement(),
    pilgrimId: int("pilgrim_id").notNull().references(() => pilgrims.id, { onDelete: "cascade" }),
    tripId: int("trip_id").notNull().references(() => trips.id, { onDelete: "cascade" }),
    busTripId: int("bus_trip_id").references(() => busTrips.id, { onDelete: "set null" }),
    busId: int("bus_id").references(() => buses.id, { onDelete: "set null" }),
    driverId: int("driver_id").references(() => drivers.id, { onDelete: "set null" }),
    collectionPointId: int("collection_point_id").references(() => collectionPoints.id, { onDelete: "set null" }),
    boardingTime: timestamp("boarding_time").defaultNow(),
    gpsLatitude: double("gps_latitude"),
    gpsLongitude: double("gps_longitude"),
    status: varchar("status", { length: 20 }).notNull().default("boarded"),
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow(),
});

// بلاغات السائقين
export const driverAlerts = mysqlTable("driver_alerts", {
    id: int("id").primaryKey().autoincrement(),
    driverId: int("driver_id").notNull().references(() => drivers.id, { onDelete: "cascade" }),
    tripId: int("trip_id").references(() => trips.id, { onDelete: "set null" }),
    busTripId: int("bus_trip_id").references(() => busTrips.id, { onDelete: "set null" }),
    pilgrimId: int("pilgrim_id").references(() => pilgrims.id, { onDelete: "set null" }),
    alertType: varchar("alert_type", { length: 50 }).notNull(),
    description: text("description").notNull(),
    status: varchar("status", { length: 20 }).notNull().default("pending"),
    rejectionReason: text("rejection_reason"),
    resolvedBy: varchar("resolved_by", { length: 36 }).references(() => users.id),
    resolvedAt: timestamp("resolved_at"),
    createdAt: timestamp("created_at").defaultNow(),
});

// سجل تدقيق السائقين
export const driverAuditLogs = mysqlTable("driver_audit_logs", {
    id: int("id").primaryKey().autoincrement(),
    userType: varchar("user_type", { length: 20 }).notNull(),
    userId: varchar("user_id", { length: 36 }).notNull(),
    actionType: varchar("action_type", { length: 50 }).notNull(),
    entityType: varchar("entity_type", { length: 50 }).notNull(),
    entityId: int("entity_id"),
    details: text("details"),
    createdAt: timestamp("created_at").defaultNow(),
});


export const busDriverAssignments = mysqlTable("bus_driver_assignments", {
    id: int("id").primaryKey().autoincrement(),
    busId: int("bus_id").notNull().references(() => buses.id, { onDelete: "cascade" }),
    primaryDriverId: int("primary_driver_id").references(() => drivers.id, { onDelete: "set null" }),
    backupDriverId: int("backup_driver_id").references(() => drivers.id, { onDelete: "set null" }),
    assignedAt: timestamp("assigned_at").defaultNow(),
    status: varchar("status", { length: 20 }).notNull().default("active"),
});

export const busTrips = mysqlTable("bus_trips", {
    id: int("id").primaryKey().autoincrement(),
    busId: int("bus_id").notNull().references(() => buses.id, { onDelete: "cascade" }),
    primaryDriverId: int("primary_driver_id").references(() => drivers.id, { onDelete: "set null" }),
    backupDriverId: int("backup_driver_id").references(() => drivers.id, { onDelete: "set null" }),
    tripId: int("trip_id").references(() => trips.id, { onDelete: "set null" }),
    departureDate: varchar("departure_date", { length: 50 }).notNull(),
    departureTime: varchar("departure_time", { length: 20 }),
    arrivalDate: varchar("arrival_date", { length: 50 }),
    arrivalTime: varchar("arrival_time", { length: 20 }),
    fromLocation: varchar("from_location", { length: 255 }).notNull(),
    toLocation: varchar("to_location", { length: 255 }).notNull(),
    pilgrimsCount: int("pilgrims_count").default(0),
    status: varchar("status", { length: 20 }).notNull().default("scheduled"),
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow(),
});

export const busRentals = mysqlTable("bus_rentals", {
    id: int("id").primaryKey().autoincrement(),
    busTripId: int("bus_trip_id").references(() => busTrips.id, { onDelete: "set null" }),
    busId: int("bus_id").notNull().references(() => buses.id, { onDelete: "cascade" }),
    companyId: int("company_id").references(() => transportCompanies.id, { onDelete: "set null" }),
    contractNumber: varchar("contract_number", { length: 100 }),
    rentalAmount: double("rental_amount").notNull(),
    receivedBy: varchar("received_by", { length: 255 }),
    paymentStatus: varchar("payment_status", { length: 20 }).notNull().default("unpaid"),
    paidAmount: double("paid_amount").default(0),
    paymentMethod: varchar("payment_method", { length: 50 }),
    dueDate: varchar("due_date", { length: 50 }),
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow(),
});

export const busAuditLogs = mysqlTable("bus_audit_logs", {
    id: int("id").primaryKey().autoincrement(),
    entityType: varchar("entity_type", { length: 50 }).notNull(),
    entityId: int("entity_id").notNull(),
    action: varchar("action", { length: 50 }).notNull(),
    oldValue: text("old_value"),
    newValue: text("new_value"),
    reason: text("reason"),
    userId: varchar("user_id", { length: 36 }).references(() => users.id),
    createdAt: timestamp("created_at").defaultNow(),
});

// Insert Schemas
export const insertUserSchema = createInsertSchema(users).pick({
    username: true,
    password: true,
    role: true,
});

export const insertSiteSettingSchema = createInsertSchema(siteSettings);
export const insertPageSchema = createInsertSchema(pages, {
    isPublished: z.boolean(),
}).omit({
    id: true,
    createdAt: true,
    updatedAt: true,
});
export const insertMenuItemSchema = createInsertSchema(menuItems, {
    isVisible: z.boolean(),
}).omit({
    id: true,
    createdAt: true,
});

export const insertTripSchema = createInsertSchema(trips, {
    showPrice: z.boolean(),
}).omit({
    id: true,
    createdAt: true,
});

export const insertBookingSchema = createInsertSchema(bookings, {
    madinahVisit: z.boolean(),
}).omit({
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

export const insertHeroSectionSchema = createInsertSchema(heroSections, {
    isActive: z.boolean(),
}).omit({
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

export const insertBlogCategorySchema = createInsertSchema(blogCategories, {
    isActive: z.boolean(),
}).omit({
    id: true,
    createdAt: true,
});

export const insertBlogPostSchema = createInsertSchema(blogPosts, {
    isPublished: z.boolean(),
}).omit({
    id: true,
    createdAt: true,
    views: true,
});

export type BlogCategory = typeof blogCategories.$inferSelect;
export type InsertBlogCategory = z.infer<typeof insertBlogCategorySchema>;

export type BlogPost = typeof blogPosts.$inferSelect;
export type InsertBlogPost = z.infer<typeof insertBlogPostSchema>;

// Delegate System Insert Schemas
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

// Delegate System Types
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

// Bus System Insert Schemas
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

// Bus System Types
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

// ============================================
// Driver Management System Insert Schemas & Types
// ============================================

export const insertCollectionPointSchema = createInsertSchema(collectionPoints).omit({
    id: true,
    createdAt: true,
});

export const insertPilgrimCollectionPointSchema = createInsertSchema(pilgrimCollectionPoints).omit({
    id: true,
    createdAt: true,
});

export const insertBoardingLogSchema = createInsertSchema(boardingLogs).omit({
    id: true,
    createdAt: true,
    boardingTime: true,
});

export const insertDriverAlertSchema = createInsertSchema(driverAlerts).omit({
    id: true,
    createdAt: true,
    status: true,
    resolvedBy: true,
    resolvedAt: true,
});

export const insertDriverAuditLogSchema = createInsertSchema(driverAuditLogs).omit({
    id: true,
    createdAt: true,
});

// Collection Point Types
export type CollectionPoint = typeof collectionPoints.$inferSelect;
export type InsertCollectionPoint = z.infer<typeof insertCollectionPointSchema>;

// Pilgrim Collection Point Types
export type PilgrimCollectionPoint = typeof pilgrimCollectionPoints.$inferSelect;
export type InsertPilgrimCollectionPoint = z.infer<typeof insertPilgrimCollectionPointSchema>;

// Boarding Log Types
export type BoardingLog = typeof boardingLogs.$inferSelect;
export type InsertBoardingLog = z.infer<typeof insertBoardingLogSchema>;

// Driver Alert Types
export type DriverAlert = typeof driverAlerts.$inferSelect;
export type InsertDriverAlert = z.infer<typeof insertDriverAlertSchema>;

// Driver Audit Log Types
export type DriverAuditLog = typeof driverAuditLogs.$inferSelect;
export type InsertDriverAuditLog = z.infer<typeof insertDriverAuditLogSchema>;
