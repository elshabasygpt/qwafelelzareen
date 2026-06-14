type Trip = {
  id: number;
  title: string;
  departureDate: string;
  returnDate: string;
  departureCity: string;
  hotelName: string;
  price: number;
  capacity: number;
  image: string;
  secondaryImage: string | null;
  daysCount: number;
  gatheringLocationUrl: string | null;
  hotelLocationUrl: string | null;
  showPrice: number;
  privateSingleRoomPrice: number | null;
  privateDoubleRoomPrice: number | null;
  privateTripleRoomPrice: number | null;
  madinahVisitPrice: number | null;
};

type TripFeature = {
  id: number;
  tripId: number;
  name: string;
  icon: string | null;
};

type TripCityOption = {
  id: number;
  tripId: number;
  cityName: string;
  gatheringLocationUrl: string | null;
  price: string;
};

type Booking = {
  id: number;
  tripId: number;
  customerName: string;
  nationalId: string;
  nationality: string | null;
  phone: string;
  passengersCount: number;
  adultsCount: number;
  childrenCount: number;
  infantsCount: number;
  childrenAges: string | null;
  additionalPassengers: string | null;
  departureCity: string | null;
  roomType: string;
  madinahVisit: boolean;
  status: 'pending' | 'confirmed' | 'cancelled';
  createdAt: string;
};

type Contact = {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  isRead: boolean;
  createdAt: string;
};

type CompanyInfo = {
  id: number;
  phone1: string;
  phone2: string | null;
  email1: string;
  email2: string | null;
  address: string;
  city: string;
  workHoursWeekdays: string;
  workHoursFriday: string | null;
  mapUrl: string | null;
  whatsapp: string | null;
};

type DepartureCity = {
  id: number;
  name: string;
  createdAt: string;
};

type Fleet = {
  id: number;
  name: string;
  type: 'company' | 'private';
  description: string;
  features: string[];
  images: string[];
  videoUrl: string | null;
  createdAt: string;
};

type Hotel = {
  id: number;
  name: string;
  city: string;
  description: string;
  stars: number;
  distanceToHaram: string;
  features: string[];
  images: string[];
  locationUrl: string | null;
  createdAt: string;
};

type Gallery = {
  id: number;
  title: string;
  type: string;
  url: string;
  thumbnail: string | null;
  tripName: string | null;
  date: string | null;
  createdAt: string;
};

type Service = {
  id: number;
  title: string;
  description: string;
  icon: string;
  order: number;
  createdAt: string;
};

type WhyChooseUs = {
  id: number;
  title: string;
  description: string;
  icon: string;
  order: number;
  createdAt: string;
};

type Partner = {
  id: number;
  name: string;
  description: string;
  image: string;
  type: 'success' | 'charity' | 'supporter';
  order: number;
  createdAt: string;
};

type Testimonial = {
  id: number;
  name: string;
  role: string;
  content: string;
  rating: number;
  image: string;
  order: number;
  createdAt: string;
};

