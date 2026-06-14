import type { Express } from "express";
import bcrypt from "bcryptjs";
import { type Server } from "http";
import { storage } from "./storage";
import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import session from "express-session";
import { insertBookingSchema, insertContactSchema, insertTripSchema, insertTripFeatureSchema, insertTripCityOptionSchema, insertDepartureCitySchema, insertFleetSchema, insertHotelSchema, insertGallerySchema, insertCompanyInfoSchema, insertServiceSchema, insertWhyChooseUsSchema, insertPartnerSchema, insertTestimonialSchema, insertBlogCategorySchema, insertBlogPostSchema, insertDelegateSchema, insertPilgrimSchema, insertDelegatePaymentSchema, type User } from "@shared/schema";
import { collectionPoints, driverAlerts } from "@shared/schema";
import multer from "multer";
import path from "path";
import fs from "fs";
import { log } from "./index";
import driverRoutes from "./driver-routes";
import { db } from "./db";
import { eq, desc, sql } from "drizzle-orm";

declare global {
  namespace Express {
    interface User {
      id: string;
      username: string;
      password?: string;
      role: string;
    }
  }
}

const uploadDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage_multer = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadDir);
  },
  filename: (_req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({
  storage: storage_multer,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    if (extname && mimetype) {
      return cb(null, true);
    }
    cb(new Error("فقط ملفات الصور مسموح بها"));
  },
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // Configure session middleware
  app.use(
    session({
      secret: process.env.SESSION_SECRET || "qawafil-alzaireen-secret-key-2025",
      resave: false,
      saveUninitialized: false,
      cookie: {
        secure: process.env.NODE_ENV === "production",
        maxAge: 24 * 60 * 60 * 1000, // 24 hours
      },
    })
  );

  // Initialize passport
  app.use(passport.initialize());
  app.use(passport.session());

  // Configure passport local strategy for admin authentication
  passport.use(
    new LocalStrategy(async (username, password, done) => {
      try {
        const user = await storage.getUserByUsername(username);

        if (!user) {
          return done(null, false, { message: "اسم المستخدم أو كلمة المرور غير صحيحة" });
        }

        // Compare hashed password
        const isValid = await bcrypt.compare(password, user.password);
        if (!isValid) {
          return done(null, false, { message: "اسم المستخدم أو كلمة المرور غير صحيحة" });
        }

        return done(null, user);
      } catch (error) {
        return done(error);
      }
    })
  );

  // Serialize user for session
  passport.serializeUser((user: any, done) => {
    done(null, user.id);
  });

  // Deserialize user from session
  passport.deserializeUser(async (id: string, done) => {
    try {
      const user = await storage.getUser(id);
      done(null, user);
    } catch (error) {
      done(error);
    }
  });

  // Middleware to check if user is authenticated
  const isAuthenticated = (req: any, res: any, next: any) => {
    if (req.isAuthenticated()) {
      return next();
    }
    res.status(401).json({ message: "غير مصرح. يرجى تسجيل الدخول." });
  };

  // Register Driver Portal Routes
  app.use("/api/driver", driverRoutes);

  // ============================================
  // Public Routes
  // ============================================

  // GET /api/trips - List all trips
  app.get("/api/trips", async (_req, res) => {
    try {
      const trips = await storage.getTrips();
      res.json(trips);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في جلب الرحلات", error: error.message });
    }
  });

  // GET /api/trips/:id - Get single trip
  app.get("/api/trips/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "معرف الرحلة غير صالح" });
      }

      const trip = await storage.getTripById(id);
      if (!trip) {
        return res.status(404).json({ message: "الرحلة غير موجودة" });
      }

      res.json(trip);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في جلب الرحلة", error: error.message });
    }
  });

  // POST /api/bookings - Create new booking
  app.post("/api/bookings", async (req, res) => {
    try {
      // Validate request body using Zod schema
      const validatedData = insertBookingSchema.parse(req.body);

      // Check if trip exists
      const trip = await storage.getTripById(validatedData.tripId);
      if (!trip) {
        return res.status(404).json({ message: "الرحلة غير موجودة" });
      }

      // Create the booking
      const booking = await storage.createBooking(validatedData);
      res.status(201).json(booking);
    } catch (error: any) {
      if (error.name === 'ZodError') {
        // Map field names to Arabic labels
        const fieldLabels: Record<string, string> = {
          tripId: "رقم الرحلة",
          customerName: "الاسم الرباعي",
          nationalId: "رقم الهوية/الباسبور",
          nationality: "الجنسية",
          phone: "رقم الجوال",
          passengersCount: "عدد الركاب",
          adultsCount: "عدد الكبار",
          childrenCount: "عدد الأطفال",
          infantsCount: "عدد الرضع",
          childrenAges: "أعمار الأطفال",
          additionalPassengers: "الركاب الإضافيون",
          departureCity: "مدينة الانطلاق",
          roomType: "نوع الغرفة",
          madinahVisit: "زيارة المدينة المنورة",
        };

        const fieldErrors = error.errors.map((err: any) => {
          const fieldName = fieldLabels[err.path[0]] || err.path[0];
          return `• ${fieldName}: ${err.message}`;
        });

        const errorMessage = `بيانات الحجز غير صالحة:\n${fieldErrors.join('\n')}`;
        log(`Booking validation error: ${errorMessage}`);

        return res.status(400).json({
          message: errorMessage,
          fieldErrors: error.flatten().fieldErrors
        });
      }
      log(`Booking creation error: ${error.message}`);
      res.status(500).json({ message: "خطأ في إنشاء الحجز", error: error.message });
    }
  });

  // POST /api/contacts - Submit contact form
  app.post("/api/contacts", async (req, res) => {
    try {
      // Validate request body using Zod schema
      const validatedData = insertContactSchema.parse(req.body);

      // Create the contact message
      const contact = await storage.createContact(validatedData);
      res.status(201).json(contact);
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return res.status(400).json({
          message: "بيانات النموذج غير صالحة",
          errors: error.errors
        });
      }
      res.status(500).json({ message: "خطأ في إرسال الرسالة", error: error.message });
    }
  });

  // ============================================
  // Authentication Routes
  // ============================================

  // POST /api/auth/login - Admin login
  app.post("/api/auth/login", (req, res, next) => {
    passport.authenticate("local", (err: any, user: User | false, info: any) => {
      if (err) {
        return res.status(500).json({ message: "خطأ في تسجيل الدخول" });
      }

      if (!user) {
        return res.status(401).json({ message: info?.message || "اسم المستخدم أو كلمة المرور غير صحيحة" });
      }

      req.logIn(user, (err) => {
        if (err) {
          return res.status(500).json({ message: "خطأ في تسجيل الدخول" });
        }

        // Return user without password
        const { password, ...userWithoutPassword } = user;
        return res.json({
          message: "تم تسجيل الدخول بنجاح",
          user: userWithoutPassword
        });
      });
    })(req, res, next);
  });

  // POST /api/auth/logout - Admin logout
  app.post("/api/auth/logout", (req, res) => {
    req.logout((err) => {
      if (err) {
        return res.status(500).json({ message: "خطأ في تسجيل الخروج" });
      }
      res.json({ message: "تم تسجيل الخروج بنجاح" });
    });
  });

  // GET /api/auth/me - Get current user
  app.get("/api/auth/me", (req, res) => {
    if (req.isAuthenticated()) {
      const user = req.user as User;
      const { password, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } else {
      res.status(401).json({ message: "غير مصرح" });
    }
  });

  // ============================================
  // Protected Admin Routes
  // ============================================  });

  // GET /api/admin/stats - Get admin dashboard statistics
  app.get("/api/admin/stats", isAuthenticated, async (req, res) => {
    try {
      const [bookings, contacts, trips, hotels, posts] = await Promise.all([
        storage.getBookings(),
        storage.getContacts(),
        storage.getTrips(),
        storage.getHotels(),
        storage.getBlogPosts(),
      ]);

      const thisMonth = new Date();
      thisMonth.setDate(1);
      thisMonth.setHours(0, 0, 0, 0);

      const bookingsThisMonth = bookings.filter((b: any) => {
        const createdAt = new Date(b.createdAt || 0);
        return createdAt >= thisMonth;
      });

      const unreadContacts = contacts.filter((c: any) => !c.isRead);

      const stats = {
        totalTrips: trips.length,
        totalBookings: bookings.length,
        bookingsThisMonth: bookingsThisMonth.length,
        unreadMessages: unreadContacts.length,
        totalHotels: hotels.length,
        totalPosts: posts.length,
        publishedPosts: posts.filter((p: any) => p.isPublished).length,
        recentBookings: bookings
          .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
          .slice(0, 5),
        recentContacts: contacts
          .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
          .slice(0, 5),
      };

      res.json(stats);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في جلب الإحصائيات", error: error.message });
    }
  });

  // GET /api/admin/bookings - List all bookings (admin only)
  app.get("/api/admin/bookings", isAuthenticated, async (_req, res) => {
    try {
      const bookings = await storage.getBookings();
      res.json(bookings);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في جلب الحجوزات", error: error.message });
    }
  });

  // PATCH /api/admin/bookings/:id - Update booking status (admin only)
  app.patch("/api/admin/bookings/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "معرف الحجز غير صالح" });
      }

      const { status } = req.body;
      if (!status || !['pending', 'confirmed', 'cancelled'].includes(status)) {
        return res.status(400).json({
          message: "الحالة غير صالحة. يجب أن تكون: pending, confirmed, أو cancelled"
        });
      }

      const booking = await storage.updateBookingStatus(id, status);
      if (!booking) {
        return res.status(404).json({ message: "الحجز غير موجود" });
      }

      res.json(booking);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في تحديث الحجز", error: error.message });
    }
  });

  // GET /api/admin/contacts - List all contact messages (admin only)
  app.get("/api/admin/contacts", isAuthenticated, async (_req, res) => {
    try {
      const contacts = await storage.getContacts();
      res.json(contacts);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في جلب الرسائل", error: error.message });
    }
  });

  // DELETE /api/admin/contacts/:id - Delete contact message (admin only)
  app.delete("/api/admin/contacts/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "معرف الرسالة غير صالح" });
      }

      const deleted = await storage.deleteContact(id);
      if (!deleted) {
        return res.status(404).json({ message: "الرسالة غير موجودة" });
      }
      res.json({ message: "تم حذف الرسالة بنجاح" });
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في حذف الرسالة", error: error.message });
    }
  });

  // ============================================
  // Admin Trips Management Routes
  // ============================================

  // Serve uploaded files
  app.use("/uploads", (req, res, next) => {
    const filePath = path.join(uploadDir, req.path);
    res.sendFile(filePath, (err) => {
      if (err) {
        res.status(404).json({ message: "الملف غير موجود" });
      }
    });
  });

  // POST /api/admin/upload - Upload image (admin only)
  app.post("/api/admin/upload", isAuthenticated, upload.single("image"), (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "لم يتم رفع أي صورة" });
      }
      const imageUrl = `/uploads/${req.file.filename}`;
      res.json({ url: imageUrl });
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في رفع الصورة", error: error.message });
    }
  });

  // POST /api/admin/trips - Create new trip (admin only)
  app.post("/api/admin/trips", isAuthenticated, async (req, res) => {
    try {
      log(`Trip creation request received: ${JSON.stringify(req.body).substring(0, 200)}...`);
      const validatedData = insertTripSchema.parse(req.body);
      const trip = await storage.createTrip(validatedData);
      res.status(201).json(trip);
    } catch (error: any) {
      if (error.name === 'ZodError') {
        log(`Zod validation error in trip creation: ${JSON.stringify(error.errors.slice(0, 3))}`);
        // Extract specific field errors from Zod and format them clearly
        const fieldErrors = error.errors.map((err: any) => {
          const field = err.path.join('.');
          const fieldLabels: Record<string, string> = {
            title: "عنوان الرحلة",
            departureDate: "تاريخ المغادرة",
            returnDate: "تاريخ العودة",
            departureCity: "مدينة المغادرة",
            hotelName: "اسم الفندق",
            price: "السعر",
            capacity: "السعة",
            daysCount: "عدد الأيام",
            image: "الصورة الرئيسية",
          };
          const fieldName = fieldLabels[field] || field;
          return `• ${fieldName}: ${err.message}`;
        });

        const errorMessage = `خطأ في البيانات المدخلة:\n${fieldErrors.join('\n')}`;
        log(`Sending error response: ${errorMessage}`);
        return res.status(400).json({
          message: errorMessage,
          fieldErrors: error.flatten().fieldErrors
        });
      }
      log(`Unexpected error in trip creation: ${error.message}`);
      res.status(500).json({ message: "خطأ في إنشاء الرحلة: " + error.message });
    }
  });

  // PUT /api/admin/trips/:id - Update trip (admin only)
  app.put("/api/admin/trips/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "معرف الرحلة غير صالح" });
      }

      log(`Updating trip ${id} with data:`, JSON.stringify(req.body));

      const updateData: any = {};
      if (req.body.title !== undefined) updateData.title = req.body.title;
      if (req.body.departureDate !== undefined) updateData.departureDate = req.body.departureDate;
      if (req.body.returnDate !== undefined) updateData.returnDate = req.body.returnDate;
      if (req.body.departureCity !== undefined) updateData.departureCity = req.body.departureCity;
      if (req.body.hotelName !== undefined) updateData.hotelName = req.body.hotelName;
      if (req.body.price !== undefined) updateData.price = Number(req.body.price);
      if (req.body.capacity !== undefined) updateData.capacity = Number(req.body.capacity);
      if (req.body.image !== undefined) updateData.image = req.body.image;
      if (req.body.daysCount !== undefined) updateData.daysCount = Number(req.body.daysCount);
      if (req.body.gatheringLocationUrl !== undefined) updateData.gatheringLocationUrl = req.body.gatheringLocationUrl || null;
      if (req.body.hotelLocationUrl !== undefined) updateData.hotelLocationUrl = req.body.hotelLocationUrl || null;
      if (req.body.secondaryImage !== undefined) updateData.secondaryImage = req.body.secondaryImage || null;
      if (req.body.showPrice !== undefined) updateData.showPrice = Boolean(req.body.showPrice);
      if (req.body.privateSingleRoomPrice !== undefined) updateData.privateSingleRoomPrice = req.body.privateSingleRoomPrice !== null ? Number(req.body.privateSingleRoomPrice) : null;
      if (req.body.privateDoubleRoomPrice !== undefined) updateData.privateDoubleRoomPrice = req.body.privateDoubleRoomPrice !== null ? Number(req.body.privateDoubleRoomPrice) : null;
      if (req.body.privateTripleRoomPrice !== undefined) updateData.privateTripleRoomPrice = req.body.privateTripleRoomPrice !== null ? Number(req.body.privateTripleRoomPrice) : null;
      if (req.body.madinahVisitPrice !== undefined) updateData.madinahVisitPrice = req.body.madinahVisitPrice !== null ? Number(req.body.madinahVisitPrice) : null;

      log(`Processed update data:`, JSON.stringify(updateData));

      const trip = await storage.updateTrip(id, updateData);
      if (!trip) {
        return res.status(404).json({ message: "الرحلة غير موجودة" });
      }

      res.json(trip);
    } catch (error: any) {
      log(`Error updating trip: ${error.message}`);
      res.status(500).json({ message: "خطأ في تحديث الرحلة", error: error.message });
    }
  });

  // DELETE /api/admin/trips/:id - Delete trip (admin only)
  app.delete("/api/admin/trips/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "معرف الرحلة غير صالح" });
      }

      const deleted = await storage.deleteTrip(id);
      if (!deleted) {
        return res.status(404).json({ message: "الرحلة غير موجودة" });
      }
      res.json({ message: "تم حذف الرحلة بنجاح" });
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في حذف الرحلة", error: error.message });
    }
  });

  // DELETE /api/admin/bookings/:id - Delete booking (admin only)
  app.delete("/api/admin/bookings/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "معرف الحجز غير صالح" });
      }

      const deleted = await storage.deleteBooking(id);
      if (!deleted) {
        return res.status(404).json({ message: "الحجز غير موجود" });
      }
      res.json({ message: "تم حذف الحجز بنجاح" });
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في حذف الحجز", error: error.message });
    }
  });

  // ============================================
  // Trip Features Routes
  // ============================================

  // GET /api/trips/:id/features - Get trip features (public)
  app.get("/api/trips/:id/features", async (req, res) => {
    try {
      const tripId = parseInt(req.params.id);
      if (isNaN(tripId)) {
        return res.status(400).json({ message: "معرف الرحلة غير صالح" });
      }

      const features = await storage.getTripFeatures(tripId);
      res.json(features);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في جلب مميزات الرحلة", error: error.message });
    }
  });

  // POST /api/admin/trips/:id/features - Add feature to trip (admin only)
  app.post("/api/admin/trips/:id/features", isAuthenticated, async (req, res) => {
    try {
      const tripId = parseInt(req.params.id);
      if (isNaN(tripId)) {
        return res.status(400).json({ message: "معرف الرحلة غير صالح" });
      }

      const trip = await storage.getTripById(tripId);
      if (!trip) {
        return res.status(404).json({ message: "الرحلة غير موجودة" });
      }

      const validatedData = insertTripFeatureSchema.parse({
        tripId,
        name: req.body.name,
        icon: req.body.icon || null,
      });

      const feature = await storage.createTripFeature(validatedData);
      res.status(201).json(feature);
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return res.status(400).json({
          message: "بيانات الميزة غير صالحة",
          errors: error.errors
        });
      }
      res.status(500).json({ message: "خطأ في إضافة الميزة", error: error.message });
    }
  });

  // DELETE /api/admin/trip-features/:id - Delete trip feature (admin only)
  app.delete("/api/admin/trip-features/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "معرف الميزة غير صالح" });
      }

      const deleted = await storage.deleteTripFeature(id);
      if (!deleted) {
        return res.status(404).json({ message: "الميزة غير موجودة" });
      }
      res.json({ message: "تم حذف الميزة بنجاح" });
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في حذف الميزة", error: error.message });
    }
  });

  // ============================================
  // Trip City Options Routes
  // ============================================

  // GET /api/trips/:id/city-options - Get trip city options (public)
  app.get("/api/trips/:id/city-options", async (req, res) => {
    try {
      const tripId = parseInt(req.params.id);
      if (isNaN(tripId)) {
        return res.status(400).json({ message: "معرف الرحلة غير صالح" });
      }

      const cityOptions = await storage.getTripCityOptions(tripId);
      res.json(cityOptions);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في جلب مدن المغادرة", error: error.message });
    }
  });

  // POST /api/admin/trips/:id/city-options - Add city option to trip (admin only)
  app.post("/api/admin/trips/:id/city-options", isAuthenticated, async (req, res) => {
    try {
      const tripId = parseInt(req.params.id);
      if (isNaN(tripId)) {
        return res.status(400).json({ message: "معرف الرحلة غير صالح" });
      }

      const trip = await storage.getTripById(tripId);
      if (!trip) {
        return res.status(404).json({ message: "الرحلة غير موجودة" });
      }

      const validatedData = insertTripCityOptionSchema.parse({
        tripId,
        cityName: req.body.cityName,
        gatheringLocationUrl: req.body.gatheringLocationUrl || null,
        price: Number(req.body.price),
      });

      const cityOption = await storage.createTripCityOption(validatedData);
      res.status(201).json(cityOption);
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return res.status(400).json({
          message: "بيانات المدينة غير صالحة",
          errors: error.errors
        });
      }
      res.status(500).json({ message: "خطأ في إضافة المدينة", error: error.message });
    }
  });

  // DELETE /api/admin/trip-city-options/:id - Delete trip city option (admin only)
  app.delete("/api/admin/trip-city-options/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "معرف المدينة غير صالح" });
      }

      const deleted = await storage.deleteTripCityOption(id);
      if (!deleted) {
        return res.status(404).json({ message: "المدينة غير موجودة" });
      }
      res.json({ message: "تم حذف المدينة بنجاح" });
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في حذف المدينة", error: error.message });
    }
  });

  // ============================================
  // Departure Cities Routes
  // ============================================

  // GET /api/departure-cities - Get all departure cities (public)
  app.get("/api/departure-cities", async (_req, res) => {
    try {
      const cities = await storage.getDepartureCities();
      res.json(cities);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في جلب المدن", error: error.message });
    }
  });

  // POST /api/admin/departure-cities - Add departure city (admin only)
  app.post("/api/admin/departure-cities", isAuthenticated, async (req, res) => {
    try {
      const validatedData = insertDepartureCitySchema.parse(req.body);
      const city = await storage.createDepartureCity(validatedData);
      res.status(201).json(city);
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return res.status(400).json({
          message: "بيانات المدينة غير صالحة",
          errors: error.errors
        });
      }
      if (error.code === '23505') {
        return res.status(400).json({ message: "اسم المدينة موجود مسبقاً" });
      }
      res.status(500).json({ message: "خطأ في إضافة المدينة", error: error.message });
    }
  });

  // PUT /api/admin/departure-cities/:id - Update departure city (admin only)
  app.put("/api/admin/departure-cities/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "معرف المدينة غير صالح" });
      }

      const validatedData = insertDepartureCitySchema.parse(req.body);
      const city = await storage.updateDepartureCity(id, validatedData);
      if (!city) {
        return res.status(404).json({ message: "المدينة غير موجودة" });
      }
      res.json(city);
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return res.status(400).json({
          message: "بيانات المدينة غير صالحة",
          errors: error.errors
        });
      }
      if (error.code === '23505') {
        return res.status(400).json({ message: "اسم المدينة موجود مسبقاً" });
      }
      res.status(500).json({ message: "خطأ في تحديث المدينة", error: error.message });
    }
  });

  // DELETE /api/admin/departure-cities/:id - Delete departure city (admin only)
  app.delete("/api/admin/departure-cities/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "معرف المدينة غير صالح" });
      }

      const deleted = await storage.deleteDepartureCity(id);
      if (!deleted) {
        return res.status(404).json({ message: "المدينة غير موجودة" });
      }
      res.json({ message: "تم حذف المدينة بنجاح" });
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في حذف المدينة", error: error.message });
    }
  });

  // ============================================
  // Fleet Routes
  // ============================================

  // GET /api/fleet - Get all fleet items (public)
  app.get("/api/fleet", async (_req, res) => {
    try {
      const fleetItems = await storage.getFleet();
      res.json(fleetItems);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في جلب الأسطول", error: error.message });
    }
  });

  // GET /api/fleet/:id - Get fleet item by id (public)
  app.get("/api/fleet/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "معرف المركبة غير صالح" });
      }

      const fleetItem = await storage.getFleetById(id);
      if (!fleetItem) {
        return res.status(404).json({ message: "المركبة غير موجودة" });
      }
      res.json(fleetItem);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في جلب المركبة", error: error.message });
    }
  });

  // POST /api/admin/fleet - Create fleet item (admin only)
  app.post("/api/admin/fleet", isAuthenticated, async (req, res) => {
    try {
      const validatedData = insertFleetSchema.parse(req.body);
      const fleetItem = await storage.createFleet(validatedData);
      res.status(201).json(fleetItem);
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return res.status(400).json({
          message: "بيانات المركبة غير صالحة",
          errors: error.errors
        });
      }
      res.status(500).json({ message: "خطأ في إضافة المركبة", error: error.message });
    }
  });

  // PUT /api/admin/fleet/:id - Update fleet item (admin only)
  app.put("/api/admin/fleet/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "معرف المركبة غير صالح" });
      }

      const updateData: any = {};
      if (req.body.name !== undefined) updateData.name = req.body.name;
      if (req.body.type !== undefined) updateData.type = req.body.type;
      if (req.body.description !== undefined) updateData.description = req.body.description;
      if (req.body.features !== undefined) updateData.features = req.body.features;
      if (req.body.image !== undefined) updateData.image = req.body.image;
      if (req.body.videoUrl !== undefined) updateData.videoUrl = req.body.videoUrl || null;

      const fleetItem = await storage.updateFleet(id, updateData);
      if (!fleetItem) {
        return res.status(404).json({ message: "المركبة غير موجودة" });
      }
      res.json(fleetItem);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في تحديث المركبة", error: error.message });
    }
  });

  // DELETE /api/admin/fleet/:id - Delete fleet item (admin only)
  app.delete("/api/admin/fleet/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "معرف المركبة غير صالح" });
      }

      const deleted = await storage.deleteFleet(id);
      if (!deleted) {
        return res.status(404).json({ message: "المركبة غير موجودة" });
      }
      res.json({ message: "تم حذف المركبة بنجاح" });
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في حذف المركبة", error: error.message });
    }
  });

  // ============================================
  // Hotels Routes
  // ============================================

  // GET /api/hotels - Get all hotels (public)
  app.get("/api/hotels", async (_req, res) => {
    try {
      const hotels = await storage.getHotels();
      res.json(hotels);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في جلب الفنادق", error: error.message });
    }
  });

  // GET /api/hotels/:id - Get hotel by id (public)
  app.get("/api/hotels/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "معرف الفندق غير صالح" });
      }

      const hotel = await storage.getHotelById(id);
      if (!hotel) {
        return res.status(404).json({ message: "الفندق غير موجود" });
      }
      res.json(hotel);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في جلب الفندق", error: error.message });
    }
  });

  // POST /api/admin/hotels - Create hotel (admin only)
  app.post("/api/admin/hotels", isAuthenticated, async (req, res) => {
    try {
      const validatedData = insertHotelSchema.parse(req.body);
      const hotel = await storage.createHotel(validatedData);
      res.status(201).json(hotel);
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return res.status(400).json({
          message: "بيانات الفندق غير صالحة",
          errors: error.errors
        });
      }
      res.status(500).json({ message: "خطأ في إضافة الفندق", error: error.message });
    }
  });

  // ============================================
  // Gallery Routes
  // ============================================

  // GET /api/gallery - Get all gallery items (public)
  app.get("/api/gallery", async (_req, res) => {
    try {
      const items = await storage.getGallery();
      res.json(items);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في جلب الصور", error: error.message });
    }
  });

  // POST /api/admin/gallery - Add gallery item (admin only)
  app.post("/api/admin/gallery", isAuthenticated, async (req, res) => {
    try {
      const validatedData = insertGallerySchema.parse(req.body);
      const item = await storage.createGallery(validatedData);
      res.status(201).json(item);
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return res.status(400).json({
          message: "بيانات الصورة غير صالحة",
          errors: error.errors
        });
      }
      res.status(500).json({ message: "خطأ في إضافة الصورة", error: error.message });
    }
  });

  // PUT /api/admin/gallery/:id - Update gallery item (admin only)
  app.put("/api/admin/gallery/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "معرف الصورة غير صالح" });
      }

      const updateData: any = {};
      if (req.body.title !== undefined) updateData.title = req.body.title;
      if (req.body.type !== undefined) updateData.type = req.body.type;
      if (req.body.url !== undefined) updateData.url = req.body.url;
      if (req.body.thumbnail !== undefined) updateData.thumbnail = req.body.thumbnail;
      if (req.body.tripName !== undefined) updateData.tripName = req.body.tripName;
      if (req.body.date !== undefined) updateData.date = req.body.date;

      const item = await storage.updateGallery(id, updateData);
      if (!item) {
        return res.status(404).json({ message: "الصورة غير موجودة" });
      }
      res.json(item);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في تحديث الصورة", error: error.message });
    }
  });

  // DELETE /api/admin/gallery/:id - Delete gallery item (admin only)
  app.delete("/api/admin/gallery/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "معرف الصورة غير صالح" });
      }

      const deleted = await storage.deleteGallery(id);
      if (!deleted) {
        return res.status(404).json({ message: "الصورة غير موجودة" });
      }
      res.json({ message: "تم حذف الصورة بنجاح" });
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في حذف الصورة", error: error.message });
    }
  });

  // ===== Hero Sections Routes =====
  // GET /api/hero-sections?page=home - Get hero sections (public)
  app.get("/api/hero-sections", async (req, res) => {
    try {
      const page = req.query.page as string | undefined;
      const heroSectionsList = await storage.getHeroSections(page);
      res.json(heroSectionsList);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في جلب البيانات", error: error.message });
    }
  });

  // GET /api/hero-sections/active/:page - Get active hero section for a page (public)
  app.get("/api/hero-sections/active/:page", async (req, res) => {
    try {
      const page = req.params.page;
      const heroSection = await storage.getActiveHeroSection(page);
      if (!heroSection) {
        return res.status(404).json({ message: "لا يوجد محتوى نشط" });
      }
      res.json(heroSection);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في جلب البيانات", error: error.message });
    }
  });

  // POST /api/admin/hero-sections - Create hero section (admin only)
  app.post("/api/admin/hero-sections", isAuthenticated, async (req, res) => {
    try {
      const newHeroSection = await storage.createHeroSection(req.body);
      res.status(201).json(newHeroSection);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في إضافة المحتوى", error: error.message });
    }
  });

  // PUT /api/admin/hero-sections/:id - Update hero section (admin only)
  app.put("/api/admin/hero-sections/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "معرف غير صالح" });
      }

      const updated = await storage.updateHeroSection(id, req.body);
      if (!updated) {
        return res.status(404).json({ message: "المحتوى غير موجود" });
      }
      res.json(updated);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في تحديث المحتوى", error: error.message });
    }
  });

  // DELETE /api/admin/hero-sections/:id - Delete hero section (admin only)
  app.delete("/api/admin/hero-sections/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "معرف غير صالح" });
      }

      const deleted = await storage.deleteHeroSection(id);
      if (!deleted) {
        return res.status(404).json({ message: "المحتوى غير موجود" });
      }
      res.json({ message: "تم حذف المحتوى بنجاح" });
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في حذف المحتوى", error: error.message });
    }
  });

  // PUT /api/admin/hotels/:id - Update hotel (admin only)
  app.put("/api/admin/hotels/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "معرف الفندق غير صالح" });
      }

      const updateData: any = {};
      if (req.body.name !== undefined) updateData.name = req.body.name;
      if (req.body.city !== undefined) updateData.city = req.body.city;
      if (req.body.description !== undefined) updateData.description = req.body.description;
      if (req.body.stars !== undefined) updateData.stars = Number(req.body.stars);
      if (req.body.distanceToHaram !== undefined) updateData.distanceToHaram = req.body.distanceToHaram;
      if (req.body.features !== undefined) updateData.features = req.body.features;
      if (req.body.images !== undefined) updateData.images = req.body.images;
      if (req.body.locationUrl !== undefined) updateData.locationUrl = req.body.locationUrl || null;

      const hotel = await storage.updateHotel(id, updateData);
      if (!hotel) {
        return res.status(404).json({ message: "الفندق غير موجود" });
      }
      res.json(hotel);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في تحديث الفندق", error: error.message });
    }
  });

  // DELETE /api/admin/hotels/:id - Delete hotel (admin only)
  app.delete("/api/admin/hotels/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "معرف الفندق غير صالح" });
      }

      const deleted = await storage.deleteHotel(id);
      if (!deleted) {
        return res.status(404).json({ message: "الفندق غير موجود" });
      }
      res.json({ message: "تم حذف الفندق بنجاح" });
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في حذف الفندق", error: error.message });
    }
  });

  // ==================== GALLERY ROUTES ====================

  // GET /api/gallery - Get all gallery items (public)
  app.get("/api/gallery", async (req, res) => {
    try {
      const items = await storage.getGallery();
      res.json(items);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في جلب عناصر المعرض", error: error.message });
    }
  });

  // GET /api/gallery/:id - Get gallery item by ID (public)
  app.get("/api/gallery/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "معرف العنصر غير صالح" });
      }

      const item = await storage.getGalleryById(id);
      if (!item) {
        return res.status(404).json({ message: "العنصر غير موجود" });
      }
      res.json(item);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في جلب العنصر", error: error.message });
    }
  });

  // POST /api/admin/gallery - Create gallery item (admin only)
  app.post("/api/admin/gallery", isAuthenticated, async (req, res) => {
    try {
      const parseResult = insertGallerySchema.safeParse(req.body);
      if (!parseResult.success) {
        return res.status(400).json({ message: "بيانات غير صالحة", errors: parseResult.error.errors });
      }
      const item = await storage.createGallery(parseResult.data);
      res.status(201).json(item);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في إضافة العنصر", error: error.message });
    }
  });

  // PUT /api/admin/gallery/:id - Update gallery item (admin only)
  app.put("/api/admin/gallery/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "معرف العنصر غير صالح" });
      }

      const updateData: any = {};
      if (req.body.title !== undefined) updateData.title = req.body.title;
      if (req.body.type !== undefined) updateData.type = req.body.type;
      if (req.body.url !== undefined) updateData.url = req.body.url;
      if (req.body.thumbnail !== undefined) updateData.thumbnail = req.body.thumbnail || null;
      if (req.body.tripName !== undefined) updateData.tripName = req.body.tripName || null;
      if (req.body.date !== undefined) updateData.date = req.body.date || null;

      const item = await storage.updateGallery(id, updateData);
      if (!item) {
        return res.status(404).json({ message: "العنصر غير موجود" });
      }
      res.json(item);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في تحديث العنصر", error: error.message });
    }
  });

  // DELETE /api/admin/gallery/:id - Delete gallery item (admin only)
  app.delete("/api/admin/gallery/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "معرف العنصر غير صالح" });
      }

      const deleted = await storage.deleteGallery(id);
      if (!deleted) {
        return res.status(404).json({ message: "العنصر غير موجود" });
      }
      res.json({ message: "تم حذف العنصر بنجاح" });
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في حذف العنصر", error: error.message });
    }
  });

  // ============================================
  // Contact Read Status Routes
  // ============================================

  // PATCH /api/admin/contacts/:id/read - Toggle contact read status (admin only)
  app.patch("/api/admin/contacts/:id/read", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "معرف الرسالة غير صالح" });
      }

      const { isRead } = req.body;
      if (typeof isRead !== 'boolean') {
        return res.status(400).json({ message: "يجب تحديد حالة القراءة" });
      }

      const contact = await storage.updateContactReadStatus(id, isRead);
      if (!contact) {
        return res.status(404).json({ message: "الرسالة غير موجودة" });
      }
      res.json(contact);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في تحديث حالة الرسالة", error: error.message });
    }
  });

  // ============================================
  // Company Info Routes
  // ============================================

  // GET /api/company-info - Get company info (public)
  app.get("/api/company-info", async (_req, res) => {
    try {
      const info = await storage.getCompanyInfo();
      res.json(info || null);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في جلب بيانات الشركة", error: error.message });
    }
  });

  // PUT /api/admin/company-info - Update company info (admin only)
  app.put("/api/admin/company-info", isAuthenticated, async (req, res) => {
    try {
      const validatedData = insertCompanyInfoSchema.parse(req.body);
      const info = await storage.updateCompanyInfo(validatedData);
      res.json(info);
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return res.status(400).json({
          message: "بيانات الشركة غير صالحة",
          errors: error.errors
        });
      }
      res.status(500).json({ message: "خطأ في تحديث بيانات الشركة", error: error.message });
    }
  });

  // ============================================
  // Services Routes
  // ============================================

  // GET /api/services - Get all services (public)
  app.get("/api/services", async (_req, res) => {
    try {
      const servicesList = await storage.getServices();
      res.json(servicesList);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في جلب الخدمات", error: error.message });
    }
  });

  // POST /api/admin/services - Create new service (admin only)
  app.post("/api/admin/services", isAuthenticated, async (req, res) => {
    try {
      const validatedData = insertServiceSchema.parse(req.body);
      const service = await storage.createService(validatedData);
      res.status(201).json(service);
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return res.status(400).json({
          message: "بيانات الخدمة غير صالحة",
          errors: error.errors
        });
      }
      res.status(500).json({ message: "خطأ في إنشاء الخدمة", error: error.message });
    }
  });

  // PUT /api/admin/services/:id - Update service (admin only)
  app.put("/api/admin/services/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "معرف الخدمة غير صالح" });
      }

      const updateData: any = {};
      if (req.body.title !== undefined) updateData.title = req.body.title;
      if (req.body.description !== undefined) updateData.description = req.body.description;
      if (req.body.icon !== undefined) updateData.icon = req.body.icon;
      if (req.body.order !== undefined) updateData.order = Number(req.body.order);

      const service = await storage.updateService(id, updateData);
      if (!service) {
        return res.status(404).json({ message: "الخدمة غير موجودة" });
      }
      res.json(service);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في تحديث الخدمة", error: error.message });
    }
  });

  // DELETE /api/admin/services/:id - Delete service (admin only)
  app.delete("/api/admin/services/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "معرف الخدمة غير صالح" });
      }

      const deleted = await storage.deleteService(id);
      if (!deleted) {
        return res.status(404).json({ message: "الخدمة غير موجودة" });
      }
      res.json({ message: "تم حذف الخدمة بنجاح" });
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في حذف الخدمة", error: error.message });
    }
  });

  // GET /api/why-choose-us - Get all why choose us items
  app.get("/api/why-choose-us", async (_req, res) => {
    try {
      const items = await storage.getWhyChooseUs();
      res.json(items);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في جلب البيانات", error: error.message });
    }
  });

  // POST /api/admin/why-choose-us - Create new item (admin only)
  app.post("/api/admin/why-choose-us", isAuthenticated, async (req, res) => {
    try {
      const validatedData = insertWhyChooseUsSchema.parse(req.body);
      const item = await storage.createWhyChooseUs(validatedData);
      res.status(201).json(item);
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return res.status(400).json({
          message: "بيانات غير صالحة",
          errors: error.errors
        });
      }
      res.status(500).json({ message: "خطأ في إنشاء العنصر", error: error.message });
    }
  });

  // PUT /api/admin/why-choose-us/:id - Update item (admin only)
  app.put("/api/admin/why-choose-us/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "معرف العنصر غير صالح" });
      }

      const updateData: any = {};
      if (req.body.title !== undefined) updateData.title = req.body.title;
      if (req.body.description !== undefined) updateData.description = req.body.description;
      if (req.body.icon !== undefined) updateData.icon = req.body.icon;
      if (req.body.order !== undefined) updateData.order = Number(req.body.order);

      const item = await storage.updateWhyChooseUs(id, updateData);
      if (!item) {
        return res.status(404).json({ message: "العنصر غير موجود" });
      }
      res.json(item);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في تحديث العنصر", error: error.message });
    }
  });

  // DELETE /api/admin/why-choose-us/:id - Delete item (admin only)
  app.delete("/api/admin/why-choose-us/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "معرف العنصر غير صالح" });
      }

      const deleted = await storage.deleteWhyChooseUs(id);
      if (!deleted) {
        return res.status(404).json({ message: "العنصر غير موجود" });
      }
      res.json({ message: "تم حذف العنصر بنجاح" });
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في حذف العنصر", error: error.message });
    }
  });

  // ============================================
  // Partners Routes
  // ============================================

  // GET /api/partners - Get all partners (public)
  app.get("/api/partners", async (_req, res) => {
    try {
      const partners = await storage.getPartners();
      res.json(partners);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في جلب الشركاء", error: error.message });
    }
  });

  // POST /api/admin/partners - Create new partner (admin only)
  app.post("/api/admin/partners", isAuthenticated, async (req, res) => {
    try {
      const validatedData = insertPartnerSchema.parse(req.body);
      const partner = await storage.createPartner(validatedData);
      res.status(201).json(partner);
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return res.status(400).json({
          message: "بيانات الشريك غير صالحة",
          errors: error.errors
        });
      }
      res.status(500).json({ message: "خطأ في إنشاء الشريك", error: error.message });
    }
  });

  // PUT /api/admin/partners/:id - Update partner (admin only)
  app.put("/api/admin/partners/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "معرف الشريك غير صالح" });
      }

      const updateData: any = {};
      if (req.body.name !== undefined) updateData.name = req.body.name;
      if (req.body.description !== undefined) updateData.description = req.body.description;
      if (req.body.image !== undefined) updateData.image = req.body.image;
      if (req.body.type !== undefined) updateData.type = req.body.type;
      if (req.body.order !== undefined) updateData.order = Number(req.body.order);

      const partner = await storage.updatePartner(id, updateData);
      if (!partner) {
        return res.status(404).json({ message: "الشريك غير موجود" });
      }
      res.json(partner);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في تحديث الشريك", error: error.message });
    }
  });

  // DELETE /api/admin/partners/:id - Delete partner (admin only)
  app.delete("/api/admin/partners/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "معرف الشريك غير صالح" });
      }

      const deleted = await storage.deletePartner(id);
      if (!deleted) {
        return res.status(404).json({ message: "الشريك غير موجود" });
      }
      res.json({ message: "تم حذف الشريك بنجاح" });
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في حذف الشريك", error: error.message });
    }
  });

  // ============================================
  // Testimonials Routes
  // ============================================

  // GET /api/testimonials - Get all testimonials (public)
  app.get("/api/testimonials", async (_req, res) => {
    try {
      const testimonials = await storage.getTestimonials();
      res.json(testimonials);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في جلب الشهادات", error: error.message });
    }
  });

  // POST /api/admin/testimonials - Create new testimonial (admin only)
  app.post("/api/admin/testimonials", isAuthenticated, async (req, res) => {
    try {
      const validatedData = insertTestimonialSchema.parse(req.body);
      const testimonial = await storage.createTestimonial(validatedData);
      res.status(201).json(testimonial);
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return res.status(400).json({
          message: "بيانات الشهادة غير صالحة",
          errors: error.errors
        });
      }
      res.status(500).json({ message: "خطأ في إنشاء الشهادة", error: error.message });
    }
  });

  // PUT /api/admin/testimonials/:id - Update testimonial (admin only)
  app.put("/api/admin/testimonials/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "معرف الشهادة غير صالح" });
      }

      const updateData: any = {};
      if (req.body.name !== undefined) updateData.name = req.body.name;
      if (req.body.role !== undefined) updateData.role = req.body.role;
      if (req.body.content !== undefined) updateData.content = req.body.content;
      if (req.body.rating !== undefined) updateData.rating = Number(req.body.rating);
      if (req.body.image !== undefined) updateData.image = req.body.image;
      if (req.body.order !== undefined) updateData.order = Number(req.body.order);

      const testimonial = await storage.updateTestimonial(id, updateData);
      if (!testimonial) {
        return res.status(404).json({ message: "الشهادة غير موجودة" });
      }
      res.json(testimonial);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في تحديث الشهادة", error: error.message });
    }
  });

  // DELETE /api/admin/testimonials/:id - Delete testimonial (admin only)
  app.delete("/api/admin/testimonials/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "معرف الشهادة غير صالح" });
      }

      const deleted = await storage.deleteTestimonial(id);
      if (!deleted) {
        return res.status(404).json({ message: "الشهادة غير موجودة" });
      }
      res.json({ message: "تم حذف الشهادة بنجاح" });
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في حذف الشهادة", error: error.message });
    }
  });

  // Site Settings
  app.get("/api/settings", async (_req, res) => {
    const settings = await storage.getSiteSettings();
    res.json(settings);
  });

  app.post("/api/settings", isAuthenticated, async (req, res) => {
    const { key, value } = req.body;
    if (!key) return res.status(400).json({ message: "Key is required" });

    try {
      const existing = await storage.getSiteSettingByKey(key);
      if (existing) {
        const updated = await storage.updateSiteSetting(key, value || '');
        res.json(updated);
      } else {
        // Create new setting with all required fields
        const created = await storage.createSiteSetting({
          key,
          value: value || '',
          type: 'text',
          group: 'general',
          label: key,
          description: null
        });
        res.json(created);
      }
    } catch (error: any) {
      console.error('Settings update error:', error);
      res.status(500).json({ message: error.message || 'Failed to save setting' });
    }
  });

  // Pages
  app.get("/api/pages", async (_req, res) => {
    const pages = await storage.getPages();
    res.json(pages);
  });

  app.get("/api/pages/:slug", async (req, res) => {
    const page = await storage.getPageBySlug(req.params.slug);
    if (!page) return res.status(404).json({ message: "Page not found" });
    res.json(page);
  });

  app.post("/api/pages", isAuthenticated, async (req, res) => {
    try {
      const page = await storage.createPage(req.body);
      res.json(page);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  });

  app.patch("/api/pages/:id", isAuthenticated, async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ message: "Invalid ID" });

    try {
      const page = await storage.updatePage(id, req.body);
      if (!page) return res.status(404).json({ message: "Page not found" });
      res.json(page);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  });

  app.delete("/api/pages/:id", isAuthenticated, async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ message: "Invalid ID" });

    const success = await storage.deletePage(id);
    if (!success) return res.status(404).json({ message: "Page not found" });
    res.sendStatus(204);
  });

  // Menu Items
  app.get("/api/menu-items", async (req, res) => {
    if (req.query.location) {
      const items = await storage.getMenuItemsByLocation(req.query.location as string);
      res.json(items);
    } else {
      const items = await storage.getMenuItems();
      res.json(items);
    }
  });

  app.post("/api/menu-items", isAuthenticated, async (req, res) => {
    try {
      const item = await storage.createMenuItem(req.body);
      res.json(item);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  });

  app.patch("/api/menu-items/:id", isAuthenticated, async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ message: "Invalid ID" });

    try {
      const item = await storage.updateMenuItem(id, req.body);
      if (!item) return res.status(404).json({ message: "Item not found" });
      res.json(item);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  });

  app.delete("/api/menu-items/:id", isAuthenticated, async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ message: "Invalid ID" });

    const success = await storage.deleteMenuItem(id);
    if (!success) return res.status(404).json({ message: "Item not found" });
    res.sendStatus(204);
  });

  // Users (Admin)
  app.get("/api/users", isAuthenticated, async (_req, res) => {
    const users = await storage.getUsers();
    res.json(users);
  });

  // Create User
  app.post("/api/users", isAuthenticated, async (req, res) => {
    try {
      if (req.user?.role !== "admin") {
        return res.status(403).json({ message: "Unauthorized" });
      }

      const { username, password, role } = req.body;
      if (!username || !password) {
        return res.status(400).json({ message: "Username and password are required" });
      }

      // Check if username exists
      const existing = await storage.getUserByUsername(username);
      if (existing) {
        return res.status(400).json({ message: "اسم المستخدم موجود مسبقاً" });
      }

      const user = await storage.createUser({
        username,
        password,
        role: role || "user"
      });

      res.status(201).json(user);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  // Update User (Role, Username, Password)
  app.patch("/api/users/:id", isAuthenticated, async (req, res) => {
    try {
      if (req.user?.role !== "admin") {
        return res.status(403).json({ message: "Unauthorized" });
      }

      const updateData: any = {};
      if (req.body.role) updateData.role = req.body.role;
      if (req.body.username) updateData.username = req.body.username;

      // Only update password if provided and not empty
      if (req.body.password && req.body.password.trim().length > 0) {
        updateData.password = req.body.password;
      }

      // Verify username uniqueness if changing username
      if (updateData.username) {
        const existing = await storage.getUserByUsername(updateData.username);
        if (existing && existing.id !== req.params.id) {
          return res.status(400).json({ message: "اسم المستخدم مستخدم بالفعل" });
        }
      }

      const user = await storage.updateUser(req.params.id, updateData);
      if (!user) return res.status(404).json({ message: "User not found" });
      res.json(user);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  });

  app.delete("/api/users/:id", isAuthenticated, async (req, res) => {
    if (req.user?.role !== "admin") {
      return res.status(403).json({ message: "Unauthorized" });
    }

    // Prevent deleting self
    if (req.user.id === req.params.id) {
      return res.status(400).json({ message: "Cannot delete yourself" });
    }

    const success = await storage.deleteUser(req.params.id);
    if (!success) return res.status(404).json({ message: "User not found" });
    res.sendStatus(204);
  });

  // ============================================
  // Hotels Routes
  // ============================================

  // GET /api/hotels - Get all hotels (public)
  app.get("/api/hotels", async (_req, res) => {
    try {
      const hotelsList = await storage.getHotels();
      res.json(hotelsList);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في جلب الفنادق", error: error.message });
    }
  });

  // GET /api/hotels/:id - Get hotel by ID
  app.get("/api/hotels/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) return res.status(400).json({ message: "Invalid ID" });
      const hotel = await storage.getHotelById(id);
      if (!hotel) return res.status(404).json({ message: "Hotel not found" });
      res.json(hotel);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching hotel", error: error.message });
    }
  });

  // POST /api/admin/hotels - Create new hotel (admin only)
  app.post("/api/admin/hotels", isAuthenticated, async (req, res) => {
    try {
      const validatedData = insertHotelSchema.parse(req.body);
      const hotel = await storage.createHotel(validatedData);
      res.status(201).json(hotel);
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return res.status(400).json({
          message: "بيانات الفندق غير صالحة",
          errors: error.errors
        });
      }
      res.status(500).json({ message: "خطأ في إنشاء الفندق", error: error.message });
    }
  });

  // PUT /api/admin/hotels/:id - Update hotel (admin only)
  app.put("/api/admin/hotels/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "معرف الفندق غير صالح" });
      }

      const hotel = await storage.updateHotel(id, req.body);
      if (!hotel) {
        return res.status(404).json({ message: "الفندق غير موجود" });
      }
      res.json(hotel);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في تحديث الفندق", error: error.message });
    }
  });

  // DELETE /api/admin/hotels/:id - Delete hotel (admin only)
  app.delete("/api/admin/hotels/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "معرف الفندق غير صالح" });
      }

      const deleted = await storage.deleteHotel(id);
      if (!deleted) {
        return res.status(404).json({ message: "الفندق غير موجود" });
      }
      res.json({ message: "تم حذف الفندق بنجاح" });
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في حذف الفندق", error: error.message });
    }
  });

  // ============================================
  // Blog Routes
  // ============================================

  // Public Blog Routes

  // GET /api/blog/categories - Get all categories
  app.get("/api/blog/categories", async (_req, res) => {
    try {
      const categories = await storage.getBlogCategories();
      res.json(categories);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في جلب التصنيفات", error: error.message });
    }
  });

  // GET /api/blog/posts - Get all published posts
  app.get("/api/blog/posts", async (req, res) => {
    try {
      const categoryId = req.query.categoryId ? parseInt(req.query.categoryId as string) : undefined;
      const publishedOnly = true;

      let posts;
      if (categoryId && !isNaN(categoryId)) {
        posts = await storage.getBlogPostsByCategory(categoryId, publishedOnly);
      } else {
        posts = await storage.getBlogPosts(publishedOnly);
      }
      res.json(posts);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في جلب المقالات", error: error.message });
    }
  });

  // GET /api/blog/posts/:slug - Get single post by slug
  app.get("/api/blog/posts/:slug", async (req, res) => {
    try {
      const post = await storage.getBlogPostBySlug(req.params.slug);
      if (!post) {
        return res.status(404).json({ message: "المقال غير موجود" });
      }

      // Check if published or admin
      if (!post.isPublished && !req.isAuthenticated()) {
        return res.status(404).json({ message: "المقال غير موجود" });
      }

      // Increment views
      await storage.incrementBlogPostViews(post.id);

      res.json(post);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في جلب المقال", error: error.message });
    }
  });

  // Admin Blog Routes

  // POST /api/admin/blog/categories - Create category
  app.post("/api/admin/blog/categories", isAuthenticated, async (req, res) => {
    try {
      const validatedData = insertBlogCategorySchema.parse(req.body);
      const category = await storage.createBlogCategory(validatedData);
      res.status(201).json(category);
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return res.status(400).json({ message: "بيانات التصنيف غير صالحة", errors: error.errors });
      }
      if (error.code === '23505') {
        return res.status(400).json({ message: "اسم التصنيف أو الرابط موجود مسبقاً" });
      }
      res.status(500).json({ message: "خطأ في إضافة التصنيف", error: error.message });
    }
  });

  // PUT /api/admin/blog/categories/:id - Update category
  app.put("/api/admin/blog/categories/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) return res.status(400).json({ message: "معرف التصنيف غير صالح" });

      const validatedData = insertBlogCategorySchema.partial().parse(req.body);
      const category = await storage.updateBlogCategory(id, validatedData);
      if (!category) return res.status(404).json({ message: "التصنيف غير موجود" });
      res.json(category);
    } catch (error: any) {
      if (error.code === '23505') {
        return res.status(400).json({ message: "اسم التصنيف أو الرابط موجود مسبقاً" });
      }
      res.status(500).json({ message: "خطأ في تحديث التصنيف", error: error.message });
    }
  });

  // DELETE /api/admin/blog/categories/:id - Delete category
  app.delete("/api/admin/blog/categories/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) return res.status(400).json({ message: "معرف التصنيف غير صالح" });

      const success = await storage.deleteBlogCategory(id);
      if (!success) return res.status(404).json({ message: "التصنيف غير موجود" });
      res.json({ message: "تم حذف التصنيف بنجاح" });
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في حذف التصنيف", error: error.message });
    }
  });

  // GET /api/admin/blog/posts - Get all posts (including unpublished)
  app.get("/api/admin/blog/posts", isAuthenticated, async (_req, res) => {
    try {
      const posts = await storage.getBlogPosts(false);
      res.json(posts);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في جلب المقالات", error: error.message });
    }
  });

  // POST /api/admin/blog/posts - Create post
  app.post("/api/admin/blog/posts", isAuthenticated, async (req, res) => {
    try {
      const validatedData = insertBlogPostSchema.parse(req.body);
      const post = await storage.createBlogPost(validatedData);
      res.status(201).json(post);
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return res.status(400).json({ message: "بيانات المقال غير صالحة", errors: error.errors });
      }
      if (error.code === '23505') {
        return res.status(400).json({ message: "رابط المقال موجود مسبقاً" });
      }
      res.status(500).json({ message: "خطأ في إضافة المقال", error: error.message });
    }
  });

  // PUT /api/admin/blog/posts/:id - Update post
  app.put("/api/admin/blog/posts/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) return res.status(400).json({ message: "معرف المقال غير صالح" });

      const validatedData = insertBlogPostSchema.partial().parse(req.body);
      const post = await storage.updateBlogPost(id, validatedData);
      if (!post) return res.status(404).json({ message: "المقال غير موجود" });
      res.json(post);
    } catch (error: any) {
      if (error.code === '23505') {
        return res.status(400).json({ message: "رابط المقال موجود مسبقاً" });
      }
      res.status(500).json({ message: "خطأ في تحديث المقال", error: error.message });
    }
  });

  // DELETE /api/admin/blog/posts/:id - Delete post
  app.delete("/api/admin/blog/posts/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) return res.status(400).json({ message: "معرف المقال غير صالح" });

      const success = await storage.deleteBlogPost(id);
      if (!success) return res.status(404).json({ message: "المقال غير موجود" });
      res.json({ message: "تم حذف المقال بنجاح" });
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في حذف المقال", error: error.message });
    }
  });

  // ============================================
  // نظام إدارة المناديب - Delegate Management System
  // ============================================

  // Middleware للتحقق من صلاحية المندوب
  const isDelegateAuthenticated = async (req: any, res: any, next: any) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "غير مصرح. يرجى تسجيل الدخول." });
    }

    const user = req.user as User;
    const delegate = await storage.getDelegateByUserId(user.id);

    if (!delegate) {
      return res.status(403).json({ message: "هذا الحساب ليس مندوباً مسجلاً" });
    }

    if (delegate.status !== 'active') {
      return res.status(403).json({ message: "حساب المندوب غير نشط" });
    }

    (req as any).delegate = delegate;
    next();
  };

  // ============================================
  // Admin Delegates Management Routes
  // ============================================

  // GET /api/admin/delegates - قائمة المناديب
  app.get("/api/admin/delegates", isAuthenticated, async (_req, res) => {
    try {
      const delegatesList = await storage.getDelegates();
      res.json(delegatesList);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في جلب المناديب", error: error.message });
    }
  });

  // GET /api/admin/delegates/:id - تفاصيل مندوب
  app.get("/api/admin/delegates/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "معرف المندوب غير صالح" });
      }

      const delegate = await storage.getDelegateById(id);
      if (!delegate) {
        return res.status(404).json({ message: "المندوب غير موجود" });
      }

      // جلب إحصائيات المندوب
      const stats = await storage.getDelegateStats(id);

      res.json({ ...delegate, stats });
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في جلب بيانات المندوب", error: error.message });
    }
  });

  // POST /api/admin/delegates - إنشاء مندوب جديد
  app.post("/api/admin/delegates", isAuthenticated, async (req, res) => {
    try {
      const { username, password, fullName, nationalId, phone, branch, commissionAmount, status } = req.body;

      // إنشاء حساب مستخدم للمندوب
      const existingUser = await storage.getUserByUsername(username);
      if (existingUser) {
        return res.status(400).json({ message: "اسم المستخدم موجود مسبقاً" });
      }

      const user = await storage.createUser({
        username,
        password,
        role: 'delegate'
      });

      // إنشاء بيانات المندوب
      const delegateData = insertDelegateSchema.parse({
        userId: user.id,
        fullName,
        nationalId,
        phone,
        branch,
        commissionAmount: commissionAmount || 100,
        status: status || 'active'
      });

      const delegate = await storage.createDelegate(delegateData);
      res.status(201).json(delegate);
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return res.status(400).json({ message: "بيانات المندوب غير صالحة", errors: error.errors });
      }
      res.status(500).json({ message: "خطأ في إنشاء المندوب", error: error.message });
    }
  });

  // PUT /api/admin/delegates/:id - تعديل مندوب
  app.put("/api/admin/delegates/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "معرف المندوب غير صالح" });
      }

      const { fullName, nationalId, phone, branch, commissionAmount, status, password } = req.body;

      // تحديث بيانات المندوب
      const updateData: any = {};
      if (fullName !== undefined) updateData.fullName = fullName;
      if (nationalId !== undefined) updateData.nationalId = nationalId;
      if (phone !== undefined) updateData.phone = phone;
      if (branch !== undefined) updateData.branch = branch;
      if (commissionAmount !== undefined) updateData.commissionAmount = commissionAmount;
      if (status !== undefined) updateData.status = status;

      const delegate = await storage.updateDelegate(id, updateData);
      if (!delegate) {
        return res.status(404).json({ message: "المندوب غير موجود" });
      }

      // تحديث كلمة المرور إذا تم توفيرها
      if (password) {
        await storage.updateUser(delegate.userId, { password });
      }

      res.json(delegate);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في تحديث المندوب", error: error.message });
    }
  });

  // DELETE /api/admin/delegates/:id - حذف مندوب
  app.delete("/api/admin/delegates/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "معرف المندوب غير صالح" });
      }

      const delegate = await storage.getDelegateById(id);
      if (!delegate) {
        return res.status(404).json({ message: "المندوب غير موجود" });
      }

      // حذف المندوب (سيحذف المستخدم تلقائياً بسبب cascade)
      await storage.deleteDelegate(id);
      // حذف المستخدم المرتبط
      await storage.deleteUser(delegate.userId);

      res.json({ message: "تم حذف المندوب بنجاح" });
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في حذف المندوب", error: error.message });
    }
  });

  // ============================================
  // Admin Pilgrims Management Routes
  // ============================================

  // GET /api/admin/pilgrims - قائمة المعتمرين
  app.get("/api/admin/pilgrims", isAuthenticated, async (req, res) => {
    try {
      const { delegateId, status } = req.query;

      let pilgrimsList = await storage.getPilgrims();

      // فلترة حسب المندوب
      if (delegateId) {
        pilgrimsList = pilgrimsList.filter(p => p.delegateId === parseInt(delegateId as string));
      }

      // فلترة حسب الحالة
      if (status) {
        pilgrimsList = pilgrimsList.filter(p => p.status === status);
      }

      res.json(pilgrimsList);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في جلب المعتمرين", error: error.message });
    }
  });

  // GET /api/admin/pilgrims/:id - تفاصيل معتمر
  app.get("/api/admin/pilgrims/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "معرف المعتمر غير صالح" });
      }

      const pilgrim = await storage.getPilgrimById(id);
      if (!pilgrim) {
        return res.status(404).json({ message: "المعتمر غير موجود" });
      }

      // جلب المندوب
      const delegate = await storage.getDelegateById(pilgrim.delegateId);

      // جلب سجل التعديلات
      const statusLogs = await storage.getStatusLogsByPilgrimId(id);

      res.json({ ...pilgrim, delegate, statusLogs });
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في جلب بيانات المعتمر", error: error.message });
    }
  });

  // PUT /api/admin/pilgrims/:id - تعديل معتمر (بما فيها الحالة)
  app.put("/api/admin/pilgrims/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "معرف المعتمر غير صالح" });
      }

      const pilgrim = await storage.getPilgrimById(id);
      if (!pilgrim) {
        return res.status(404).json({ message: "المعتمر غير موجود" });
      }

      const { status, statusReason, ...otherData } = req.body;
      const user = req.user as User;

      // إذا تم تغيير الحالة
      if (status && status !== pilgrim.status) {
        // التحقق من وجود سبب عند الإلغاء أو التعليق
        if ((status === 'cancelled' || status === 'pending') && !statusReason) {
          return res.status(400).json({ message: "يجب إدخال سبب الإلغاء أو التعليق" });
        }

        // تسجيل التغيير في السجل
        await storage.createStatusLog({
          pilgrimId: id,
          oldStatus: pilgrim.status,
          newStatus: status,
          reason: statusReason || null,
          changedBy: user.id
        });

        // إرسال إشعار للمندوب
        const statusLabels: Record<string, string> = {
          confirmed: 'مؤكد',
          pending: 'معلق',
          cancelled: 'ملغي'
        };

        await storage.createDelegateNotification({
          delegateId: pilgrim.delegateId,
          type: 'status_change',
          title: 'تغيير حالة معتمر',
          message: `تم تغيير حالة المعتمر "${pilgrim.fullName}" من "${statusLabels[pilgrim.status] || pilgrim.status}" إلى "${statusLabels[status] || status}"${statusReason ? `. السبب: ${statusReason}` : ''}`,
          relatedId: id
        });
      }

      // تحديث بيانات المعتمر
      const updateData = { ...otherData, status, statusReason };
      const updatedPilgrim = await storage.updatePilgrim(id, updateData);

      res.json(updatedPilgrim);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في تحديث المعتمر", error: error.message });
    }
  });

  // DELETE /api/admin/pilgrims/:id - حذف معتمر
  app.delete("/api/admin/pilgrims/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "معرف المعتمر غير صالح" });
      }

      const deleted = await storage.deletePilgrim(id);
      if (!deleted) {
        return res.status(404).json({ message: "المعتمر غير موجود" });
      }

      res.json({ message: "تم حذف المعتمر بنجاح" });
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في حذف المعتمر", error: error.message });
    }
  });

  // GET /api/admin/pilgrims/:id/logs - سجل تعديلات معتمر
  app.get("/api/admin/pilgrims/:id/logs", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "معرف المعتمر غير صالح" });
      }

      const logs = await storage.getStatusLogsByPilgrimId(id);
      res.json(logs);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في جلب سجل التعديلات", error: error.message });
    }
  });

  // ============================================
  // Admin Payments Routes
  // ============================================

  // GET /api/admin/delegate-payments - قائمة المدفوعات
  app.get("/api/admin/delegate-payments", isAuthenticated, async (req, res) => {
    try {
      const { delegateId } = req.query;
      const payments = delegateId
        ? await storage.getDelegatePayments(parseInt(delegateId as string))
        : await storage.getDelegatePayments();
      res.json(payments);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في جلب المدفوعات", error: error.message });
    }
  });

  // POST /api/admin/delegate-payments - تسجيل دفعة جديدة
  app.post("/api/admin/delegate-payments", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as User;
      const paymentData = insertDelegatePaymentSchema.parse({
        ...req.body,
        createdBy: user.id
      });

      const payment = await storage.createDelegatePayment(paymentData);

      // إرسال إشعار للمندوب
      const delegate = await storage.getDelegateById(paymentData.delegateId);
      if (delegate) {
        await storage.createDelegateNotification({
          delegateId: paymentData.delegateId,
          type: 'payment',
          title: paymentData.type === 'payment' ? 'تحويل مبلغ' : 'عملية مالية',
          message: `تم تسجيل عملية ${paymentData.type === 'payment' ? 'تحويل' : paymentData.type === 'deduction' ? 'خصم' : 'عمولة'} بمبلغ ${paymentData.amount} ريال${paymentData.description ? `. ${paymentData.description}` : ''}`,
          relatedId: payment.id
        });
      }

      res.status(201).json(payment);
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return res.status(400).json({ message: "بيانات الدفعة غير صالحة", errors: error.errors });
      }
      res.status(500).json({ message: "خطأ في تسجيل الدفعة", error: error.message });
    }
  });

  // GET /api/admin/delegate-stats/:id - إحصائيات مندوب
  app.get("/api/admin/delegate-stats/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "معرف المندوب غير صالح" });
      }

      const stats = await storage.getDelegateStats(id);
      res.json(stats);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في جلب الإحصائيات", error: error.message });
    }
  });

  // ============================================
  // Delegate Panel Routes (للمندوب فقط)
  // ============================================

  // GET /api/delegate/me - بياناتي
  app.get("/api/delegate/me", isDelegateAuthenticated, async (req: any, res) => {
    try {
      const delegate = req.delegate;
      const stats = await storage.getDelegateStats(delegate.id);
      const unreadCount = await storage.getUnreadNotificationsCount(delegate.id);

      res.json({
        ...delegate,
        stats,
        unreadNotifications: unreadCount
      });
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في جلب البيانات", error: error.message });
    }
  });

  // GET /api/delegate/pilgrims - معتمريني
  app.get("/api/delegate/pilgrims", isDelegateAuthenticated, async (req: any, res) => {
    try {
      const delegate = req.delegate;
      const pilgrimsList = await storage.getPilgrimsByDelegateId(delegate.id);
      res.json(pilgrimsList);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في جلب المعتمرين", error: error.message });
    }
  });

  // POST /api/delegate/pilgrims - تسجيل معتمر جديد
  app.post("/api/delegate/pilgrims", isDelegateAuthenticated, async (req: any, res) => {
    try {
      const delegate = req.delegate;

      const pilgrimData = insertPilgrimSchema.parse({
        ...req.body,
        delegateId: delegate.id
      });

      const pilgrim = await storage.createPilgrim(pilgrimData);

      // إرسال إشعار للمندوب
      await storage.createDelegateNotification({
        delegateId: delegate.id,
        type: 'new_pilgrim',
        title: 'تسجيل معتمر جديد',
        message: `تم تسجيل المعتمر "${pilgrim.fullName}" بنجاح`,
        relatedId: pilgrim.id
      });

      res.status(201).json(pilgrim);
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return res.status(400).json({ message: "بيانات المعتمر غير صالحة", errors: error.errors });
      }
      res.status(500).json({ message: "خطأ في تسجيل المعتمر", error: error.message });
    }
  });

  // GET /api/delegate/stats - إحصائياتي
  app.get("/api/delegate/stats", isDelegateAuthenticated, async (req: any, res) => {
    try {
      const delegate = req.delegate;
      const stats = await storage.getDelegateStats(delegate.id);
      res.json(stats);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في جلب الإحصائيات", error: error.message });
    }
  });

  // GET /api/delegate/notifications - إشعاراتي
  app.get("/api/delegate/notifications", isDelegateAuthenticated, async (req: any, res) => {
    try {
      const delegate = req.delegate;
      const notifications = await storage.getDelegateNotifications(delegate.id);
      res.json(notifications);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في جلب الإشعارات", error: error.message });
    }
  });

  // PUT /api/delegate/notifications/:id/read - قراءة إشعار
  app.put("/api/delegate/notifications/:id/read", isDelegateAuthenticated, async (req: any, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "معرف الإشعار غير صالح" });
      }

      const notification = await storage.markNotificationAsRead(id);
      if (!notification) {
        return res.status(404).json({ message: "الإشعار غير موجود" });
      }

      res.json(notification);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في تحديث الإشعار", error: error.message });
    }
  });

  // GET /api/delegate/payments - مدفوعاتي
  app.get("/api/delegate/payments", isDelegateAuthenticated, async (req: any, res) => {
    try {
      const delegate = req.delegate;
      const payments = await storage.getDelegatePayments(delegate.id);
      res.json(payments);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في جلب المدفوعات", error: error.message });
    }
  });

  // ============================================
  // نظام إدارة حركة الباصات وتأجيرها
  // ============================================

  // Transport Companies APIs
  app.get("/api/transport-companies", isAuthenticated, async (_req, res) => {
    try {
      const companies = await storage.getTransportCompanies();
      res.json(companies);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في جلب شركات النقل", error: error.message });
    }
  });

  app.get("/api/transport-companies/:id", isAuthenticated, async (req, res) => {
    try {
      const company = await storage.getTransportCompanyById(parseInt(req.params.id));
      if (!company) {
        return res.status(404).json({ message: "الشركة غير موجودة" });
      }
      res.json(company);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في جلب بيانات الشركة", error: error.message });
    }
  });

  app.post("/api/transport-companies", isAuthenticated, async (req, res) => {
    try {
      const company = await storage.createTransportCompany(req.body);
      await storage.createBusAuditLog({
        entityType: 'company',
        entityId: company.id,
        action: 'create',
        newValue: JSON.stringify(company),
        userId: req.user?.id,
      });
      res.status(201).json(company);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في إنشاء الشركة", error: error.message });
    }
  });

  app.put("/api/transport-companies/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const oldCompany = await storage.getTransportCompanyById(id);
      const company = await storage.updateTransportCompany(id, req.body);
      if (!company) {
        return res.status(404).json({ message: "الشركة غير موجودة" });
      }
      await storage.createBusAuditLog({
        entityType: 'company',
        entityId: id,
        action: 'update',
        oldValue: JSON.stringify(oldCompany),
        newValue: JSON.stringify(company),
        userId: req.user?.id,
      });
      res.json(company);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في تحديث الشركة", error: error.message });
    }
  });

  app.delete("/api/transport-companies/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const oldCompany = await storage.getTransportCompanyById(id);
      await storage.deleteTransportCompany(id);
      await storage.createBusAuditLog({
        entityType: 'company',
        entityId: id,
        action: 'delete',
        oldValue: JSON.stringify(oldCompany),
        userId: req.user?.id,
      });
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في حذف الشركة", error: error.message });
    }
  });

  // Buses APIs
  app.get("/api/buses", isAuthenticated, async (_req, res) => {
    try {
      const busesList = await storage.getBuses();
      res.json(busesList);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في جلب الباصات", error: error.message });
    }
  });

  app.get("/api/buses/:id", isAuthenticated, async (req, res) => {
    try {
      const bus = await storage.getBusById(parseInt(req.params.id));
      if (!bus) {
        return res.status(404).json({ message: "الباص غير موجود" });
      }
      res.json(bus);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في جلب بيانات الباص", error: error.message });
    }
  });

  app.post("/api/buses", isAuthenticated, async (req, res) => {
    try {
      const bus = await storage.createBus(req.body);
      await storage.createBusAuditLog({
        entityType: 'bus',
        entityId: bus.id,
        action: 'create',
        newValue: JSON.stringify(bus),
        userId: req.user?.id,
      });
      res.status(201).json(bus);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في إنشاء الباص", error: error.message });
    }
  });

  app.put("/api/buses/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const oldBus = await storage.getBusById(id);
      const bus = await storage.updateBus(id, req.body);
      if (!bus) {
        return res.status(404).json({ message: "الباص غير موجود" });
      }
      await storage.createBusAuditLog({
        entityType: 'bus',
        entityId: id,
        action: 'update',
        oldValue: JSON.stringify(oldBus),
        newValue: JSON.stringify(bus),
        userId: req.user?.id,
      });
      res.json(bus);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في تحديث الباص", error: error.message });
    }
  });

  app.delete("/api/buses/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const oldBus = await storage.getBusById(id);
      await storage.deleteBus(id);
      await storage.createBusAuditLog({
        entityType: 'bus',
        entityId: id,
        action: 'delete',
        oldValue: JSON.stringify(oldBus),
        userId: req.user?.id,
      });
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في حذف الباص", error: error.message });
    }
  });

  // Drivers APIs
  app.get("/api/drivers", isAuthenticated, async (_req, res) => {
    try {
      const driversList = await storage.getDrivers();
      res.json(driversList);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في جلب السائقين", error: error.message });
    }
  });

  app.get("/api/drivers/:id", isAuthenticated, async (req, res) => {
    try {
      const driver = await storage.getDriverById(parseInt(req.params.id));
      if (!driver) {
        return res.status(404).json({ message: "السائق غير موجود" });
      }
      res.json(driver);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في جلب بيانات السائق", error: error.message });
    }
  });

  app.post("/api/drivers", isAuthenticated, async (req, res) => {
    try {
      const driverData = { ...req.body };

      // Hash password if provided
      if (driverData.password) {
        const bcrypt = require('bcryptjs');
        driverData.password = await bcrypt.hash(driverData.password, 10);
      }

      const driver = await storage.createDriver(driverData);
      await storage.createBusAuditLog({
        entityType: 'driver',
        entityId: driver.id,
        action: 'create',
        newValue: JSON.stringify({ ...driver, password: undefined }),
        userId: req.user?.id,
      });

      // Don't return password in response
      const { password: _, ...driverWithoutPassword } = driver as any;
      res.status(201).json(driverWithoutPassword);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في إنشاء السائق", error: error.message });
    }
  });

  app.put("/api/drivers/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const oldDriver = await storage.getDriverById(id);

      const driverData = { ...req.body };

      // Hash password if provided and not empty, otherwise remove from update
      if (driverData.password && driverData.password.trim() !== '') {
        const bcrypt = require('bcryptjs');
        driverData.password = await bcrypt.hash(driverData.password, 10);
      } else {
        // Don't update password if empty
        delete driverData.password;
      }

      const driver = await storage.updateDriver(id, driverData);
      if (!driver) {
        return res.status(404).json({ message: "السائق غير موجود" });
      }
      await storage.createBusAuditLog({
        entityType: 'driver',
        entityId: id,
        action: 'update',
        oldValue: JSON.stringify({ ...oldDriver, password: undefined }),
        newValue: JSON.stringify({ ...driver, password: undefined }),
        userId: req.user?.id,
      });

      // Don't return password in response
      const { password: _, ...driverWithoutPassword } = driver as any;
      res.json(driverWithoutPassword);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في تحديث السائق", error: error.message });
    }
  });

  app.delete("/api/drivers/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const oldDriver = await storage.getDriverById(id);
      await storage.deleteDriver(id);
      await storage.createBusAuditLog({
        entityType: 'driver',
        entityId: id,
        action: 'delete',
        oldValue: JSON.stringify(oldDriver),
        userId: req.user?.id,
      });
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في حذف السائق", error: error.message });
    }
  });

  // Bus Trips APIs
  app.get("/api/bus-trips", isAuthenticated, async (_req, res) => {
    try {
      const tripsList = await storage.getBusTrips();
      res.json(tripsList);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في جلب رحلات الباصات", error: error.message });
    }
  });

  app.get("/api/bus-trips/:id", isAuthenticated, async (req, res) => {
    try {
      const trip = await storage.getBusTripById(parseInt(req.params.id));
      if (!trip) {
        return res.status(404).json({ message: "الرحلة غير موجودة" });
      }
      res.json(trip);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في جلب بيانات الرحلة", error: error.message });
    }
  });

  app.post("/api/bus-trips", isAuthenticated, async (req, res) => {
    try {
      const trip = await storage.createBusTrip(req.body);
      await storage.createBusAuditLog({
        entityType: 'trip',
        entityId: trip.id,
        action: 'create',
        newValue: JSON.stringify(trip),
        userId: req.user?.id,
      });
      res.status(201).json(trip);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في إنشاء الرحلة", error: error.message });
    }
  });

  app.put("/api/bus-trips/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const oldTrip = await storage.getBusTripById(id);
      const trip = await storage.updateBusTrip(id, req.body);
      if (!trip) {
        return res.status(404).json({ message: "الرحلة غير موجودة" });
      }
      await storage.createBusAuditLog({
        entityType: 'trip',
        entityId: id,
        action: 'update',
        oldValue: JSON.stringify(oldTrip),
        newValue: JSON.stringify(trip),
        userId: req.user?.id,
      });
      res.json(trip);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في تحديث الرحلة", error: error.message });
    }
  });

  app.delete("/api/bus-trips/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const oldTrip = await storage.getBusTripById(id);
      await storage.deleteBusTrip(id);
      await storage.createBusAuditLog({
        entityType: 'trip',
        entityId: id,
        action: 'delete',
        oldValue: JSON.stringify(oldTrip),
        userId: req.user?.id,
      });
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في حذف الرحلة", error: error.message });
    }
  });

  // Bus Rentals APIs
  app.get("/api/bus-rentals", isAuthenticated, async (_req, res) => {
    try {
      const rentalsList = await storage.getBusRentals();
      res.json(rentalsList);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في جلب عقود التأجير", error: error.message });
    }
  });

  app.get("/api/bus-rentals/:id", isAuthenticated, async (req, res) => {
    try {
      const rental = await storage.getBusRentalById(parseInt(req.params.id));
      if (!rental) {
        return res.status(404).json({ message: "العقد غير موجود" });
      }
      res.json(rental);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في جلب بيانات العقد", error: error.message });
    }
  });

  app.post("/api/bus-rentals", isAuthenticated, async (req, res) => {
    try {
      const rental = await storage.createBusRental(req.body);
      await storage.createBusAuditLog({
        entityType: 'rental',
        entityId: rental.id,
        action: 'create',
        newValue: JSON.stringify(rental),
        userId: req.user?.id,
      });
      res.status(201).json(rental);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في إنشاء العقد", error: error.message });
    }
  });

  app.put("/api/bus-rentals/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const oldRental = await storage.getBusRentalById(id);
      const rental = await storage.updateBusRental(id, req.body);
      if (!rental) {
        return res.status(404).json({ message: "العقد غير موجود" });
      }
      await storage.createBusAuditLog({
        entityType: 'rental',
        entityId: id,
        action: 'update',
        oldValue: JSON.stringify(oldRental),
        newValue: JSON.stringify(rental),
        userId: req.user?.id,
      });
      res.json(rental);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في تحديث العقد", error: error.message });
    }
  });

  app.delete("/api/bus-rentals/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const oldRental = await storage.getBusRentalById(id);
      await storage.deleteBusRental(id);
      await storage.createBusAuditLog({
        entityType: 'rental',
        entityId: id,
        action: 'delete',
        oldValue: JSON.stringify(oldRental),
        userId: req.user?.id,
      });
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في حذف العقد", error: error.message });
    }
  });

  // Bus Audit Logs API
  app.get("/api/bus-audit-logs", isAuthenticated, async (req, res) => {
    try {
      const { entityType, entityId } = req.query;
      const logs = await storage.getBusAuditLogs(
        entityType as string | undefined,
        entityId ? parseInt(entityId as string) : undefined
      );
      res.json(logs);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في جلب سجل التدقيق", error: error.message });
    }
  });

  // ============================================
  // Collection Points API
  // ============================================
  app.get("/api/collection-points", isAuthenticated, async (_req, res) => {
    try {
      const points = await db.select().from(collectionPoints).orderBy(collectionPoints.orderIndex);
      res.json(points);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في جلب نقاط التجمع", error: error.message });
    }
  });

  app.post("/api/collection-points", isAuthenticated, async (req, res) => {
    try {
      const [point] = await db.insert(collectionPoints).values(req.body).$returningId();
      res.status(201).json({ id: point.id, ...req.body });
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في إنشاء نقطة التجمع", error: error.message });
    }
  });

  app.put("/api/collection-points/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await db.update(collectionPoints).set(req.body).where(eq(collectionPoints.id, id));
      res.json({ id, ...req.body });
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في تحديث نقطة التجمع", error: error.message });
    }
  });

  app.delete("/api/collection-points/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await db.delete(collectionPoints).where(eq(collectionPoints.id, id));
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في حذف نقطة التجمع", error: error.message });
    }
  });

  // ============================================
  // Driver Alerts API
  // ============================================
  app.get("/api/driver-alerts", isAuthenticated, async (_req, res) => {
    try {
      const alerts = await db.select().from(driverAlerts).orderBy(desc(driverAlerts.createdAt));
      res.json(alerts);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في جلب البلاغات", error: error.message });
    }
  });

  app.put("/api/driver-alerts/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updateData: any = { ...req.body };
      if (req.body.status === "resolved" || req.body.status === "rejected") {
        updateData.resolvedBy = req.user?.id;
        updateData.resolvedAt = new Date();
      }
      await db.update(driverAlerts).set(updateData).where(eq(driverAlerts.id, id));
      res.json({ id, ...updateData });
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في تحديث البلاغ", error: error.message });
    }
  });

  // ============================================
  // Driver Reports API
  // ============================================
  app.get("/api/driver-reports/stats", isAuthenticated, async (_req, res) => {
    try {
      const [driversResult] = await db.execute(sql`SELECT COUNT(*) as total, SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) as active FROM drivers`);
      const [tripsResult] = await db.execute(sql`SELECT COUNT(*) as total, SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed FROM bus_trips`);
      const [pointsResult] = await db.execute(sql`SELECT COUNT(*) as total FROM collection_points`);
      const [alertsResult] = await db.execute(sql`SELECT COUNT(*) as total, SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending, SUM(CASE WHEN status = 'resolved' THEN 1 ELSE 0 END) as resolved FROM driver_alerts`);
      const [boardingResult] = await db.execute(sql`SELECT COUNT(*) as total, SUM(CASE WHEN status = 'boarded' THEN 1 ELSE 0 END) as boarded, SUM(CASE WHEN status = 'absent' THEN 1 ELSE 0 END) as absent FROM boarding_logs`);

      const drivers = (driversResult as any)[0] || { total: 0, active: 0 };
      const trips = (tripsResult as any)[0] || { total: 0, completed: 0 };
      const points = (pointsResult as any)[0] || { total: 0 };
      const alerts = (alertsResult as any)[0] || { total: 0, pending: 0, resolved: 0 };
      const boarding = (boardingResult as any)[0] || { total: 0, boarded: 0, absent: 0 };

      res.json({
        totalDrivers: Number(drivers.total) || 0,
        activeDrivers: Number(drivers.active) || 0,
        totalTrips: Number(trips.total) || 0,
        completedTrips: Number(trips.completed) || 0,
        totalCollectionPoints: Number(points.total) || 0,
        totalAlerts: Number(alerts.total) || 0,
        pendingAlerts: Number(alerts.pending) || 0,
        resolvedAlerts: Number(alerts.resolved) || 0,
        totalBoardings: Number(boarding.total) || 0,
        boardedCount: Number(boarding.boarded) || 0,
        absentCount: Number(boarding.absent) || 0,
      });
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في جلب الإحصائيات", error: error.message });
    }
  });

  app.get("/api/driver-reports/alerts-summary", isAuthenticated, async (_req, res) => {
    try {
      const [results] = await db.execute(sql`SELECT alert_type as type, COUNT(*) as count FROM driver_alerts GROUP BY alert_type`);
      res.json(results || []);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في جلب ملخص البلاغات", error: error.message });
    }
  });

  app.get("/api/driver-reports/trips-summary", isAuthenticated, async (_req, res) => {
    try {
      const [results] = await db.execute(sql`
        SELECT 
          bt.id,
          b.bus_number as busNumber,
          bt.departure_date as departureDate,
          bt.from_location as fromLocation,
          bt.to_location as toLocation,
          COALESCE(bt.pilgrims_count, 0) as expectedPassengers,
          COALESCE((SELECT COUNT(*) FROM boarding_logs bl WHERE bl.bus_trip_id = bt.id AND bl.status = 'boarded'), 0) as actualBoarded,
          COALESCE((SELECT COUNT(*) FROM boarding_logs bl WHERE bl.bus_trip_id = bt.id AND bl.status = 'absent'), 0) as absentCount
        FROM bus_trips bt
        LEFT JOIN buses b ON bt.bus_id = b.id
        ORDER BY bt.departure_date DESC
        LIMIT 50
      `);
      res.json(results || []);
    } catch (error: any) {
      res.status(500).json({ message: "خطأ في جلب ملخص الرحلات", error: error.message });
    }
  });

  return httpServer;
}
