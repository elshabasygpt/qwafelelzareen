import { Router } from "express";
import { db } from "./db";
import {
    drivers, busTrips, buses, trips, collectionPoints,
    pilgrimCollectionPoints, pilgrims, boardingLogs,
    driverAlerts, driverAuditLogs
} from "@shared/schema";
import { eq, and, desc, sql } from "drizzle-orm";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || "driver-secret-key";

// Middleware to verify driver token
const verifyDriverToken = (req: any, res: any, next: any) => {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith("Bearer ")) {
        return res.status(401).json({ message: "Unauthorized" });
    }

    const token = authHeader.split(" ")[1];
    try {
        const decoded = jwt.verify(token, JWT_SECRET) as { driverId: number };
        req.driverId = decoded.driverId;
        next();
    } catch (error) {
        return res.status(401).json({ message: "Invalid token" });
    }
};

// Driver Login
router.post("/login", async (req, res) => {
    try {
        const { username, password } = req.body;

        const [driver] = await db
            .select()
            .from(drivers)
            .where(eq(drivers.username, username))
            .limit(1);

        if (!driver || !driver.password) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        const validPassword = await bcrypt.compare(password, driver.password);
        if (!validPassword) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        if (driver.status !== "active") {
            return res.status(403).json({ message: "Account is not active" });
        }

        const token = jwt.sign({ driverId: driver.id }, JWT_SECRET, { expiresIn: "7d" });

        // Log audit
        await db.insert(driverAuditLogs).values({
            userType: "driver",
            userId: String(driver.id),
            actionType: "login",
            entityType: "driver",
            entityId: driver.id,
            details: JSON.stringify({ timestamp: new Date() })
        });

        res.json({
            token,
            driver: {
                id: driver.id,
                fullName: driver.fullName,
                phone: driver.phone,
                languagePreference: driver.languagePreference || "ar"
            }
        });
    } catch (error) {
        console.error("Driver login error:", error);
        res.status(500).json({ message: "Server error" });
    }
});

// Get driver's trips
router.get("/trips", verifyDriverToken, async (req: any, res) => {
    try {
        const driverTrips = await db
            .select({
                id: busTrips.id,
                busId: busTrips.busId,
                departureDate: busTrips.departureDate,
                departureTime: busTrips.departureTime,
                fromLocation: busTrips.fromLocation,
                toLocation: busTrips.toLocation,
                pilgrimsCount: busTrips.pilgrimsCount,
                status: busTrips.status,
                busNumber: buses.busNumber
            })
            .from(busTrips)
            .leftJoin(buses, eq(busTrips.busId, buses.id))
            .where(eq(busTrips.primaryDriverId, req.driverId))
            .orderBy(desc(busTrips.departureDate));

        res.json(driverTrips);
    } catch (error) {
        console.error("Error fetching driver trips:", error);
        res.status(500).json({ message: "Server error" });
    }
});

// Get trip details with collection points
router.get("/trips/:id", verifyDriverToken, async (req: any, res) => {
    try {
        const tripId = parseInt(req.params.id);

        // Get trip info
        const [trip] = await db
            .select({
                id: busTrips.id,
                busId: busTrips.busId,
                departureDate: busTrips.departureDate,
                departureTime: busTrips.departureTime,
                fromLocation: busTrips.fromLocation,
                toLocation: busTrips.toLocation,
                pilgrimsCount: busTrips.pilgrimsCount,
                status: busTrips.status,
                busNumber: buses.busNumber
            })
            .from(busTrips)
            .leftJoin(buses, eq(busTrips.busId, buses.id))
            .where(and(
                eq(busTrips.id, tripId),
                eq(busTrips.primaryDriverId, req.driverId)
            ))
            .limit(1);

        if (!trip) {
            return res.status(404).json({ message: "Trip not found" });
        }

        // Get collection points
        const points = await db
            .select()
            .from(collectionPoints)
            .where(eq(collectionPoints.busTripId, tripId))
            .orderBy(collectionPoints.orderIndex);

        // Get pilgrims for each point
        const pointsWithPilgrims = await Promise.all(points.map(async (point: any) => {
            const pilgrimsList = await db
                .select({
                    id: pilgrims.id,
                    fullName: pilgrims.fullName,
                    nationalId: pilgrims.nationalId,
                    phone: pilgrims.phone,
                    nationality: pilgrims.nationality,
                    notes: pilgrims.notes
                })
                .from(pilgrimCollectionPoints)
                .leftJoin(pilgrims, eq(pilgrimCollectionPoints.pilgrimId, pilgrims.id))
                .where(eq(pilgrimCollectionPoints.collectionPointId, point.id));

            // Get boarding status for each pilgrim
            const pilgrimsWithStatus = await Promise.all(pilgrimsList.map(async (p: any) => {
                const [boarding] = await db
                    .select({ status: boardingLogs.status })
                    .from(boardingLogs)
                    .where(and(
                        eq(boardingLogs.pilgrimId, p.id!),
                        eq(boardingLogs.busTripId, tripId)
                    ))
                    .limit(1);

                return {
                    ...p,
                    boardingStatus: boarding?.status || null
                };
            }));

            return {
                ...point,
                pilgrims: pilgrimsWithStatus
            };
        }));

        res.json({
            ...trip,
            collectionPoints: pointsWithPilgrims
        });
    } catch (error) {
        console.error("Error fetching trip details:", error);
        res.status(500).json({ message: "Server error" });
    }
});

