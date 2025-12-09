import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, decimal, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const trips = pgTable("trips", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  title: text("title").notNull(),
  departureDate: text("departure_date").notNull(),
  returnDate: text("return_date").notNull(),
  departureCity: text("departure_city").notNull(),
  hotelName: text("hotel_name").notNull(),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  capacity: integer("capacity").notNull(),
  image: text("image").notNull(),
  secondaryImage: text("secondary_image"),
  daysCount: integer("days_count").notNull().default(3),
  gatheringLocationUrl: text("gathering_location_url"),
  hotelLocationUrl: text("hotel_location_url"),
  showPrice: boolean("show_price").notNull().default(true),
  privateSingleRoomPrice: decimal("private_single_room_price", { precision: 10, scale: 2 }),
  privateDoubleRoomPrice: decimal("private_double_room_price", { precision: 10, scale: 2 }),
  privateTripleRoomPrice: decimal("private_triple_room_price", { precision: 10, scale: 2 }),
  madinahVisitPrice: decimal("madinah_visit_price", { precision: 10, scale: 2 }),
  createdAt: timestamp("created_at").defaultNow(),
});

export const tripCityOptions = pgTable("trip_city_options", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  tripId: integer("trip_id").notNull().references(() => trips.id, { onDelete: "cascade" }),
  cityName: text("city_name").notNull(),
  gatheringLocationUrl: text("gathering_location_url"),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
});

export const tripFeatures = pgTable("trip_features", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  tripId: integer("trip_id").notNull().references(() => trips.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  icon: text("icon"),
});

export const bookings = pgTable("bookings", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  tripId: integer("trip_id").notNull().references(() => trips.id),
  customerName: text("customer_name").notNull(),
  nationalId: text("national_id").notNull(),
  nationality: text("nationality"),
  phone: text("phone").notNull(),
  passengersCount: integer("passengers_count").notNull(),
  adultsCount: integer("adults_count").notNull().default(1),
  childrenCount: integer("children_count").notNull().default(0),
  infantsCount: integer("infants_count").notNull().default(0),
  childrenAges: text("children_ages"),
  additionalPassengers: text("additional_passengers"),
  departureCity: text("departure_city"),
  roomType: text("room_type").notNull().default('shared'),
  madinahVisit: boolean("madinah_visit").notNull().default(false),
  status: text("status").notNull().default('pending'),
  createdAt: timestamp("created_at").defaultNow(),
});

export const contacts = pgTable("contacts", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  fullName: text("full_name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  subject: text("subject").notNull(),
  message: text("message").notNull(),
  isRead: boolean("is_read").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const companyInfo = pgTable("company_info", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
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

export const departureCities = pgTable("departure_cities", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  name: text("name").notNull().unique(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const fleet = pgTable("fleet", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  name: text("name").notNull(),
  type: text("type").notNull(),
  description: text("description").notNull(),
  features: text("features").array().notNull(),
  images: text("images").array().notNull(),
  videoUrl: text("video_url"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const hotels = pgTable("hotels", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  name: text("name").notNull(),
  city: text("city").notNull(),
  description: text("description").notNull(),
  stars: integer("stars").notNull().default(3),
  distanceToHaram: text("distance_to_haram"),
  features: text("features").array().notNull(),
  images: text("images").array().notNull(),
  locationUrl: text("location_url"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const gallery = pgTable("gallery", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  title: text("title").notNull(),
  type: text("type").notNull(),
  url: text("url").notNull(),
  thumbnail: text("thumbnail"),
  tripName: text("trip_name"),
  date: text("date"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const services = pgTable("services", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  icon: text("icon").notNull(),
  order: integer("order").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const whyChooseUs = pgTable("why_choose_us", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  icon: text("icon").notNull(),
  order: integer("order").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const partners = pgTable("partners", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  image: text("image").notNull(),
  type: text("type").notNull(),
  order: integer("order").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const testimonials = pgTable("testimonials", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  name: text("name").notNull(),
  role: text("role").notNull(),
  content: text("content").notNull(),
  rating: integer("rating").notNull().default(5),
  image: text("image").notNull(),
  order: integer("order").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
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
