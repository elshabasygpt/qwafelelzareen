import { type User, type InsertUser, type Trip, type InsertTrip, type Booking, type InsertBooking, type Contact, type InsertContact, type TripFeature, type InsertTripFeature, type TripCityOption, type InsertTripCityOption, type DepartureCity, type InsertDepartureCity, type Fleet, type InsertFleet, type Hotel, type InsertHotel, type Gallery, type InsertGallery, type HeroSection, type InsertHeroSection, type CompanyInfo, type InsertCompanyInfo, type Service, type InsertService, type WhyChooseUs, type InsertWhyChooseUs, type Partner, type InsertPartner, type Testimonial, type InsertTestimonial, type SiteSetting, type InsertSiteSetting, type Page, type InsertPage, type MenuItem, type InsertMenuItem, type BlogCategory, type InsertBlogCategory, type BlogPost, type InsertBlogPost, type Delegate, type InsertDelegate, type Pilgrim, type InsertPilgrim, type StatusLog, type InsertStatusLog, type DelegateNotification, type InsertDelegateNotification, type DelegatePayment, type InsertDelegatePayment, type TransportCompany, type InsertTransportCompany, type Bus, type InsertBus, type Driver, type InsertDriver, type BusDriverAssignment, type InsertBusDriverAssignment, type BusTrip, type InsertBusTrip, type BusRental, type InsertBusRental, type BusAuditLog, type InsertBusAuditLog, users, trips, bookings, contacts, tripFeatures, tripCityOptions, departureCities, fleet, hotels, gallery, heroSections, companyInfo, services, whyChooseUs, partners, testimonials, siteSettings, pages, menuItems, blogCategories, blogPosts, delegates, pilgrims, statusLogs, delegateNotifications, delegatePayments, transportCompanies, buses, drivers, busDriverAssignments, busTrips, busRentals, busAuditLogs } from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getUsers(): Promise<User[]>;
  updateUser(id: string, user: Partial<InsertUser>): Promise<User | undefined>;
  deleteUser(id: string): Promise<boolean>;

  getTrips(): Promise<Trip[]>;
  getTripById(id: number): Promise<Trip | undefined>;
  createTrip(trip: InsertTrip): Promise<Trip>;
  updateTrip(id: number, trip: Partial<InsertTrip>): Promise<Trip | undefined>;
  deleteTrip(id: number): Promise<boolean>;

  getTripFeatures(tripId: number): Promise<TripFeature[]>;
  createTripFeature(feature: InsertTripFeature): Promise<TripFeature>;
  deleteTripFeature(id: number): Promise<boolean>;

  getTripCityOptions(tripId: number): Promise<TripCityOption[]>;
  createTripCityOption(option: InsertTripCityOption): Promise<TripCityOption>;
  deleteTripCityOption(id: number): Promise<boolean>;

  getBookings(): Promise<Booking[]>;
  getBookingById(id: number): Promise<Booking | undefined>;
  getBookingsByTripId(tripId: number): Promise<Booking[]>;
  createBooking(booking: InsertBooking): Promise<Booking>;
  updateBookingStatus(id: number, status: string): Promise<Booking | undefined>;
  deleteBooking(id: number): Promise<boolean>;

  getContacts(): Promise<Contact[]>;
  createContact(contact: InsertContact): Promise<Contact>;
  deleteContact(id: number): Promise<boolean>;
  updateContactReadStatus(id: number, isRead: boolean): Promise<Contact | undefined>;

  getCompanyInfo(): Promise<CompanyInfo | undefined>;
  updateCompanyInfo(data: InsertCompanyInfo): Promise<CompanyInfo>;

  getDepartureCities(): Promise<DepartureCity[]>;
  createDepartureCity(city: InsertDepartureCity): Promise<DepartureCity>;
  updateDepartureCity(id: number, city: Partial<InsertDepartureCity>): Promise<DepartureCity | undefined>;
  deleteDepartureCity(id: number): Promise<boolean>;

  getFleet(): Promise<Fleet[]>;
  getFleetById(id: number): Promise<Fleet | undefined>;
  createFleet(fleetItem: InsertFleet): Promise<Fleet>;
  updateFleet(id: number, fleetItem: Partial<InsertFleet>): Promise<Fleet | undefined>;
  deleteFleet(id: number): Promise<boolean>;

  getHotels(): Promise<Hotel[]>;
  getHotelById(id: number): Promise<Hotel | undefined>;
  createHotel(hotel: InsertHotel): Promise<Hotel>;
  updateHotel(id: number, hotel: Partial<InsertHotel>): Promise<Hotel | undefined>;
  deleteHotel(id: number): Promise<boolean>;

  getGallery(): Promise<Gallery[]>;
  getGalleryById(id: number): Promise<Gallery | undefined>;
  createGallery(item: InsertGallery): Promise<Gallery>;
  updateGallery(id: number, item: Partial<InsertGallery>): Promise<Gallery | undefined>;
  deleteGallery(id: number): Promise<boolean>;

  getHeroSections(page?: string): Promise<HeroSection[]>;
  getHeroSectionById(id: number): Promise<HeroSection | undefined>;
  getActiveHeroSection(page: string): Promise<HeroSection | undefined>;
  createHeroSection(item: InsertHeroSection): Promise<HeroSection>;
  updateHeroSection(id: number, item: Partial<InsertHeroSection>): Promise<HeroSection | undefined>;
  deleteHeroSection(id: number): Promise<boolean>;

  getServices(): Promise<Service[]>;
  getServiceById(id: number): Promise<Service | undefined>;
  createService(service: InsertService): Promise<Service>;
  updateService(id: number, service: Partial<InsertService>): Promise<Service | undefined>;
  deleteService(id: number): Promise<boolean>;

  getWhyChooseUs(): Promise<WhyChooseUs[]>;
  getWhyChooseUsById(id: number): Promise<WhyChooseUs | undefined>;
  createWhyChooseUs(item: InsertWhyChooseUs): Promise<WhyChooseUs>;
  updateWhyChooseUs(id: number, item: Partial<InsertWhyChooseUs>): Promise<WhyChooseUs | undefined>;
  deleteWhyChooseUs(id: number): Promise<boolean>;

  getPartners(): Promise<Partner[]>;
  getPartnerById(id: number): Promise<Partner | undefined>;
  createPartner(partner: InsertPartner): Promise<Partner>;
  updatePartner(id: number, partner: Partial<InsertPartner>): Promise<Partner | undefined>;
  deletePartner(id: number): Promise<boolean>;

  getTestimonials(): Promise<Testimonial[]>;
  getTestimonialById(id: number): Promise<Testimonial | undefined>;
  createTestimonial(testimonial: InsertTestimonial): Promise<Testimonial>;
  updateTestimonial(id: number, testimonial: Partial<InsertTestimonial>): Promise<Testimonial | undefined>;
  deleteTestimonial(id: number): Promise<boolean>;

  // Site Settings
  getSiteSettings(): Promise<SiteSetting[]>;
  getSiteSettingByKey(key: string): Promise<SiteSetting | undefined>;
  createSiteSetting(setting: InsertSiteSetting): Promise<SiteSetting>;
  updateSiteSetting(key: string, value: string): Promise<SiteSetting | undefined>;

  // Pages
  getPages(): Promise<Page[]>;
  getPageBySlug(slug: string): Promise<Page | undefined>;
  getPageById(id: number): Promise<Page | undefined>;
  createPage(page: InsertPage): Promise<Page>;
  updatePage(id: number, page: Partial<InsertPage>): Promise<Page | undefined>;
  deletePage(id: number): Promise<boolean>;

  // Menu Items
  getMenuItems(): Promise<MenuItem[]>;
  getMenuItemsByLocation(location: string): Promise<MenuItem[]>;
  getMenuItemById(id: number): Promise<MenuItem | undefined>;
  createMenuItem(item: InsertMenuItem): Promise<MenuItem>;
  updateMenuItem(id: number, item: Partial<InsertMenuItem>): Promise<MenuItem | undefined>;
  deleteMenuItem(id: number): Promise<boolean>;

  // Blog
  getBlogCategories(): Promise<BlogCategory[]>;
  getBlogCategoryById(id: number): Promise<BlogCategory | undefined>;
  getBlogCategoryBySlug(slug: string): Promise<BlogCategory | undefined>;
  createBlogCategory(category: InsertBlogCategory): Promise<BlogCategory>;
  updateBlogCategory(id: number, category: Partial<InsertBlogCategory>): Promise<BlogCategory | undefined>;
  deleteBlogCategory(id: number): Promise<boolean>;

  getBlogPosts(publishedOnly?: boolean): Promise<BlogPost[]>;
  getBlogPostBySlug(slug: string): Promise<BlogPost | undefined>;
  getBlogPostById(id: number): Promise<BlogPost | undefined>;
  getBlogPostsByCategory(categoryId: number, publishedOnly?: boolean): Promise<BlogPost[]>;
  createBlogPost(post: InsertBlogPost): Promise<BlogPost>;
  updateBlogPost(id: number, post: Partial<InsertBlogPost>): Promise<BlogPost | undefined>;
  deleteBlogPost(id: number): Promise<boolean>;
  incrementBlogPostViews(id: number): Promise<void>;

  // Delegate Management System - نظام إدارة المناديب
  getDelegates(): Promise<Delegate[]>;
  getDelegateById(id: number): Promise<Delegate | undefined>;
  getDelegateByUserId(userId: string): Promise<Delegate | undefined>;
  createDelegate(delegate: InsertDelegate): Promise<Delegate>;
  updateDelegate(id: number, delegate: Partial<InsertDelegate>): Promise<Delegate | undefined>;
  deleteDelegate(id: number): Promise<boolean>;

  // Pilgrims - المعتمرين
  getPilgrims(): Promise<Pilgrim[]>;
  getPilgrimById(id: number): Promise<Pilgrim | undefined>;
  getPilgrimsByDelegateId(delegateId: number): Promise<Pilgrim[]>;
  createPilgrim(pilgrim: InsertPilgrim): Promise<Pilgrim>;
  updatePilgrim(id: number, pilgrim: Partial<InsertPilgrim & { status?: string; statusReason?: string }>): Promise<Pilgrim | undefined>;
  deletePilgrim(id: number): Promise<boolean>;

  // Status Logs - سجل التعديلات
  getStatusLogsByPilgrimId(pilgrimId: number): Promise<StatusLog[]>;
  createStatusLog(log: InsertStatusLog): Promise<StatusLog>;

  // Delegate Notifications - الإشعارات
  getDelegateNotifications(delegateId: number): Promise<DelegateNotification[]>;
  getUnreadNotificationsCount(delegateId: number): Promise<number>;
  createDelegateNotification(notification: InsertDelegateNotification): Promise<DelegateNotification>;
  markNotificationAsRead(id: number): Promise<DelegateNotification | undefined>;

  // Delegate Payments - المدفوعات
  getDelegatePayments(delegateId?: number): Promise<DelegatePayment[]>;
  createDelegatePayment(payment: InsertDelegatePayment): Promise<DelegatePayment>;
  getDelegateStats(delegateId: number): Promise<{
    totalPilgrims: number;
    confirmedPilgrims: number;
    pendingPilgrims: number;
    cancelledPilgrims: number;
    totalCommission: number;
    totalPaid: number;
    balance: number;
  }>;

  // ======== نظام إدارة الباصات ========
  // Transport Companies
  getTransportCompanies(): Promise<TransportCompany[]>;
  getTransportCompanyById(id: number): Promise<TransportCompany | undefined>;
  createTransportCompany(company: InsertTransportCompany): Promise<TransportCompany>;
  updateTransportCompany(id: number, company: Partial<InsertTransportCompany>): Promise<TransportCompany | undefined>;
  deleteTransportCompany(id: number): Promise<boolean>;

  // Buses
  getBuses(): Promise<Bus[]>;
  getBusById(id: number): Promise<Bus | undefined>;
  getBusesByCompanyId(companyId: number): Promise<Bus[]>;
  createBus(bus: InsertBus): Promise<Bus>;
  updateBus(id: number, bus: Partial<InsertBus>): Promise<Bus | undefined>;
  deleteBus(id: number): Promise<boolean>;

  // Drivers
  getDrivers(): Promise<Driver[]>;
  getDriverById(id: number): Promise<Driver | undefined>;
  getDriversByCompanyId(companyId: number): Promise<Driver[]>;
  createDriver(driver: InsertDriver): Promise<Driver>;
  updateDriver(id: number, driver: Partial<InsertDriver>): Promise<Driver | undefined>;
  deleteDriver(id: number): Promise<boolean>;

  // Bus Driver Assignments
  getBusDriverAssignments(): Promise<BusDriverAssignment[]>;
  getActiveBusDriverAssignment(busId: number): Promise<BusDriverAssignment | undefined>;
  createBusDriverAssignment(assignment: InsertBusDriverAssignment): Promise<BusDriverAssignment>;
  updateBusDriverAssignment(id: number, assignment: Partial<InsertBusDriverAssignment>): Promise<BusDriverAssignment | undefined>;

  // Bus Trips
  getBusTrips(): Promise<BusTrip[]>;
  getBusTripById(id: number): Promise<BusTrip | undefined>;
  getBusTripsByBusId(busId: number): Promise<BusTrip[]>;
  createBusTrip(trip: InsertBusTrip): Promise<BusTrip>;
  updateBusTrip(id: number, trip: Partial<InsertBusTrip>): Promise<BusTrip | undefined>;
  deleteBusTrip(id: number): Promise<boolean>;

  // Bus Rentals
  getBusRentals(): Promise<BusRental[]>;
  getBusRentalById(id: number): Promise<BusRental | undefined>;
  createBusRental(rental: InsertBusRental): Promise<BusRental>;
  updateBusRental(id: number, rental: Partial<InsertBusRental>): Promise<BusRental | undefined>;
  deleteBusRental(id: number): Promise<boolean>;

  // Bus Audit Logs
  getBusAuditLogs(entityType?: string, entityId?: number): Promise<BusAuditLog[]>;
  createBusAuditLog(log: InsertBusAuditLog): Promise<BusAuditLog>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    await db.insert(users).values(insertUser);
    const [user] = await db.select().from(users).where(eq(users.username, insertUser.username));
    return user;
  }

  async getUsers(): Promise<User[]> {
    return await db.select().from(users).orderBy(users.username);
  }

  async updateUser(id: string, updateData: Partial<InsertUser>): Promise<User | undefined> {
    await db.update(users).set(updateData).where(eq(users.id, id));
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async deleteUser(id: string): Promise<boolean> {
    const existing = await this.getUser(id);
    if (!existing) return false;
    await db.delete(users).where(eq(users.id, id));
    return true;
  }

  async getTrips(): Promise<Trip[]> {
    return await db.select().from(trips).orderBy(desc(trips.departureDate));
  }

  async getTripById(id: number): Promise<Trip | undefined> {
    const [trip] = await db.select().from(trips).where(eq(trips.id, id));
    return trip || undefined;
  }

  async createTrip(insertTrip: InsertTrip): Promise<Trip> {
    const result = await db.insert(trips).values(insertTrip);
    const insertId = (result as any)[0].insertId;
    const [trip] = await db.select().from(trips).where(eq(trips.id, insertId));
    return trip;
  }

  async updateTrip(id: number, updateData: Partial<InsertTrip>): Promise<Trip | undefined> {
    await db.update(trips).set(updateData).where(eq(trips.id, id));
    const [trip] = await db.select().from(trips).where(eq(trips.id, id));
    return trip || undefined;
  }

  async deleteTrip(id: number): Promise<boolean> {
    const existing = await this.getTripById(id);
    if (!existing) return false;
    await db.delete(trips).where(eq(trips.id, id));
    return true;
  }

  async getTripFeatures(tripId: number): Promise<TripFeature[]> {
    return await db.select().from(tripFeatures).where(eq(tripFeatures.tripId, tripId));
  }

  async createTripFeature(insertFeature: InsertTripFeature): Promise<TripFeature> {
    const result = await db.insert(tripFeatures).values(insertFeature);
    const insertId = (result as any)[0].insertId;
    const [feature] = await db.select().from(tripFeatures).where(eq(tripFeatures.id, insertId));
    return feature;
  }

  async deleteTripFeature(id: number): Promise<boolean> {
    const [existing] = await db.select().from(tripFeatures).where(eq(tripFeatures.id, id));
    if (!existing) return false;
    await db.delete(tripFeatures).where(eq(tripFeatures.id, id));
    return true;
  }

  async getTripCityOptions(tripId: number): Promise<TripCityOption[]> {
    return await db.select().from(tripCityOptions).where(eq(tripCityOptions.tripId, tripId));
  }

  async createTripCityOption(insertOption: InsertTripCityOption): Promise<TripCityOption> {
    const result = await db.insert(tripCityOptions).values(insertOption);
    const insertId = (result as any)[0].insertId;
    const [option] = await db.select().from(tripCityOptions).where(eq(tripCityOptions.id, insertId));
    return option;
  }

  async deleteTripCityOption(id: number): Promise<boolean> {
    const [existing] = await db.select().from(tripCityOptions).where(eq(tripCityOptions.id, id));
    if (!existing) return false;
    await db.delete(tripCityOptions).where(eq(tripCityOptions.id, id));
    return true;
  }

  async getBookings(): Promise<Booking[]> {
    return await db.select().from(bookings).orderBy(desc(bookings.createdAt));
  }

  async getBookingById(id: number): Promise<Booking | undefined> {
    const [booking] = await db.select().from(bookings).where(eq(bookings.id, id));
    return booking || undefined;
  }

  async getBookingsByTripId(tripId: number): Promise<Booking[]> {
    return await db.select().from(bookings).where(eq(bookings.tripId, tripId));
  }

  async createBooking(insertBooking: InsertBooking): Promise<Booking> {
    const result = await db.insert(bookings).values(insertBooking);
    const insertId = (result as any)[0].insertId;
    const [booking] = await db.select().from(bookings).where(eq(bookings.id, insertId));
    return booking;
  }

  async updateBookingStatus(id: number, status: string): Promise<Booking | undefined> {
    await db.update(bookings).set({ status }).where(eq(bookings.id, id));
    const [booking] = await db.select().from(bookings).where(eq(bookings.id, id));
    return booking || undefined;
  }

  async deleteBooking(id: number): Promise<boolean> {
    const existing = await this.getBookingById(id);
    if (!existing) return false;
    await db.delete(bookings).where(eq(bookings.id, id));
    return true;
  }

  async getContacts(): Promise<Contact[]> {
    return await db.select().from(contacts).orderBy(desc(contacts.createdAt));
  }

  async createContact(insertContact: InsertContact): Promise<Contact> {
    const result = await db.insert(contacts).values(insertContact);
    const insertId = (result as any)[0].insertId;
    const [contact] = await db.select().from(contacts).where(eq(contacts.id, insertId));
    return contact;
  }

  async deleteContact(id: number): Promise<boolean> {
    const [existing] = await db.select().from(contacts).where(eq(contacts.id, id));
    if (!existing) return false;
    await db.delete(contacts).where(eq(contacts.id, id));
    return true;
  }

  async updateContactReadStatus(id: number, isRead: boolean): Promise<Contact | undefined> {
    await db.update(contacts).set({ isRead }).where(eq(contacts.id, id));
    const [contact] = await db.select().from(contacts).where(eq(contacts.id, id));
    return contact || undefined;
  }

  async getCompanyInfo(): Promise<CompanyInfo | undefined> {
    const [info] = await db.select().from(companyInfo);
    return info || undefined;
  }

  async updateCompanyInfo(data: InsertCompanyInfo): Promise<CompanyInfo> {
    const existing = await this.getCompanyInfo();
    if (existing) {
      await db.update(companyInfo).set(data).where(eq(companyInfo.id, existing.id));
      const [updated] = await db.select().from(companyInfo).where(eq(companyInfo.id, existing.id));
      return updated;
    } else {
      const result = await db.insert(companyInfo).values(data);
      const insertId = (result as any)[0].insertId;
      const [created] = await db.select().from(companyInfo).where(eq(companyInfo.id, insertId));
      return created;
    }
  }

  async getDepartureCities(): Promise<DepartureCity[]> {
    return await db.select().from(departureCities).orderBy(departureCities.name);
  }

  async createDepartureCity(insertCity: InsertDepartureCity): Promise<DepartureCity> {
    const result = await db.insert(departureCities).values(insertCity);
    const insertId = (result as any)[0].insertId;
    const [city] = await db.select().from(departureCities).where(eq(departureCities.id, insertId));
    return city;
  }

  async updateDepartureCity(id: number, updateData: Partial<InsertDepartureCity>): Promise<DepartureCity | undefined> {
    await db.update(departureCities).set(updateData).where(eq(departureCities.id, id));
    const [city] = await db.select().from(departureCities).where(eq(departureCities.id, id));
    return city || undefined;
  }

  async deleteDepartureCity(id: number): Promise<boolean> {
    const [existing] = await db.select().from(departureCities).where(eq(departureCities.id, id));
    if (!existing) return false;
    await db.delete(departureCities).where(eq(departureCities.id, id));
    return true;
  }

  async getFleet(): Promise<Fleet[]> {
    return await db.select().from(fleet).orderBy(desc(fleet.createdAt));
  }

  async getFleetById(id: number): Promise<Fleet | undefined> {
    const [fleetItem] = await db.select().from(fleet).where(eq(fleet.id, id));
    return fleetItem || undefined;
  }

  async createFleet(insertFleet: InsertFleet): Promise<Fleet> {
    const result = await db.insert(fleet).values(insertFleet);
    const insertId = (result as any)[0].insertId;
    const [fleetItem] = await db.select().from(fleet).where(eq(fleet.id, insertId));
    return fleetItem;
  }

  async updateFleet(id: number, updateData: Partial<InsertFleet>): Promise<Fleet | undefined> {
    await db.update(fleet).set(updateData).where(eq(fleet.id, id));
    const [fleetItem] = await db.select().from(fleet).where(eq(fleet.id, id));
    return fleetItem || undefined;
  }

  async deleteFleet(id: number): Promise<boolean> {
    const existing = await this.getFleetById(id);
    if (!existing) return false;
    await db.delete(fleet).where(eq(fleet.id, id));
    return true;
  }

  async getHotels(): Promise<Hotel[]> {
    return await db.select().from(hotels).orderBy(desc(hotels.createdAt));
  }

  async getHotelById(id: number): Promise<Hotel | undefined> {
    const [hotel] = await db.select().from(hotels).where(eq(hotels.id, id));
    return hotel || undefined;
  }

  async createHotel(insertHotel: InsertHotel): Promise<Hotel> {
    const result = await db.insert(hotels).values(insertHotel);
    const insertId = (result as any)[0].insertId;
    const [hotel] = await db.select().from(hotels).where(eq(hotels.id, insertId));
    return hotel;
  }

  async updateHotel(id: number, updateData: Partial<InsertHotel>): Promise<Hotel | undefined> {
    await db.update(hotels).set(updateData).where(eq(hotels.id, id));
    const [hotel] = await db.select().from(hotels).where(eq(hotels.id, id));
    return hotel || undefined;
  }

  async deleteHotel(id: number): Promise<boolean> {
    const existing = await this.getHotelById(id);
    if (!existing) return false;
    await db.delete(hotels).where(eq(hotels.id, id));
    return true;
  }

  async getGallery(): Promise<Gallery[]> {
    return await db.select().from(gallery).orderBy(desc(gallery.createdAt));
  }

  async getGalleryById(id: number): Promise<Gallery | undefined> {
    const [item] = await db.select().from(gallery).where(eq(gallery.id, id));
    return item || undefined;
  }

  async createGallery(insertGallery: InsertGallery): Promise<Gallery> {
    const result = await db.insert(gallery).values(insertGallery);
    const insertId = (result as any)[0].insertId;
    const [item] = await db.select().from(gallery).where(eq(gallery.id, insertId));
    return item;
  }

  async updateGallery(id: number, updateData: Partial<InsertGallery>): Promise<Gallery | undefined> {
    await db.update(gallery).set(updateData).where(eq(gallery.id, id));
    const [item] = await db.select().from(gallery).where(eq(gallery.id, id));
    return item || undefined;
  }

  async deleteGallery(id: number): Promise<boolean> {
    const existing = await this.getGalleryById(id);
    if (!existing) return false;
    await db.delete(gallery).where(eq(gallery.id, id));
    return true;
  }

  // Hero Sections
  async getHeroSections(page?: string): Promise<HeroSection[]> {
    if (page) {
      return await db.select().from(heroSections).where(eq(heroSections.page, page)).orderBy(heroSections.order);
    }
    return await db.select().from(heroSections).orderBy(heroSections.order);
  }

  async getHeroSectionById(id: number): Promise<HeroSection | undefined> {
    const [heroSection] = await db.select().from(heroSections).where(eq(heroSections.id, id));
    return heroSection || undefined;
  }

  async getActiveHeroSection(page: string): Promise<HeroSection | undefined> {
    const [heroSection] = await db
      .select()
      .from(heroSections)
      .where(eq(heroSections.page, page))
      .where(eq(heroSections.isActive, true))
      .orderBy(heroSections.order)
      .limit(1);
    return heroSection || undefined;
  }

  async createHeroSection(item: InsertHeroSection): Promise<HeroSection> {
    const result = await db.insert(heroSections).values(item);
    const insertId = (result as any)[0].insertId;
    const [heroSection] = await db.select().from(heroSections).where(eq(heroSections.id, insertId));
    return heroSection;
  }

  async updateHeroSection(id: number, updateData: Partial<InsertHeroSection>): Promise<HeroSection | undefined> {
    await db.update(heroSections).set(updateData).where(eq(heroSections.id, id));
    const [heroSection] = await db.select().from(heroSections).where(eq(heroSections.id, id));
    return heroSection || undefined;
  }

  async deleteHeroSection(id: number): Promise<boolean> {
    const existing = await this.getHeroSectionById(id);
    if (!existing) return false;
    await db.delete(heroSections).where(eq(heroSections.id, id));
    return true;
  }

  async getServices(): Promise<Service[]> {
    return await db.select().from(services).orderBy(services.order);
  }

  async getServiceById(id: number): Promise<Service | undefined> {
    const [service] = await db.select().from(services).where(eq(services.id, id));
    return service || undefined;
  }

  async createService(insertService: InsertService): Promise<Service> {
    const result = await db.insert(services).values(insertService);
    const insertId = (result as any)[0].insertId;
    const [service] = await db.select().from(services).where(eq(services.id, insertId));
    return service;
  }

  async updateService(id: number, updateData: Partial<InsertService>): Promise<Service | undefined> {
    await db.update(services).set(updateData).where(eq(services.id, id));
    const [service] = await db.select().from(services).where(eq(services.id, id));
    return service || undefined;
  }

  async deleteService(id: number): Promise<boolean> {
    const existing = await this.getServiceById(id);
    if (!existing) return false;
    await db.delete(services).where(eq(services.id, id));
    return true;
  }

  async getWhyChooseUs(): Promise<WhyChooseUs[]> {
    return await db.select().from(whyChooseUs).orderBy(whyChooseUs.order);
  }

  async getWhyChooseUsById(id: number): Promise<WhyChooseUs | undefined> {
    const [item] = await db.select().from(whyChooseUs).where(eq(whyChooseUs.id, id));
    return item || undefined;
  }

  async createWhyChooseUs(insertItem: InsertWhyChooseUs): Promise<WhyChooseUs> {
    const result = await db.insert(whyChooseUs).values(insertItem);
    const insertId = (result as any)[0].insertId;
    const [item] = await db.select().from(whyChooseUs).where(eq(whyChooseUs.id, insertId));
    return item;
  }

  async updateWhyChooseUs(id: number, updateData: Partial<InsertWhyChooseUs>): Promise<WhyChooseUs | undefined> {
    await db.update(whyChooseUs).set(updateData).where(eq(whyChooseUs.id, id));
    const [item] = await db.select().from(whyChooseUs).where(eq(whyChooseUs.id, id));
    return item || undefined;
  }

  async deleteWhyChooseUs(id: number): Promise<boolean> {
    const existing = await this.getWhyChooseUsById(id);
    if (!existing) return false;
    await db.delete(whyChooseUs).where(eq(whyChooseUs.id, id));
    return true;
  }

  async getPartners(): Promise<Partner[]> {
    return await db.select().from(partners).orderBy(partners.order);
  }

  async getPartnerById(id: number): Promise<Partner | undefined> {
    const [partner] = await db.select().from(partners).where(eq(partners.id, id));
    return partner || undefined;
  }

  async createPartner(insertPartner: InsertPartner): Promise<Partner> {
    const result = await db.insert(partners).values(insertPartner);
    const insertId = (result as any)[0].insertId;
    const [partner] = await db.select().from(partners).where(eq(partners.id, insertId));
    return partner;
  }

  async updatePartner(id: number, updateData: Partial<InsertPartner>): Promise<Partner | undefined> {
    await db.update(partners).set(updateData).where(eq(partners.id, id));
    const [partner] = await db.select().from(partners).where(eq(partners.id, id));
    return partner || undefined;
  }

  async deletePartner(id: number): Promise<boolean> {
    const existing = await this.getPartnerById(id);
    if (!existing) return false;
    await db.delete(partners).where(eq(partners.id, id));
    return true;
  }

  async getTestimonials(): Promise<Testimonial[]> {
    return await db.select().from(testimonials).orderBy(testimonials.order);
  }

  async getTestimonialById(id: number): Promise<Testimonial | undefined> {
    const [testimonial] = await db.select().from(testimonials).where(eq(testimonials.id, id));
    return testimonial || undefined;
  }

  async createTestimonial(insertTestimonial: InsertTestimonial): Promise<Testimonial> {
    const result = await db.insert(testimonials).values(insertTestimonial);
    const insertId = (result as any)[0].insertId;
    const [testimonial] = await db.select().from(testimonials).where(eq(testimonials.id, insertId));
    return testimonial;
  }

  async updateTestimonial(id: number, updateData: Partial<InsertTestimonial>): Promise<Testimonial | undefined> {
    await db.update(testimonials).set(updateData).where(eq(testimonials.id, id));
    const [testimonial] = await db.select().from(testimonials).where(eq(testimonials.id, id));
    return testimonial || undefined;
  }

  async deleteTestimonial(id: number): Promise<boolean> {
    const existing = await this.getTestimonialById(id);
    if (!existing) return false;
    await db.delete(testimonials).where(eq(testimonials.id, id));
    return true;
  }

  // Site Settings
  async getSiteSettings(): Promise<SiteSetting[]> {
    return await db.select().from(siteSettings);
  }

  async getSiteSettingByKey(key: string): Promise<SiteSetting | undefined> {
    const [setting] = await db.select().from(siteSettings).where(eq(siteSettings.key, key));
    return setting || undefined;
  }

  async createSiteSetting(insertSetting: InsertSiteSetting): Promise<SiteSetting> {
    const result = await db.insert(siteSettings).values(insertSetting);
    const insertId = (result as any)[0].insertId;
    const [setting] = await db.select().from(siteSettings).where(eq(siteSettings.id, insertId));
    return setting;
  }

  async updateSiteSetting(key: string, value: string): Promise<SiteSetting | undefined> {
    await db.update(siteSettings).set({ value, updatedAt: new Date().toISOString() }).where(eq(siteSettings.key, key));
    const [setting] = await db.select().from(siteSettings).where(eq(siteSettings.key, key));
    return setting || undefined;
  }

  // Pages
  async getPages(): Promise<Page[]> {
    return await db.select().from(pages).orderBy(desc(pages.createdAt));
  }

  async getPageBySlug(slug: string): Promise<Page | undefined> {
    const [page] = await db.select().from(pages).where(eq(pages.slug, slug));
    return page || undefined;
  }

  async getPageById(id: number): Promise<Page | undefined> {
    const [page] = await db.select().from(pages).where(eq(pages.id, id));
    return page || undefined;
  }

  async createPage(insertPage: InsertPage): Promise<Page> {
    const result = await db.insert(pages).values(insertPage);
    const insertId = (result as any)[0].insertId;
    const [page] = await db.select().from(pages).where(eq(pages.id, insertId));
    return page;
  }

  async updatePage(id: number, updateData: Partial<InsertPage>): Promise<Page | undefined> {
    await db.update(pages).set({ ...updateData, updatedAt: new Date().toISOString() }).where(eq(pages.id, id));
    const [page] = await db.select().from(pages).where(eq(pages.id, id));
    return page || undefined;
  }

  async deletePage(id: number): Promise<boolean> {
    const existing = await this.getPageById(id);
    if (!existing) return false;
    await db.delete(pages).where(eq(pages.id, id));
    return true;
  }

  // Menu Items
  async getMenuItems(): Promise<MenuItem[]> {
    return await db.select().from(menuItems).orderBy(menuItems.order);
  }

  async getMenuItemsByLocation(location: string): Promise<MenuItem[]> {
    return await db.select().from(menuItems).where(eq(menuItems.location, location)).orderBy(menuItems.order);
  }

  async getMenuItemById(id: number): Promise<MenuItem | undefined> {
    const [item] = await db.select().from(menuItems).where(eq(menuItems.id, id));
    return item || undefined;
  }

  async createMenuItem(insertItem: InsertMenuItem): Promise<MenuItem> {
    const result = await db.insert(menuItems).values(insertItem);
    const insertId = (result as any)[0].insertId;
    const [item] = await db.select().from(menuItems).where(eq(menuItems.id, insertId));
    return item;
  }

  async updateMenuItem(id: number, updateData: Partial<InsertMenuItem>): Promise<MenuItem | undefined> {
    await db.update(menuItems).set(updateData).where(eq(menuItems.id, id));
    const [item] = await db.select().from(menuItems).where(eq(menuItems.id, id));
    return item || undefined;
  }

  async deleteMenuItem(id: number): Promise<boolean> {
    const existing = await this.getMenuItemById(id);
    if (!existing) return false;
    await db.delete(menuItems).where(eq(menuItems.id, id));
    return true;
  }

  // Blog Implementation
  async getBlogCategories(): Promise<BlogCategory[]> {
    return await db.select().from(blogCategories).orderBy(desc(blogCategories.createdAt));
  }

  async getBlogCategoryById(id: number): Promise<BlogCategory | undefined> {
    const [category] = await db.select().from(blogCategories).where(eq(blogCategories.id, id));
    return category || undefined;
  }

  async getBlogCategoryBySlug(slug: string): Promise<BlogCategory | undefined> {
    const [category] = await db.select().from(blogCategories).where(eq(blogCategories.slug, slug));
    return category || undefined;
  }

  async createBlogCategory(insertCategory: InsertBlogCategory): Promise<BlogCategory> {
    const result = await db.insert(blogCategories).values(insertCategory);
    const insertId = (result as any)[0].insertId;
    const [category] = await db.select().from(blogCategories).where(eq(blogCategories.id, insertId));
    return category;
  }

  async updateBlogCategory(id: number, updateData: Partial<InsertBlogCategory>): Promise<BlogCategory | undefined> {
    await db.update(blogCategories).set(updateData).where(eq(blogCategories.id, id));
    const [category] = await db.select().from(blogCategories).where(eq(blogCategories.id, id));
    return category || undefined;
  }

  async deleteBlogCategory(id: number): Promise<boolean> {
    const existing = await this.getBlogCategoryById(id);
    if (!existing) return false;
    await db.delete(blogCategories).where(eq(blogCategories.id, id));
    return true;
  }

  async getBlogPosts(publishedOnly: boolean = false): Promise<BlogPost[]> {
    if (publishedOnly) {
      return await db.select().from(blogPosts).where(eq(blogPosts.isPublished, true)).orderBy(desc(blogPosts.publishedAt));
    }
    return await db.select().from(blogPosts).orderBy(desc(blogPosts.createdAt));
  }

  async getBlogPostBySlug(slug: string): Promise<BlogPost | undefined> {
    const [post] = await db.select().from(blogPosts).where(eq(blogPosts.slug, slug));
    return post || undefined;
  }

  async getBlogPostById(id: number): Promise<BlogPost | undefined> {
    const [post] = await db.select().from(blogPosts).where(eq(blogPosts.id, id));
    return post || undefined;
  }

  async getBlogPostsByCategory(categoryId: number, publishedOnly: boolean = false): Promise<BlogPost[]> {
    if (publishedOnly) {
      return await db
        .select()
        .from(blogPosts)
        .where(eq(blogPosts.categoryId, categoryId))
        .where(eq(blogPosts.isPublished, true))
        .orderBy(desc(blogPosts.publishedAt));
    }
    return await db
      .select()
      .from(blogPosts)
      .where(eq(blogPosts.categoryId, categoryId))
      .orderBy(desc(blogPosts.createdAt));
  }

  async createBlogPost(insertPost: InsertBlogPost): Promise<BlogPost> {
    const result = await db.insert(blogPosts).values(insertPost);
    const insertId = (result as any)[0].insertId;
    const [post] = await db.select().from(blogPosts).where(eq(blogPosts.id, insertId));
    return post;
  }

  async updateBlogPost(id: number, updateData: Partial<InsertBlogPost>): Promise<BlogPost | undefined> {
    await db.update(blogPosts).set(updateData).where(eq(blogPosts.id, id));
    const [post] = await db.select().from(blogPosts).where(eq(blogPosts.id, id));
    return post || undefined;
  }

  async deleteBlogPost(id: number): Promise<boolean> {
    const existing = await this.getBlogPostById(id);
    if (!existing) return false;
    await db.delete(blogPosts).where(eq(blogPosts.id, id));
    return true;
  }

  async incrementBlogPostViews(id: number): Promise<void> {
    const post = await this.getBlogPostById(id);
    if (post) {
      await db
        .update(blogPosts)
        .set({ views: (post.views || 0) + 1 })
        .where(eq(blogPosts.id, id));
    }
  }

  // ============================================
  // Delegate Management System Implementation
  // ============================================

  // Delegates - المناديب
  async getDelegates(): Promise<Delegate[]> {
    return await db.select().from(delegates).orderBy(desc(delegates.createdAt));
  }

  async getDelegateById(id: number): Promise<Delegate | undefined> {
    const [delegate] = await db.select().from(delegates).where(eq(delegates.id, id));
    return delegate || undefined;
  }

  async getDelegateByUserId(userId: string): Promise<Delegate | undefined> {
    const [delegate] = await db.select().from(delegates).where(eq(delegates.userId, userId));
    return delegate || undefined;
  }

  async createDelegate(insertDelegate: InsertDelegate): Promise<Delegate> {
    const result = await db.insert(delegates).values(insertDelegate);
    const insertId = (result as any)[0]?.insertId;
    const [delegate] = await db.select().from(delegates).where(eq(delegates.id, insertId));
    return delegate;
  }

  async updateDelegate(id: number, updateData: Partial<InsertDelegate>): Promise<Delegate | undefined> {
    await db.update(delegates).set({ ...updateData, updatedAt: new Date().toISOString() }).where(eq(delegates.id, id));
    const [delegate] = await db.select().from(delegates).where(eq(delegates.id, id));
    return delegate || undefined;
  }

  async deleteDelegate(id: number): Promise<boolean> {
    const existing = await this.getDelegateById(id);
    if (!existing) return false;
    await db.delete(delegates).where(eq(delegates.id, id));
    return true;
  }

  // Pilgrims - المعتمرين
  async getPilgrims(): Promise<Pilgrim[]> {
    return await db.select().from(pilgrims).orderBy(desc(pilgrims.createdAt));
  }

  async getPilgrimById(id: number): Promise<Pilgrim | undefined> {
    const [pilgrim] = await db.select().from(pilgrims).where(eq(pilgrims.id, id));
    return pilgrim || undefined;
  }

  async getPilgrimsByDelegateId(delegateId: number): Promise<Pilgrim[]> {
    return await db.select().from(pilgrims).where(eq(pilgrims.delegateId, delegateId)).orderBy(desc(pilgrims.createdAt));
  }

  async createPilgrim(insertPilgrim: InsertPilgrim): Promise<Pilgrim> {
    const result = await db.insert(pilgrims).values(insertPilgrim);
    const insertId = (result as any)[0]?.insertId;
    const [pilgrim] = await db.select().from(pilgrims).where(eq(pilgrims.id, insertId));
    return pilgrim;
  }

  async updatePilgrim(id: number, updateData: Partial<InsertPilgrim & { status?: string; statusReason?: string }>): Promise<Pilgrim | undefined> {
    await db.update(pilgrims).set({ ...updateData, updatedAt: new Date().toISOString() }).where(eq(pilgrims.id, id));
    const [pilgrim] = await db.select().from(pilgrims).where(eq(pilgrims.id, id));
    return pilgrim || undefined;
  }

  async deletePilgrim(id: number): Promise<boolean> {
    const existing = await this.getPilgrimById(id);
    if (!existing) return false;
    await db.delete(pilgrims).where(eq(pilgrims.id, id));
    return true;
  }

  // Status Logs - سجل التعديلات
  async getStatusLogsByPilgrimId(pilgrimId: number): Promise<StatusLog[]> {
    return await db.select().from(statusLogs).where(eq(statusLogs.pilgrimId, pilgrimId)).orderBy(desc(statusLogs.createdAt));
  }

  async createStatusLog(insertLog: InsertStatusLog): Promise<StatusLog> {
    const result = await db.insert(statusLogs).values(insertLog);
    const insertId = (result as any)[0]?.insertId;
    const [log] = await db.select().from(statusLogs).where(eq(statusLogs.id, insertId));
    return log;
  }

  // Delegate Notifications - الإشعارات
  async getDelegateNotifications(delegateId: number): Promise<DelegateNotification[]> {
    return await db.select().from(delegateNotifications).where(eq(delegateNotifications.delegateId, delegateId)).orderBy(desc(delegateNotifications.createdAt));
  }

  async getUnreadNotificationsCount(delegateId: number): Promise<number> {
    const notifications = await db.select().from(delegateNotifications).where(eq(delegateNotifications.delegateId, delegateId)).where(eq(delegateNotifications.isRead, false));
    return notifications.length;
  }

  async createDelegateNotification(insertNotification: InsertDelegateNotification): Promise<DelegateNotification> {
    const result = await db.insert(delegateNotifications).values(insertNotification);
    const insertId = (result as any)[0]?.insertId;
    const [notification] = await db.select().from(delegateNotifications).where(eq(delegateNotifications.id, insertId));
    return notification;
  }

  async markNotificationAsRead(id: number): Promise<DelegateNotification | undefined> {
    await db.update(delegateNotifications).set({ isRead: true }).where(eq(delegateNotifications.id, id));
    const [notification] = await db.select().from(delegateNotifications).where(eq(delegateNotifications.id, id));
    return notification || undefined;
  }

  // Delegate Payments - المدفوعات
  async getDelegatePayments(delegateId?: number): Promise<DelegatePayment[]> {
    if (delegateId) {
      return await db.select().from(delegatePayments).where(eq(delegatePayments.delegateId, delegateId)).orderBy(desc(delegatePayments.createdAt));
    }
    return await db.select().from(delegatePayments).orderBy(desc(delegatePayments.createdAt));
  }

  async createDelegatePayment(insertPayment: InsertDelegatePayment): Promise<DelegatePayment> {
    const result = await db.insert(delegatePayments).values(insertPayment);
    const insertId = (result as any)[0]?.insertId;
    const [payment] = await db.select().from(delegatePayments).where(eq(delegatePayments.id, insertId));
    return payment;
  }

  // Delegate Stats - إحصائيات المندوب
  async getDelegateStats(delegateId: number): Promise<{
    totalPilgrims: number;
    confirmedPilgrims: number;
    pendingPilgrims: number;
    cancelledPilgrims: number;
    totalCommission: number;
    totalPaid: number;
    balance: number;
  }> {
    const pilgrimsList = await this.getPilgrimsByDelegateId(delegateId);
    const delegate = await this.getDelegateById(delegateId);
    const payments = await this.getDelegatePayments(delegateId);

    const confirmedPilgrims = pilgrimsList.filter(p => p.status === 'confirmed');
    const pendingPilgrims = pilgrimsList.filter(p => p.status === 'pending');
    const cancelledPilgrims = pilgrimsList.filter(p => p.status === 'cancelled');

    // Calculate total commission based on confirmed pilgrims count
    const commissionAmount = delegate?.commissionAmount || 100;
    const totalCommission = confirmedPilgrims.length * commissionAmount;

    // Calculate total paid
    const totalPaid = payments
      .filter(p => p.type === 'payment')
      .reduce((sum, p) => sum + p.amount, 0);

    return {
      totalPilgrims: pilgrimsList.length,
      confirmedPilgrims: confirmedPilgrims.length,
      pendingPilgrims: pendingPilgrims.length,
      cancelledPilgrims: cancelledPilgrims.length,
      totalCommission,
      totalPaid,
      balance: totalCommission - totalPaid,
    };
  }

  // ======== نظام إدارة الباصات ========

  // Transport Companies
  async getTransportCompanies(): Promise<TransportCompany[]> {
    return await db.select().from(transportCompanies).orderBy(desc(transportCompanies.createdAt));
  }

  async getTransportCompanyById(id: number): Promise<TransportCompany | undefined> {
    const [company] = await db.select().from(transportCompanies).where(eq(transportCompanies.id, id));
    return company || undefined;
  }

  async createTransportCompany(company: InsertTransportCompany): Promise<TransportCompany> {
    const result = await db.insert(transportCompanies).values(company);
    const insertId = (result as any)[0]?.insertId;
    const [newCompany] = await db.select().from(transportCompanies).where(eq(transportCompanies.id, insertId));
    return newCompany;
  }

  async updateTransportCompany(id: number, company: Partial<InsertTransportCompany>): Promise<TransportCompany | undefined> {
    await db.update(transportCompanies).set({ ...company, updatedAt: new Date().toISOString() }).where(eq(transportCompanies.id, id));
    const [updated] = await db.select().from(transportCompanies).where(eq(transportCompanies.id, id));
    return updated || undefined;
  }

  async deleteTransportCompany(id: number): Promise<boolean> {
    const result = await db.delete(transportCompanies).where(eq(transportCompanies.id, id));
    return true;
  }

  // Buses
  async getBuses(): Promise<Bus[]> {
    return await db.select().from(buses).orderBy(desc(buses.createdAt));
  }

  async getBusById(id: number): Promise<Bus | undefined> {
    const [bus] = await db.select().from(buses).where(eq(buses.id, id));
    return bus || undefined;
  }

  async getBusesByCompanyId(companyId: number): Promise<Bus[]> {
    return await db.select().from(buses).where(eq(buses.companyId, companyId));
  }

  async createBus(bus: InsertBus): Promise<Bus> {
    const result = await db.insert(buses).values(bus);
    const insertId = (result as any)[0]?.insertId;
    const [newBus] = await db.select().from(buses).where(eq(buses.id, insertId));
    return newBus;
  }

  async updateBus(id: number, bus: Partial<InsertBus>): Promise<Bus | undefined> {
    await db.update(buses).set({ ...bus, updatedAt: new Date().toISOString() }).where(eq(buses.id, id));
    const [updated] = await db.select().from(buses).where(eq(buses.id, id));
    return updated || undefined;
  }

  async deleteBus(id: number): Promise<boolean> {
    await db.delete(buses).where(eq(buses.id, id));
    return true;
  }

  // Drivers
  async getDrivers(): Promise<Driver[]> {
    return await db.select().from(drivers).orderBy(desc(drivers.createdAt));
  }

  async getDriverById(id: number): Promise<Driver | undefined> {
    const [driver] = await db.select().from(drivers).where(eq(drivers.id, id));
    return driver || undefined;
  }

  async getDriversByCompanyId(companyId: number): Promise<Driver[]> {
    return await db.select().from(drivers).where(eq(drivers.companyId, companyId));
  }

  async createDriver(driver: InsertDriver): Promise<Driver> {
    const result = await db.insert(drivers).values(driver);
    const insertId = (result as any)[0]?.insertId;
    const [newDriver] = await db.select().from(drivers).where(eq(drivers.id, insertId));
    return newDriver;
  }

  async updateDriver(id: number, driver: Partial<InsertDriver>): Promise<Driver | undefined> {
    await db.update(drivers).set({ ...driver, updatedAt: new Date().toISOString() }).where(eq(drivers.id, id));
    const [updated] = await db.select().from(drivers).where(eq(drivers.id, id));
    return updated || undefined;
  }

  async deleteDriver(id: number): Promise<boolean> {
    await db.delete(drivers).where(eq(drivers.id, id));
    return true;
  }

  // Bus Driver Assignments
  async getBusDriverAssignments(): Promise<BusDriverAssignment[]> {
    return await db.select().from(busDriverAssignments).orderBy(desc(busDriverAssignments.assignedAt));
  }

  async getActiveBusDriverAssignment(busId: number): Promise<BusDriverAssignment | undefined> {
    const [assignment] = await db.select().from(busDriverAssignments)
      .where(eq(busDriverAssignments.busId, busId))
      .where(eq(busDriverAssignments.status, 'active'));
    return assignment || undefined;
  }

  async createBusDriverAssignment(assignment: InsertBusDriverAssignment): Promise<BusDriverAssignment> {
    const result = await db.insert(busDriverAssignments).values(assignment);
    const insertId = (result as any)[0]?.insertId;
    const [newAssignment] = await db.select().from(busDriverAssignments).where(eq(busDriverAssignments.id, insertId));
    return newAssignment;
  }

  async updateBusDriverAssignment(id: number, assignment: Partial<InsertBusDriverAssignment>): Promise<BusDriverAssignment | undefined> {
    await db.update(busDriverAssignments).set(assignment).where(eq(busDriverAssignments.id, id));
    const [updated] = await db.select().from(busDriverAssignments).where(eq(busDriverAssignments.id, id));
    return updated || undefined;
  }

  // Bus Trips
  async getBusTrips(): Promise<BusTrip[]> {
    return await db.select().from(busTrips).orderBy(desc(busTrips.departureDate));
  }

  async getBusTripById(id: number): Promise<BusTrip | undefined> {
    const [trip] = await db.select().from(busTrips).where(eq(busTrips.id, id));
    return trip || undefined;
  }

  async getBusTripsByBusId(busId: number): Promise<BusTrip[]> {
    return await db.select().from(busTrips).where(eq(busTrips.busId, busId));
  }

  async createBusTrip(trip: InsertBusTrip): Promise<BusTrip> {
    const result = await db.insert(busTrips).values(trip);
    const insertId = (result as any)[0]?.insertId;
    const [newTrip] = await db.select().from(busTrips).where(eq(busTrips.id, insertId));
    return newTrip;
  }

  async updateBusTrip(id: number, trip: Partial<InsertBusTrip>): Promise<BusTrip | undefined> {
    await db.update(busTrips).set({ ...trip, updatedAt: new Date().toISOString() }).where(eq(busTrips.id, id));
    const [updated] = await db.select().from(busTrips).where(eq(busTrips.id, id));
    return updated || undefined;
  }

  async deleteBusTrip(id: number): Promise<boolean> {
    await db.delete(busTrips).where(eq(busTrips.id, id));
    return true;
  }

  // Bus Rentals
  async getBusRentals(): Promise<BusRental[]> {
    return await db.select().from(busRentals).orderBy(desc(busRentals.createdAt));
  }

  async getBusRentalById(id: number): Promise<BusRental | undefined> {
    const [rental] = await db.select().from(busRentals).where(eq(busRentals.id, id));
    return rental || undefined;
  }

  async createBusRental(rental: InsertBusRental): Promise<BusRental> {
    const result = await db.insert(busRentals).values(rental);
    const insertId = (result as any)[0]?.insertId;
    const [newRental] = await db.select().from(busRentals).where(eq(busRentals.id, insertId));
    return newRental;
  }

  async updateBusRental(id: number, rental: Partial<InsertBusRental>): Promise<BusRental | undefined> {
    await db.update(busRentals).set({ ...rental, updatedAt: new Date().toISOString() }).where(eq(busRentals.id, id));
    const [updated] = await db.select().from(busRentals).where(eq(busRentals.id, id));
    return updated || undefined;
  }

  async deleteBusRental(id: number): Promise<boolean> {
    await db.delete(busRentals).where(eq(busRentals.id, id));
    return true;
  }

  // Bus Audit Logs
  async getBusAuditLogs(entityType?: string, entityId?: number): Promise<BusAuditLog[]> {
    if (entityType && entityId) {
      return await db.select().from(busAuditLogs)
        .where(eq(busAuditLogs.entityType, entityType))
        .where(eq(busAuditLogs.entityId, entityId))
        .orderBy(desc(busAuditLogs.createdAt));
    }
    return await db.select().from(busAuditLogs).orderBy(desc(busAuditLogs.createdAt));
  }

  async createBusAuditLog(log: InsertBusAuditLog): Promise<BusAuditLog> {
    const result = await db.insert(busAuditLogs).values(log);
    const insertId = (result as any)[0]?.insertId;
    const [newLog] = await db.select().from(busAuditLogs).where(eq(busAuditLogs.id, insertId));
    return newLog;
  }
}

export const storage = new DatabaseStorage();