// Record boarding
router.post("/boarding", verifyDriverToken, async (req: any, res) => {
    try {
        const { pilgrimId, tripId, status, gpsLatitude, gpsLongitude } = req.body;

        // Get bus trip info
        const [busTrip] = await db
            .select()
            .from(busTrips)
            .where(eq(busTrips.id, tripId))
            .limit(1);

        // Check if already recorded
        const [existing] = await db
            .select()
            .from(boardingLogs)
            .where(and(
                eq(boardingLogs.pilgrimId, pilgrimId),
                eq(boardingLogs.busTripId, tripId)
            ))
            .limit(1);

        if (existing) {
            // Update existing
            await db
                .update(boardingLogs)
                .set({ status, gpsLatitude, gpsLongitude })
                .where(eq(boardingLogs.id, existing.id));
        } else {
            // Create new
            await db.insert(boardingLogs).values({
                pilgrimId,
                tripId: busTrip?.tripId || tripId,
                busTripId: tripId,
                busId: busTrip?.busId,
                driverId: req.driverId,
                status,
                gpsLatitude,
                gpsLongitude
            });
        }

        // Log audit
        await db.insert(driverAuditLogs).values({
            userType: "driver",
            userId: String(req.driverId),
            actionType: "boarding_record",
            entityType: "pilgrim",
            entityId: pilgrimId,
            details: JSON.stringify({ tripId, status, gpsLatitude, gpsLongitude })
        });

        res.json({ success: true });
    } catch (error) {
        console.error("Error recording boarding:", error);
        res.status(500).json({ message: "Server error" });
    }
});

// Get driver alerts
router.get("/alerts", verifyDriverToken, async (req: any, res) => {
    try {
        const alerts = await db
            .select()
            .from(driverAlerts)
            .where(eq(driverAlerts.driverId, req.driverId))
            .orderBy(desc(driverAlerts.createdAt));

        res.json(alerts);
    } catch (error) {
        console.error("Error fetching alerts:", error);
        res.status(500).json({ message: "Server error" });
    }
});

// Create alert
router.post("/alerts", verifyDriverToken, async (req: any, res) => {
    try {
        const { alertType, description, tripId, pilgrimId } = req.body;

        const [alert] = await db.insert(driverAlerts).values({
            driverId: req.driverId,
            alertType,
            description,
            tripId,
            pilgrimId
        }).$returningId();

        // Log audit
        await db.insert(driverAuditLogs).values({
            userType: "driver",
            userId: String(req.driverId),
            actionType: "alert_created",
            entityType: "alert",
            entityId: alert.id,
            details: JSON.stringify({ alertType, description })
        });

        res.json({ id: alert.id, success: true });
    } catch (error) {
        console.error("Error creating alert:", error);
        res.status(500).json({ message: "Server error" });
    }
});

// Update language preference
router.put("/language", verifyDriverToken, async (req: any, res) => {
    try {
        const { language } = req.body;

        await db
            .update(drivers)
            .set({ languagePreference: language })
            .where(eq(drivers.id, req.driverId));

        res.json({ success: true });
    } catch (error) {
        console.error("Error updating language:", error);
        res.status(500).json({ message: "Server error" });
    }
});

export default router;
