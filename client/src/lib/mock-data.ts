
export type Trip = {
  id: number;
  title: string;
  date: string;
  departure_city: 'Abha' | 'Khamis Mushait' | 'Jazan';
  hotel_name: string;
  price: number;
  capacity: number;
  image: string;
};

export type Booking = {
  id: number;
  trip_id: number;
  customer_name: string;
  national_id: string;
  phone: string;
  passengers_count: number;
  status: 'pending' | 'confirmed' | 'cancelled';
  created_at: string;
};

export const TRIPS: Trip[] = [
  {
    id: 1,
    title: "رحلة العمرة الميسرة - نهاية الأسبوع",
    date: "2025-06-15",
    departure_city: "Abha",
    hotel_name: "فندق ساعة مكة فيرمونت",
    price: 450,
    capacity: 50,
    image: "https://images.unsplash.com/photo-1565552629477-e254f3a56752?auto=format&fit=crop&q=80"
  },
  {
    id: 2,
    title: "رحلة روحانية من جازان",
    date: "2025-06-20",
    departure_city: "Jazan",
    hotel_name: "فندق بولمان زمزم المدينة",
    price: 550,
    capacity: 45,
    image: "https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?auto=format&fit=crop&q=80"
  },
  {
    id: 3,
    title: "رحلة خميس مشيط الشاملة",
    date: "2025-07-01",
    departure_city: "Khamis Mushait",
    hotel_name: "فندق سويس أوتيل المقام",
    price: 600,
    capacity: 50,
    image: "https://images.unsplash.com/photo-1537161192133-67b4a7022d31?auto=format&fit=crop&q=80"
  }
];

// Initial mock bookings
export const INITIAL_BOOKINGS: Booking[] = [
  {
    id: 101,
    trip_id: 1,
    customer_name: "أحمد محمد القحطاني",
    national_id: "1012345678",
    phone: "0501234567",
    passengers_count: 2,
    status: "confirmed",
    created_at: "2025-05-20"
  },
  {
    id: 102,
    trip_id: 2,
    customer_name: "خالد علي عسيري",
    national_id: "1098765432",
    phone: "0559876543",
    passengers_count: 4,
    status: "pending",
    created_at: "2025-05-22"
  }
];
