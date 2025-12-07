import type { Express } from "express";
import { type Server } from "http";
import { storage } from "./storage";
import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import session from "express-session";
import { insertBookingSchema, insertContactSchema, insertTripSchema, insertTripFeatureSchema, insertTripCityOptionSchema, insertDepartureCitySchema, insertFleetSchema, insertHotelSchema, insertGallerySchema, insertCompanyInfoSchema, insertServiceSchema, insertWhyChooseUsSchema, insertPartnerSchema, insertTestimonialSchema, type User } from "@shared/schema";
import multer from "multer";
import path from "path";
import fs from "fs";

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

        // In production, you should hash passwords using bcrypt
        // For now, we're doing simple comparison
        if (user.password !== password) {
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
        return res.status(400).json({ 
          message: "بيانات الحجز غير صالحة", 
          errors: error.errors 
        });
      }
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
  // ============================================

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
      const validatedData = insertTripSchema.parse(req.body);
      const trip = await storage.createTrip(validatedData);
      res.status(201).json(trip);
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return res.status(400).json({ 
          message: "بيانات الرحلة غير صالحة", 
          errors: error.errors 
        });
      }
      res.status(500).json({ message: "خطأ في إنشاء الرحلة", error: error.message });
    }
  });

  // PUT /api/admin/trips/:id - Update trip (admin only)
  app.put("/api/admin/trips/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "معرف الرحلة غير صالح" });
      }

      const updateData: any = {};
      if (req.body.title !== undefined) updateData.title = req.body.title;
      if (req.body.departureDate !== undefined) updateData.departureDate = req.body.departureDate;
      if (req.body.returnDate !== undefined) updateData.returnDate = req.body.returnDate;
      if (req.body.departureCity !== undefined) updateData.departureCity = req.body.departureCity;
      if (req.body.hotelName !== undefined) updateData.hotelName = req.body.hotelName;
      if (req.body.price !== undefined) updateData.price = String(req.body.price);
      if (req.body.capacity !== undefined) updateData.capacity = Number(req.body.capacity);
      if (req.body.image !== undefined) updateData.image = req.body.image;
      if (req.body.daysCount !== undefined) updateData.daysCount = Number(req.body.daysCount);
      if (req.body.gatheringLocationUrl !== undefined) updateData.gatheringLocationUrl = req.body.gatheringLocationUrl || null;
      if (req.body.hotelLocationUrl !== undefined) updateData.hotelLocationUrl = req.body.hotelLocationUrl || null;
      if (req.body.secondaryImage !== undefined) updateData.secondaryImage = req.body.secondaryImage || null;
      if (req.body.showPrice !== undefined) updateData.showPrice = Boolean(req.body.showPrice);

      const trip = await storage.updateTrip(id, updateData);
      if (!trip) {
        return res.status(404).json({ message: "الرحلة غير موجودة" });
      }

      res.json(trip);
    } catch (error: any) {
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
        price: String(req.body.price),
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

  return httpServer;
}
