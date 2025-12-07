import { type User, type InsertUser, type Trip, type InsertTrip, type Booking, type InsertBooking, type Contact, type InsertContact, type TripFeature, type InsertTripFeature, type TripCityOption, type InsertTripCityOption, type DepartureCity, type InsertDepartureCity, type Fleet, type InsertFleet, type Hotel, type InsertHotel, type Gallery, type InsertGallery, type CompanyInfo, type InsertCompanyInfo, type Service, type InsertService, type WhyChooseUs, type InsertWhyChooseUs, type Partner, type InsertPartner, type Testimonial, type InsertTestimonial, users, trips, bookings, contacts, tripFeatures, tripCityOptions, departureCities, fleet, hotels, gallery, companyInfo, services, whyChooseUs, partners, testimonials } from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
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
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async getTrips(): Promise<Trip[]> {
    return await db.select().from(trips).orderBy(desc(trips.departureDate));
  }

  async getTripById(id: number): Promise<Trip | undefined> {
    const [trip] = await db.select().from(trips).where(eq(trips.id, id));
    return trip || undefined;
  }

  async createTrip(insertTrip: InsertTrip): Promise<Trip> {
    const [trip] = await db
      .insert(trips)
      .values(insertTrip)
      .returning();
    return trip;
  }

  async updateTrip(id: number, updateData: Partial<InsertTrip>): Promise<Trip | undefined> {
    const [trip] = await db
      .update(trips)
      .set(updateData)
      .where(eq(trips.id, id))
      .returning();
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
    const [feature] = await db
      .insert(tripFeatures)
      .values(insertFeature)
      .returning();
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
    const [option] = await db
      .insert(tripCityOptions)
      .values(insertOption)
      .returning();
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
    const [booking] = await db
      .insert(bookings)
      .values(insertBooking)
      .returning();
    return booking;
  }

  async updateBookingStatus(id: number, status: string): Promise<Booking | undefined> {
    const [booking] = await db
      .update(bookings)
      .set({ status })
      .where(eq(bookings.id, id))
      .returning();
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
    const [contact] = await db
      .insert(contacts)
      .values(insertContact)
      .returning();
    return contact;
  }

  async deleteContact(id: number): Promise<boolean> {
    const [existing] = await db.select().from(contacts).where(eq(contacts.id, id));
    if (!existing) return false;
    await db.delete(contacts).where(eq(contacts.id, id));
    return true;
  }

  async updateContactReadStatus(id: number, isRead: boolean): Promise<Contact | undefined> {
    const [contact] = await db
      .update(contacts)
      .set({ isRead })
      .where(eq(contacts.id, id))
      .returning();
    return contact || undefined;
  }

  async getCompanyInfo(): Promise<CompanyInfo | undefined> {
    const [info] = await db.select().from(companyInfo);
    return info || undefined;
  }

  async updateCompanyInfo(data: InsertCompanyInfo): Promise<CompanyInfo> {
    const existing = await this.getCompanyInfo();
    if (existing) {
      const [updated] = await db
        .update(companyInfo)
        .set(data)
        .where(eq(companyInfo.id, existing.id))
        .returning();
      return updated;
    } else {
      const [created] = await db
        .insert(companyInfo)
        .values(data)
        .returning();
      return created;
    }
  }

  async getDepartureCities(): Promise<DepartureCity[]> {
    return await db.select().from(departureCities).orderBy(departureCities.name);
  }

  async createDepartureCity(insertCity: InsertDepartureCity): Promise<DepartureCity> {
    const [city] = await db
      .insert(departureCities)
      .values(insertCity)
      .returning();
    return city;
  }

  async updateDepartureCity(id: number, updateData: Partial<InsertDepartureCity>): Promise<DepartureCity | undefined> {
    const [city] = await db
      .update(departureCities)
      .set(updateData)
      .where(eq(departureCities.id, id))
      .returning();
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
    const [fleetItem] = await db
      .insert(fleet)
      .values(insertFleet)
      .returning();
    return fleetItem;
  }

  async updateFleet(id: number, updateData: Partial<InsertFleet>): Promise<Fleet | undefined> {
    const [fleetItem] = await db
      .update(fleet)
      .set(updateData)
      .where(eq(fleet.id, id))
      .returning();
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
    const [hotel] = await db
      .insert(hotels)
      .values(insertHotel)
      .returning();
    return hotel;
  }

  async updateHotel(id: number, updateData: Partial<InsertHotel>): Promise<Hotel | undefined> {
    const [hotel] = await db
      .update(hotels)
      .set(updateData)
      .where(eq(hotels.id, id))
      .returning();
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
    const [item] = await db
      .insert(gallery)
      .values(insertGallery)
      .returning();
    return item;
  }

  async updateGallery(id: number, updateData: Partial<InsertGallery>): Promise<Gallery | undefined> {
    const [item] = await db
      .update(gallery)
      .set(updateData)
      .where(eq(gallery.id, id))
      .returning();
    return item || undefined;
  }

  async deleteGallery(id: number): Promise<boolean> {
    const existing = await this.getGalleryById(id);
    if (!existing) return false;
    await db.delete(gallery).where(eq(gallery.id, id));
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
    const [service] = await db
      .insert(services)
      .values(insertService)
      .returning();
    return service;
  }

  async updateService(id: number, updateData: Partial<InsertService>): Promise<Service | undefined> {
    const [service] = await db
      .update(services)
      .set(updateData)
      .where(eq(services.id, id))
      .returning();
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
    const [item] = await db
      .insert(whyChooseUs)
      .values(insertItem)
      .returning();
    return item;
  }

  async updateWhyChooseUs(id: number, updateData: Partial<InsertWhyChooseUs>): Promise<WhyChooseUs | undefined> {
    const [item] = await db
      .update(whyChooseUs)
      .set(updateData)
      .where(eq(whyChooseUs.id, id))
      .returning();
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
    const [partner] = await db
      .insert(partners)
      .values(insertPartner)
      .returning();
    return partner;
  }

  async updatePartner(id: number, updateData: Partial<InsertPartner>): Promise<Partner | undefined> {
    const [partner] = await db
      .update(partners)
      .set(updateData)
      .where(eq(partners.id, id))
      .returning();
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
    const [testimonial] = await db
      .insert(testimonials)
      .values(insertTestimonial)
      .returning();
    return testimonial;
  }

  async updateTestimonial(id: number, updateData: Partial<InsertTestimonial>): Promise<Testimonial | undefined> {
    const [testimonial] = await db
      .update(testimonials)
      .set(updateData)
      .where(eq(testimonials.id, id))
      .returning();
    return testimonial || undefined;
  }

  async deleteTestimonial(id: number): Promise<boolean> {
    const existing = await this.getTestimonialById(id);
    if (!existing) return false;
    await db.delete(testimonials).where(eq(testimonials.id, id));
    return true;
  }
}

export const storage = new DatabaseStorage();