export const api = {
  upload: async (file: File): Promise<{ url: string }> => {
    const formData = new FormData();
    formData.append('image', file);
    const res = await fetch('/api/admin/upload', {
      method: 'POST',
      body: formData,
    });
    if (!res.ok) {
      const error = await res.json();
      throw new Error(error.message || 'Failed to upload image');
    }
    return res.json();
  },

  admin: {
    getStats: async (): Promise<any> => {
      const res = await fetch('/api/admin/stats');
      if (!res.ok) throw new Error('Failed to fetch admin stats');
      return res.json();
    },
  },

  trips: {
    getAll: async (): Promise<Trip[]> => {
      const res = await fetch('/api/trips');
      if (!res.ok) throw new Error('Failed to fetch trips');
      return res.json();
    },
    getById: async (id: number): Promise<Trip> => {
      const res = await fetch(`/api/trips/${id}`);
      if (!res.ok) throw new Error('Failed to fetch trip');
      return res.json();
    },
    create: async (data: {
      title: string;
      departureDate: string;
      returnDate: string;
      departureCity: string;
      hotelName: string;
      price: number;
      capacity: number;
      image: string;
      secondaryImage?: string;
      daysCount: number;
      gatheringLocationUrl?: string;
      hotelLocationUrl?: string;
      showPrice?: number;
      privateSingleRoomPrice?: number | null;
      privateDoubleRoomPrice?: number | null;
      privateTripleRoomPrice?: number | null;
      madinahVisitPrice?: number | null;
    }) => {
      const res = await fetch('/api/admin/trips', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const error = await res.json();
        console.error('Trip creation error response:', error);
        const errorMessage = error.message || 'Failed to create trip';
        console.error('Throwing error:', errorMessage);
        const err = new Error(errorMessage) as any;
        err.fieldErrors = error.fieldErrors;
        throw err;
      }
      return res.json();
    },
    update: async (id: number, data: Partial<{
      title: string;
      departureDate: string;
      returnDate: string;
      departureCity: string;
      hotelName: string;
      price: number;
      capacity: number;
      image: string;
      secondaryImage: string | null;
      daysCount: number;
      gatheringLocationUrl: string | null;
      hotelLocationUrl: string | null;
      showPrice: number;
      privateSingleRoomPrice: number | null;
      privateDoubleRoomPrice: number | null;
      privateTripleRoomPrice: number | null;
      madinahVisitPrice: number | null;
    }>) => {
      const res = await fetch(`/api/admin/trips/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to update trip');
      }
      return res.json();
    },
    delete: async (id: number) => {
      const res = await fetch(`/api/admin/trips/${id}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to delete trip');
      }
      return res.json();
    },
  },

  tripFeatures: {
    getByTripId: async (tripId: number): Promise<TripFeature[]> => {
      const res = await fetch(`/api/trips/${tripId}/features`);
      if (!res.ok) throw new Error('Failed to fetch trip features');
      return res.json();
    },
    create: async (tripId: number, data: { name: string; icon?: string }) => {
      const res = await fetch(`/api/admin/trips/${tripId}/features`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to create trip feature');
      }
      return res.json();
    },
    delete: async (id: number) => {
      const res = await fetch(`/api/admin/trip-features/${id}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to delete trip feature');
      }
      return res.json();
    },
  },

  tripCityOptions: {
    getByTripId: async (tripId: number): Promise<TripCityOption[]> => {
      const res = await fetch(`/api/trips/${tripId}/city-options`);
      if (!res.ok) throw new Error('Failed to fetch city options');
      return res.json();
    },
    create: async (tripId: number, data: { cityName: string; gatheringLocationUrl?: string; price: number }) => {
      const res = await fetch(`/api/admin/trips/${tripId}/city-options`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to create city option');
      }
      return res.json();
    },
    delete: async (id: number) => {
      const res = await fetch(`/api/admin/trip-city-options/${id}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to delete city option');
      }
      return res.json();
    },
  },

  bookings: {
    create: async (data: {
      tripId: number;
      customerName: string;
      nationalId: string;
      nationality?: string;
      phone: string;
      gender?: string;
      familyStatus?: string;
      passengersCount: number;
      adultsCount: number;
      childrenCount: number;
      infantsCount?: number;
      childrenAges?: string;
      additionalPassengers?: string;
      departureCity?: string;
      roomType?: string;
      madinahVisit?: number;
    }) => {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to create booking');
      }
      return res.json();
    },
    getAll: async (): Promise<Booking[]> => {
      const res = await fetch('/api/admin/bookings');
      if (!res.ok) throw new Error('Failed to fetch bookings');
      return res.json();
    },
    updateStatus: async (id: number, status: 'pending' | 'confirmed' | 'cancelled') => {
      const res = await fetch(`/api/admin/bookings/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error('Failed to update booking status');
      return res.json();
    },
    delete: async (id: number) => {
      const res = await fetch(`/api/admin/bookings/${id}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to delete booking');
      }
      return res.json();
    },
  },

  contacts: {
    create: async (data: {
      fullName: string;
      email: string;
      phone: string;
      subject: string;
      message: string;
    }) => {
      const res = await fetch('/api/contacts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to send contact message');
      }
      return res.json();
    },
    getAll: async (): Promise<Contact[]> => {
      const res = await fetch('/api/admin/contacts');
      if (!res.ok) throw new Error('Failed to fetch contacts');
      return res.json();
    },
    delete: async (id: number) => {
      const res = await fetch(`/api/admin/contacts/${id}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to delete contact');
      }
      return res.json();
    },
    updateReadStatus: async (id: number, isRead: boolean): Promise<Contact> => {
      const res = await fetch(`/api/admin/contacts/${id}/read`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isRead }),
      });
      if (!res.ok) throw new Error('Failed to update contact read status');
      return res.json();
    },
  },

  companyInfo: {
    get: async (): Promise<CompanyInfo | null> => {
      const res = await fetch('/api/company-info');
      if (!res.ok) throw new Error('Failed to fetch company info');
      return res.json();
    },
    update: async (data: Omit<CompanyInfo, 'id'>): Promise<CompanyInfo> => {
      const res = await fetch('/api/admin/company-info', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Failed to update company info');
      return res.json();
    },
  },

  auth: {
    login: async (username: string, password: string) => {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Login failed');
      }
      return res.json();
    },
    logout: async () => {
      const res = await fetch('/api/auth/logout', {
        method: 'POST',
      });
      if (!res.ok) throw new Error('Logout failed');
      return res.json();
    },
    me: async () => {
      const res = await fetch('/api/auth/me');
      if (!res.ok) return null;
      return res.json();
    },
  },

  departureCities: {
    getAll: async (): Promise<DepartureCity[]> => {
      const res = await fetch('/api/departure-cities');
      if (!res.ok) throw new Error('Failed to fetch departure cities');
      return res.json();
    },
    create: async (data: { name: string }): Promise<DepartureCity> => {
      const res = await fetch('/api/admin/departure-cities', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to create departure city');
      }
      return res.json();
    },
    update: async (id: number, data: { name: string }): Promise<DepartureCity> => {
      const res = await fetch(`/api/admin/departure-cities/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to update departure city');
      }
      return res.json();
    },
    delete: async (id: number) => {
      const res = await fetch(`/api/admin/departure-cities/${id}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to delete departure city');
      }
      return res.json();
    },
  },

  fleet: {
    getAll: async (): Promise<Fleet[]> => {
      const res = await fetch('/api/fleet');
      if (!res.ok) throw new Error('Failed to fetch fleet');
      return res.json();
    },
    getById: async (id: number): Promise<Fleet> => {
      const res = await fetch(`/api/fleet/${id}`);
      if (!res.ok) throw new Error('Failed to fetch fleet item');
      return res.json();
    },
    create: async (data: {
      name: string;
      type: 'company' | 'private';
      description: string;
      features: string[];
      images: string[];
      videoUrl?: string;
    }): Promise<Fleet> => {
      const res = await fetch('/api/admin/fleet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to create fleet item');
      }
      return res.json();
    },
    update: async (id: number, data: Partial<{
      name: string;
      type: 'company' | 'private';
      description: string;
      features: string[];
      images: string[];
      videoUrl: string | null;
    }>): Promise<Fleet> => {
      const res = await fetch(`/api/admin/fleet/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to update fleet item');
      }
      return res.json();
    },
    delete: async (id: number) => {
      const res = await fetch(`/api/admin/fleet/${id}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to delete fleet item');
      }
      return res.json();
    },
  },

  hotels: {
    getAll: async (): Promise<Hotel[]> => {
      const res = await fetch('/api/hotels');
      if (!res.ok) throw new Error('Failed to fetch hotels');
      return res.json();
    },
    getById: async (id: number): Promise<Hotel> => {
      const res = await fetch(`/api/hotels/${id}`);
      if (!res.ok) throw new Error('Failed to fetch hotel');
      return res.json();
    },
    create: async (data: {
      name: string;
      city: string;
      description: string;
      stars: number;
      distanceToHaram: string;
      features: string[];
      images: string[];
      locationUrl?: string;
    }): Promise<Hotel> => {
      const res = await fetch('/api/admin/hotels', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to create hotel');
      }
      return res.json();
    },
    update: async (id: number, data: Partial<{
      name: string;
      city: string;
      description: string;
      stars: number;
      distanceToHaram: string;
      features: string[];
      images: string[];
      locationUrl: string | null;
    }>): Promise<Hotel> => {
      const res = await fetch(`/api/admin/hotels/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to update hotel');
      }
      return res.json();
    },
    delete: async (id: number) => {
      const res = await fetch(`/api/admin/hotels/${id}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to delete hotel');
      }
      return res.json();
    },
  },

  gallery: {
    getAll: async (): Promise<Gallery[]> => {
      const res = await fetch('/api/gallery');
      if (!res.ok) throw new Error('Failed to fetch gallery');
      return res.json();
    },
    getById: async (id: number): Promise<Gallery> => {
      const res = await fetch(`/api/gallery/${id}`);
      if (!res.ok) throw new Error('Failed to fetch gallery item');
      return res.json();
    },
    create: async (data: { title: string; type: string; url: string; thumbnail?: string; tripName?: string; date?: string }): Promise<Gallery> => {
      const res = await fetch('/api/admin/gallery', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to create gallery item');
      }
      return res.json();
    },
    update: async (id: number, data: Partial<{ title: string; type: string; url: string; thumbnail: string | null; tripName: string | null; date: string | null }>): Promise<Gallery> => {
      const res = await fetch(`/api/admin/gallery/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to update gallery item');
      }
      return res.json();
    },
    delete: async (id: number) => {
      const res = await fetch(`/api/admin/gallery/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to delete gallery item');
      }
      return res.json();
    },
  },

  heroSections: {
    getAll: async (page?: string): Promise<any[]> => {
      const url = page ? `/api/hero-sections?page=${page}` : '/api/hero-sections';
      const res = await fetch(url);
      if (!res.ok) throw new Error('Failed to fetch hero sections');
      return res.json();
    },
    getActive: async (page: string): Promise<any> => {
      const res = await fetch(`/api/hero-sections/active/${page}`);
      if (!res.ok) return null;
      return res.json();
    },
    create: async (data: any): Promise<any> => {
      const res = await fetch('/api/admin/hero-sections', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to create hero section');
      }
      return res.json();
    },
    update: async (id: number, data: any): Promise<any> => {
      const res = await fetch(`/api/admin/hero-sections/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to update hero section');
      }
      return res.json();
    },
    delete: async (id: number) => {
      const res = await fetch(`/api/admin/hero-sections/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to delete hero section');
      }
      return res.json();
    },
  },

  services: {
    getAll: async (): Promise<Service[]> => {
      const res = await fetch('/api/services');
      if (!res.ok) throw new Error('Failed to fetch services');
      return res.json();
    },
    create: async (data: { title: string; description: string; icon: string; order?: number }): Promise<Service> => {
      const res = await fetch('/api/admin/services', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to create service');
      }
      return res.json();
    },
    update: async (id: number, data: Partial<{ title: string; description: string; icon: string; order: number }>): Promise<Service> => {
      const res = await fetch(`/api/admin/services/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to update service');
      }
      return res.json();
    },
    delete: async (id: number) => {
      const res = await fetch(`/api/admin/services/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to delete service');
      }
      return res.json();
    },
  },

  whyChooseUs: {
    getAll: async (): Promise<WhyChooseUs[]> => {
      const res = await fetch('/api/why-choose-us');
      if (!res.ok) throw new Error('Failed to fetch why choose us items');
      return res.json();
    },
    create: async (data: { title: string; description: string; icon: string; order?: number }): Promise<WhyChooseUs> => {
      const res = await fetch('/api/admin/why-choose-us', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to create item');
      }
      return res.json();
    },
    update: async (id: number, data: Partial<{ title: string; description: string; icon: string; order: number }>): Promise<WhyChooseUs> => {
      const res = await fetch(`/api/admin/why-choose-us/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to update item');
      }
      return res.json();
    },
    delete: async (id: number) => {
      const res = await fetch(`/api/admin/why-choose-us/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to delete item');
      }
      return res.json();
    },
  },

  partners: {
    getAll: async (): Promise<Partner[]> => {
      const res = await fetch('/api/partners');
      if (!res.ok) throw new Error('Failed to fetch partners');
      return res.json();
    },
    create: async (data: { name: string; description: string; image: string; type: 'success' | 'charity' | 'supporter'; order?: number }): Promise<Partner> => {
      const res = await fetch('/api/admin/partners', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to create partner');
      }
      return res.json();
    },
    update: async (id: number, data: Partial<{ name: string; description: string; image: string; type: 'success' | 'charity' | 'supporter'; order: number }>): Promise<Partner> => {
      const res = await fetch(`/api/admin/partners/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to update partner');
      }
      return res.json();
    },
    delete: async (id: number) => {
      const res = await fetch(`/api/admin/partners/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to delete partner');
      }
      return res.json();
    },
  },

  testimonials: {
    getAll: async (): Promise<Testimonial[]> => {
      const res = await fetch('/api/testimonials');
      if (!res.ok) throw new Error('Failed to fetch testimonials');
      return res.json();
    },
    create: async (data: { name: string; role: string; content: string; rating: number; image: string; order?: number }): Promise<Testimonial> => {
      const res = await fetch('/api/admin/testimonials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to create testimonial');
      }
      return res.json();
    },
    update: async (id: number, data: Partial<{ name: string; role: string; content: string; rating: number; image: string; order: number }>): Promise<Testimonial> => {
      const res = await fetch(`/api/admin/testimonials/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to update testimonial');
      }
      return res.json();
    },
    delete: async (id: number) => {
      const res = await fetch(`/api/admin/testimonials/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to delete testimonial');
      }
      return res.json();
    },
  },

  settings: {
    getAll: async (): Promise<any[]> => {
      const res = await fetch('/api/settings');
      if (!res.ok) throw new Error('Failed to fetch settings');
      return res.json();
    },
    update: async (key: string, value: string) => {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key, value }),
      });
      if (!res.ok) throw new Error('Failed to update setting');
      return res.json();
    },
  },

  pages: {
    getAll: async (): Promise<any[]> => {
      const res = await fetch('/api/pages');
      if (!res.ok) throw new Error('Failed to fetch pages');
      return res.json();
    },
    getBySlug: async (slug: string): Promise<any> => {
      const res = await fetch(`/api/pages/${slug}`);
      if (!res.ok) return null;
      return res.json();
    },
    create: async (data: any) => {
      const res = await fetch('/api/pages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Failed to create page');
      return res.json();
    },
    update: async (id: number, data: any) => {
      const res = await fetch(`/api/pages/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Failed to update page');
      return res.json();
    },
    delete: async (id: number) => {
      const res = await fetch(`/api/pages/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete page');
    },
  },

  menuItems: {
    getAll: async (location?: string): Promise<any[]> => {
      const url = location ? `/api/menu-items?location=${location}` : '/api/menu-items';
      const res = await fetch(url);
      if (!res.ok) throw new Error('Failed to fetch menu items');
      return res.json();
    },
    create: async (data: any) => {
      const res = await fetch('/api/menu-items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Failed to create menu item');
      return res.json();
    },
    update: async (id: number, data: any) => {
      const res = await fetch(`/api/menu-items/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Failed to update menu item');
      return res.json();
    },
    delete: async (id: number) => {
      const res = await fetch(`/api/menu-items/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete menu item');
    },
  },

  users: {
    getAll: async (): Promise<any[]> => {
      const res = await fetch('/api/users');
      if (!res.ok) throw new Error('Failed to fetch users');
      return res.json();
    },
    create: async (data: any) => {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || 'Failed to create user');
      }
      return res.json();
    },
    update: async (id: string, data: any) => {
      const res = await fetch(`/api/users/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || 'Failed to update user');
      }
      return res.json();
    },
    delete: async (id: string) => {
      const res = await fetch(`/api/users/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete user');
    },
  },
};
