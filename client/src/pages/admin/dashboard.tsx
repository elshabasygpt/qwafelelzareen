import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import { getDetailedErrorMessage, validateRequiredFields, validateNumber } from "@/utils/error-messages";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { Bus, LogOut, PlusCircle, Loader2, Trash2, Pencil, Mail, MapPin, Calendar, Users, Hotel, DollarSign, Upload, Link, Clock, Settings, Star, Image, Download, Eye, EyeOff, Building2, Phone, Mail as MailIcon, ShieldCheck, Wrench } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { DatePicker } from "@/components/ui/date-picker";
import { format } from "date-fns";

import { type Trip } from "@/lib/api";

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

export default function AdminDashboard() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [tripForm, setTripForm] = useState({
    title: "",
    departureDate: "",
    returnDate: "",
    departureCity: "",
    hotelName: "",
    price: "",
    capacity: "",
    image: "/placeholder-trip.jpg",
    secondaryImage: "",
    daysCount: "3",
    gatheringLocationUrl: "",
    hotelLocationUrl: "",
    privateSingleRoomPrice: "",
    privateDoubleRoomPrice: "",
    privateTripleRoomPrice: "",
    madinahVisitPrice: "",
  });
  const [newTripFeatures, setNewTripFeatures] = useState<{ name: string; icon: string }[]>([]);
  const [newFeatureName, setNewFeatureName] = useState("");
  const [newFeatureIcon, setNewFeatureIcon] = useState("");
  const [uploadingNewFeatureIcon, setUploadingNewFeatureIcon] = useState(false);
  const [uploadingSecondaryImage, setUploadingSecondaryImage] = useState(false);
  const [uploadingEditSecondaryImage, setUploadingEditSecondaryImage] = useState(false);
  const [editingTrip, setEditingTrip] = useState<Trip | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<{ type: string; id: number } | null>(null);
  const [viewingBooking, setViewingBooking] = useState<any>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingEditImage, setUploadingEditImage] = useState(false);
  const [managingFeaturesTrip, setManagingFeaturesTrip] = useState<Trip | null>(null);
  const [featureName, setFeatureName] = useState("");
  const [featureIcon, setFeatureIcon] = useState("");
  const [uploadingFeatureIcon, setUploadingFeatureIcon] = useState(false);
  const [managingCitiesTrip, setManagingCitiesTrip] = useState<Trip | null>(null);
  const [newCityName, setNewCityName] = useState("");
  const [newCityGatheringUrl, setNewCityGatheringUrl] = useState("");
  const [newCityPrice, setNewCityPrice] = useState("");
  const [newTripCities, setNewTripCities] = useState<{ cityName: string; gatheringLocationUrl: string; price: string }[]>([]);
  const [showPriceForm, setShowPriceForm] = useState(true);
  const [departureCityName, setDepartureCityName] = useState("");
  const [editingCity, setEditingCity] = useState<{ id: number; name: string } | null>(null);
  const [deletingCityId, setDeletingCityId] = useState<number | null>(null);

  // Fleet state
  const [fleetForm, setFleetForm] = useState({
    name: "",
    type: "company" as 'company' | 'private',
    description: "",
    features: [] as string[],
    images: [] as string[],
    videoUrl: "",
  });
  const [newFleetFeature, setNewFleetFeature] = useState("");
  const [editingFleet, setEditingFleet] = useState<Fleet | null>(null);
  const [uploadingFleetImage, setUploadingFleetImage] = useState(false);
  const [uploadingEditFleetImage, setUploadingEditFleetImage] = useState(false);
  const [editFleetNewFeature, setEditFleetNewFeature] = useState("");

  // Hotels state
  const [hotelForm, setHotelForm] = useState({
    name: "",
    city: "مكة المكرمة",
    description: "",
    stars: "5",
    distanceToHaram: "",
    features: [] as string[],
    images: [] as string[],
    locationUrl: "",
  });
  const [newHotelFeature, setNewHotelFeature] = useState("");
  const [editingHotel, setEditingHotel] = useState<Hotel | null>(null);
  const [uploadingHotelImage, setUploadingHotelImage] = useState(false);
  const [uploadingEditHotelImage, setUploadingEditHotelImage] = useState(false);
  const [editHotelNewFeature, setEditHotelNewFeature] = useState("");

  // Gallery state
  const [galleryForm, setGalleryForm] = useState({
    title: "",
    type: "image" as 'image' | 'video',
    url: "",
    thumbnail: "",
    tripName: "",
    date: "",
  });
  const [pendingGalleryImages, setPendingGalleryImages] = useState<{ url: string; title: string }[]>([]);
  const [pendingGalleryVideos, setPendingGalleryVideos] = useState<{ url: string; title: string; thumbnail: string }[]>([]);
  const [newVideoUrl, setNewVideoUrl] = useState("");
  const [newVideoTitle, setNewVideoTitle] = useState("");
  const [editingGallery, setEditingGallery] = useState<Gallery | null>(null);
  const [uploadingGalleryImage, setUploadingGalleryImage] = useState(false);
  const [uploadingEditGalleryImage, setUploadingEditGalleryImage] = useState(false);
  const [uploadingGalleryThumbnail, setUploadingGalleryThumbnail] = useState(false);
  const [uploadingEditGalleryThumbnail, setUploadingEditGalleryThumbnail] = useState(false);
  const [creatingBatchGallery, setCreatingBatchGallery] = useState(false);

  // Contact filters state
  const [filterSubject, setFilterSubject] = useState("");
  const [filterDate, setFilterDate] = useState("");
  const [filterReadStatus, setFilterReadStatus] = useState<"all" | "read" | "unread">("all");

  // Company info state
  const [companyInfoForm, setCompanyInfoForm] = useState({
    phone1: "",
    phone2: "",
    email1: "",
    email2: "",
    address: "",
    city: "",
    workHoursWeekdays: "",
    workHoursFriday: "",
    mapUrl: "",
    whatsapp: "",
    aboutUs: "",
    aboutImage: "",
    whyChooseUsImage: "",
  });
  const [uploadingAboutImage, setUploadingAboutImage] = useState(false);
  const [uploadingWhyChooseUsImage, setUploadingWhyChooseUsImage] = useState(false);

  // Services state
  const [serviceForm, setServiceForm] = useState({
    title: "",
    description: "",
    icon: "Bus",
    order: "1",
  });
  const [editingService, setEditingService] = useState<Service | null>(null);

  // Why Choose Us state
  const [whyChooseUsForm, setWhyChooseUsForm] = useState({
    title: "",
    description: "",
    icon: "ShieldCheck",
    order: "1",
  });
  const [editingWhyChooseUs, setEditingWhyChooseUs] = useState<WhyChooseUs | null>(null);

  // Partners state
  const [partnerForm, setPartnerForm] = useState({
    name: "",
    description: "",
    image: "",
    type: "success" as 'success' | 'charity' | 'supporter',
    order: "1",
  });
  const [editingPartner, setEditingPartner] = useState<Partner | null>(null);
  const [uploadingPartnerImage, setUploadingPartnerImage] = useState(false);
  const [uploadingEditPartnerImage, setUploadingEditPartnerImage] = useState(false);

  // Testimonials state
  const [testimonialForm, setTestimonialForm] = useState({
    name: "",
    role: "",
    content: "",
    rating: "5",
    image: "",
    order: "1",
  });
  const [editingTestimonial, setEditingTestimonial] = useState<Testimonial | null>(null);
  const [uploadingTestimonialImage, setUploadingTestimonialImage] = useState(false);
  const [uploadingEditTestimonialImage, setUploadingEditTestimonialImage] = useState(false);

  const { data: bookings, isLoading: bookingsLoading } = useQuery({
    queryKey: ['admin-bookings'],
    queryFn: api.bookings.getAll,
  });

  const { data: trips, isLoading: tripsLoading } = useQuery({
    queryKey: ['trips'],
    queryFn: api.trips.getAll,
  });

  const { data: contacts, isLoading: contactsLoading } = useQuery({
    queryKey: ['admin-contacts'],
    queryFn: api.contacts.getAll,
  });

  const { data: tripFeatures, isLoading: featuresLoading } = useQuery({
    queryKey: ['trip-features', managingFeaturesTrip?.id],
    queryFn: () => managingFeaturesTrip ? api.tripFeatures.getByTripId(managingFeaturesTrip.id) : Promise.resolve([]),
    enabled: !!managingFeaturesTrip,
  });

  const { data: tripCityOptions, isLoading: cityOptionsLoading } = useQuery({
    queryKey: ['trip-city-options', managingCitiesTrip?.id],
    queryFn: () => managingCitiesTrip ? api.tripCityOptions.getByTripId(managingCitiesTrip.id) : Promise.resolve([]),
    enabled: !!managingCitiesTrip,
  });

  const { data: departureCities, isLoading: departureCitiesLoading } = useQuery({
    queryKey: ['departure-cities'],
    queryFn: api.departureCities.getAll,
  });

  const { data: fleetItems, isLoading: fleetLoading } = useQuery({
    queryKey: ['fleet'],
    queryFn: api.fleet.getAll,
  });

  const { data: hotels, isLoading: hotelsLoading } = useQuery({
    queryKey: ['hotels'],
    queryFn: api.hotels.getAll,
  });

  const { data: galleryItems, isLoading: galleryLoading } = useQuery({
    queryKey: ['gallery'],
    queryFn: api.gallery.getAll,
  });

  const { data: companyInfo, isLoading: companyInfoLoading } = useQuery({
    queryKey: ['company-info'],
    queryFn: api.companyInfo.get,
  });

  const { data: services, isLoading: servicesLoading } = useQuery({
    queryKey: ['services'],
    queryFn: api.services.getAll,
  });

  const { data: whyChooseUsItems, isLoading: whyChooseUsLoading } = useQuery({
    queryKey: ['why-choose-us'],
    queryFn: api.whyChooseUs.getAll,
  });

  const { data: partners, isLoading: partnersLoading } = useQuery({
    queryKey: ['partners'],
    queryFn: api.partners.getAll,
  });

  const { data: testimonials, isLoading: testimonialsLoading } = useQuery({
    queryKey: ['testimonials'],
    queryFn: api.testimonials.getAll,
  });

  useEffect(() => {
    if (companyInfo) {
      setCompanyInfoForm({
        phone1: companyInfo.phone1 || "",
        phone2: companyInfo.phone2 || "",
        email1: companyInfo.email1 || "",
        email2: companyInfo.email2 || "",
        address: companyInfo.address || "",
        city: companyInfo.city || "",
        workHoursWeekdays: companyInfo.workHoursWeekdays || "",
        workHoursFriday: companyInfo.workHoursFriday || "",
        mapUrl: companyInfo.mapUrl || "",
        whatsapp: companyInfo.whatsapp || "",
        aboutUs: (companyInfo as any).aboutUs || "",
        aboutImage: (companyInfo as any).aboutImage || "",
        whyChooseUsImage: (companyInfo as any).whyChooseUsImage || "",
      });
    }
  }, [companyInfo]);

  const handleAboutImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingAboutImage(true);
    try {
      const formData = new FormData();
      formData.append('image', file);
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await response.json();
      if (data.url) {
        setCompanyInfoForm(prev => ({ ...prev, aboutImage: data.url }));
        toast({ title: "تم رفع الصورة بنجاح" });
      }
    } catch (error) {
      toast({ title: "خطأ في رفع الصورة", variant: "destructive" });
    } finally {
      setUploadingAboutImage(false);
    }
  };

  const handleWhyChooseUsImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingWhyChooseUsImage(true);
    try {
      const formData = new FormData();
      formData.append('image', file);
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await response.json();
      if (data.url) {
        setCompanyInfoForm(prev => ({ ...prev, whyChooseUsImage: data.url }));
        toast({ title: "تم رفع الصورة بنجاح" });
      }
    } catch (error) {
      toast({ title: "خطأ في رفع الصورة", variant: "destructive" });
    } finally {
      setUploadingWhyChooseUsImage(false);
    }
  };

  const updateReadStatusMutation = useMutation({
    mutationFn: ({ id, isRead }: { id: number; isRead: boolean }) =>
      api.contacts.updateReadStatus(id, isRead),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-contacts'] });
      toast({ title: "تم تحديث حالة القراءة" });
    },
    onError: (error: Error) => {
      toast({
        title: "خطأ في تحديث الحالة",
        description: getErrorMessage(error, "تحديث حالة الرسالة"),
        variant: "destructive"
      });
    },
  });

  const updateCompanyInfoMutation = useMutation({
    mutationFn: api.companyInfo.update,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['company-info'] });
      toast({ title: "تم تحديث بيانات الشركة بنجاح" });
    },
    onError: (error: Error) => {
      toast({
        title: "خطأ في تحديث البيانات",
        description: getErrorMessage(error, "تحديث بيانات الشركة"),
        variant: "destructive"
      });
    },
  });

  const createDepartureCityMutation = useMutation({
    mutationFn: api.departureCities.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['departure-cities'] });
      toast({ title: "تمت إضافة المدينة بنجاح" });
      setDepartureCityName("");
    },
    onError: (error: Error) => {
      toast({ title: "خطأ في إضافة المدينة", description: error.message, variant: "destructive" });
    },
  });

  const updateDepartureCityMutation = useMutation({
    mutationFn: ({ id, name }: { id: number; name: string }) => api.departureCities.update(id, { name }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['departure-cities'] });
      toast({ title: "تم تحديث المدينة بنجاح" });
      setEditingCity(null);
    },
    onError: (error: Error) => {
      toast({ title: "خطأ في تحديث المدينة", description: error.message, variant: "destructive" });
    },
  });

  const deleteDepartureCityMutation = useMutation({
    mutationFn: api.departureCities.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['departure-cities'] });
      toast({ title: "تم حذف المدينة بنجاح" });
      setDeletingCityId(null);
    },
    onError: (error: Error) => {
      toast({ title: "خطأ في حذف المدينة", description: error.message, variant: "destructive" });
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: 'pending' | 'confirmed' | 'cancelled' }) =>
      api.bookings.updateStatus(id, status),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['admin-bookings'] });
      toast({
        title: "تم تحديث الحالة",
        description: `تم تغيير حالة الحجز رقم #${variables.id} بنجاح`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "خطأ في التحديث",
        description: error.message || "حدث خطأ أثناء تحديث الحالة",
        variant: "destructive",
      });
    },
  });

  const createTripMutation = useMutation({
    mutationFn: async (tripData: any) => {
      const trip = await api.trips.create(tripData);
      if (newTripFeatures.length > 0) {
        for (const feature of newTripFeatures) {
          await api.tripFeatures.create(trip.id, { name: feature.name, icon: feature.icon || undefined });
        }
      }
      if (newTripCities.length > 0) {
        for (const city of newTripCities) {
          await api.tripCityOptions.create(trip.id, {
            cityName: city.cityName,
            gatheringLocationUrl: city.gatheringLocationUrl || undefined,
            price: city.price
          });
        }
      }
      return trip;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trips'] });
      toast({ title: "تمت إضافة الرحلة بنجاح" });
      setTripForm({ title: "", departureDate: "", returnDate: "", departureCity: "", hotelName: "", price: "", capacity: "", image: "/placeholder-trip.jpg", secondaryImage: "", daysCount: "3", gatheringLocationUrl: "", hotelLocationUrl: "", privateSingleRoomPrice: "", privateDoubleRoomPrice: "", privateTripleRoomPrice: "", madinahVisitPrice: "" });
      setNewTripFeatures([]);
      setNewTripCities([]);
      setShowPriceForm(true);
    },
    onError: (error: Error) => {
      // الخادم يرجع الرسالة الكاملة مع تفاصيل الحقول المفقودة
      console.error("Trip creation error:", error); // Debug
      toast({
        title: "خطأ في إضافة الرحلة",
        description: getErrorMessage(error, "إضافة الرحلة"),
        variant: "destructive"
      });
    },
  });

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, isEdit = false) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (isEdit) {
      setUploadingEditImage(true);
    } else {
      setUploadingImage(true);
    }

    try {
      const result = await api.upload(file);
      if (isEdit && editingTrip) {
        setEditingTrip({ ...editingTrip, image: result.url });
      } else {
        setTripForm({ ...tripForm, image: result.url });
      }
      toast({ title: "تم رفع الصورة بنجاح" });
    } catch (error: any) {
      toast({ title: "خطأ في رفع الصورة", description: error.message, variant: "destructive" });
    } finally {
      if (isEdit) {
        setUploadingEditImage(false);
      } else {
        setUploadingImage(false);
      }
    }
  };

  const handleFeatureIconUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingFeatureIcon(true);
    try {
      const result = await api.upload(file);
      setFeatureIcon(result.url);
      toast({ title: "تم رفع الأيقونة بنجاح" });
    } catch (error: any) {
      toast({ title: "خطأ في رفع الأيقونة", description: error.message, variant: "destructive" });
    } finally {
      setUploadingFeatureIcon(false);
    }
  };

  const handleAddFeature = () => {
    if (!managingFeaturesTrip || !featureName.trim()) {
      toast({ title: "يرجى إدخال اسم الميزة", variant: "destructive" });
      return;
    }
    createFeatureMutation.mutate({
      tripId: managingFeaturesTrip.id,
      data: {
        name: featureName.trim(),
        icon: featureIcon || undefined,
      },
    });
  };

  const handleAddCityOption = () => {
    if (!managingCitiesTrip || !newCityName.trim() || !newCityPrice.trim()) {
      toast({ title: "يرجى إدخال اسم المدينة والسعر", variant: "destructive" });
      return;
    }
    createCityOptionMutation.mutate({
      tripId: managingCitiesTrip.id,
      data: {
        cityName: newCityName.trim(),
        gatheringLocationUrl: newCityGatheringUrl || undefined,
        price: newCityPrice,
      },
    });
  };

  const handleAddNewTripCity = () => {
    if (!newCityName.trim() || !newCityPrice.trim()) {
      toast({ title: "يرجى إدخال اسم المدينة والسعر", variant: "destructive" });
      return;
    }
    setNewTripCities([...newTripCities, {
      cityName: newCityName.trim(),
      gatheringLocationUrl: newCityGatheringUrl,
      price: newCityPrice
    }]);
    setNewCityName("");
    setNewCityGatheringUrl("");
    setNewCityPrice("");
  };

  const handleRemoveNewTripCity = (index: number) => {
    setNewTripCities(newTripCities.filter((_, i) => i !== index));
  };

  const updateTripMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<Trip> }) => api.trips.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trips'] });
      toast({ title: "تم تحديث الرحلة بنجاح" });
      setEditingTrip(null);
    },
    onError: (error: Error) => {
      toast({
        title: "خطأ في تحديث الرحلة",
        description: getErrorMessage(error, "تحديث الرحلة"),
        variant: "destructive"
      });
    },
  });

  const deleteTripMutation = useMutation({
    mutationFn: api.trips.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trips'] });
      toast({ title: "تم حذف الرحلة بنجاح" });
      setDeleteConfirmId(null);
    },
    onError: (error: Error) => {
      toast({ title: "خطأ في حذف الرحلة", description: error.message, variant: "destructive" });
    },
  });

  const deleteBookingMutation = useMutation({
    mutationFn: api.bookings.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-bookings'] });
      toast({ title: "تم حذف الحجز بنجاح" });
      setDeleteConfirmId(null);
    },
    onError: (error: Error) => {
      toast({ title: "خطأ في حذف الحجز", description: error.message, variant: "destructive" });
    },
  });

  const deleteContactMutation = useMutation({
    mutationFn: api.contacts.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-contacts'] });
      toast({ title: "تم حذف الرسالة بنجاح" });
      setDeleteConfirmId(null);
    },
    onError: (error: Error) => {
      toast({ title: "خطأ في حذف الرسالة", description: error.message, variant: "destructive" });
    },
  });

  const createServiceMutation = useMutation({
    mutationFn: api.services.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['services'] });
      toast({ title: "تمت إضافة الخدمة بنجاح" });
      setServiceForm({ title: "", description: "", icon: "Bus", order: "1" });
    },
    onError: (error: Error) => {
      toast({ title: "خطأ في إضافة الخدمة", description: error.message, variant: "destructive" });
    },
  });

  const updateServiceMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<{ title: string; description: string; icon: string; order: number }> }) =>
      api.services.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['services'] });
      toast({ title: "تم تحديث الخدمة بنجاح" });
      setEditingService(null);
    },
    onError: (error: Error) => {
      toast({ title: "خطأ في تحديث الخدمة", description: error.message, variant: "destructive" });
    },
  });

  const deleteServiceMutation = useMutation({
    mutationFn: api.services.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['services'] });
      toast({ title: "تم حذف الخدمة بنجاح" });
      setDeleteConfirmId(null);
    },
    onError: (error: Error) => {
      toast({ title: "خطأ في حذف الخدمة", description: error.message, variant: "destructive" });
    },
  });

  const createWhyChooseUsMutation = useMutation({
    mutationFn: api.whyChooseUs.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['why-choose-us'] });
      toast({ title: "تمت إضافة الميزة بنجاح" });
      setWhyChooseUsForm({ title: "", description: "", icon: "ShieldCheck", order: "1" });
    },
    onError: (error: Error) => {
      toast({ title: "خطأ في إضافة الميزة", description: error.message, variant: "destructive" });
    },
  });

  const updateWhyChooseUsMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<{ title: string; description: string; icon: string; order: number }> }) =>
      api.whyChooseUs.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['why-choose-us'] });
      toast({ title: "تم تحديث الميزة بنجاح" });
      setEditingWhyChooseUs(null);
    },
    onError: (error: Error) => {
      toast({ title: "خطأ في تحديث الميزة", description: error.message, variant: "destructive" });
    },
  });

  const deleteWhyChooseUsMutation = useMutation({
    mutationFn: api.whyChooseUs.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['why-choose-us'] });
      toast({ title: "تم حذف الميزة بنجاح" });
      setDeleteConfirmId(null);
    },
    onError: (error: Error) => {
      toast({ title: "خطأ في حذف الميزة", description: error.message, variant: "destructive" });
    },
  });

  const createPartnerMutation = useMutation({
    mutationFn: api.partners.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['partners'] });
      toast({ title: "تمت إضافة الشريك بنجاح" });
      setPartnerForm({ name: "", description: "", image: "", type: "success", order: "1" });
    },
    onError: (error: Error) => {
      toast({ title: "خطأ في إضافة الشريك", description: error.message, variant: "destructive" });
    },
  });

  const updatePartnerMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<{ name: string; description: string; image: string; type: 'success' | 'charity' | 'supporter'; order: number }> }) =>
      api.partners.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['partners'] });
      toast({ title: "تم تحديث الشريك بنجاح" });
      setEditingPartner(null);
    },
    onError: (error: Error) => {
      toast({ title: "خطأ في تحديث الشريك", description: error.message, variant: "destructive" });
    },
  });

  const deletePartnerMutation = useMutation({
    mutationFn: api.partners.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['partners'] });
      toast({ title: "تم حذف الشريك بنجاح" });
      setDeleteConfirmId(null);
    },
    onError: (error: Error) => {
      toast({ title: "خطأ في حذف الشريك", description: error.message, variant: "destructive" });
    },
  });

  const createTestimonialMutation = useMutation({
    mutationFn: api.testimonials.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['testimonials'] });
      toast({ title: "تمت إضافة الشهادة بنجاح" });
      setTestimonialForm({ name: "", role: "", content: "", rating: "5", image: "", order: "1" });
    },
    onError: (error: Error) => {
      toast({ title: "خطأ في إضافة الشهادة", description: error.message, variant: "destructive" });
    },
  });

  const updateTestimonialMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<{ name: string; role: string; content: string; rating: number; image: string; order: number }> }) =>
      api.testimonials.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['testimonials'] });
      toast({ title: "تم تحديث الشهادة بنجاح" });
      setEditingTestimonial(null);
    },
    onError: (error: Error) => {
      toast({ title: "خطأ في تحديث الشهادة", description: error.message, variant: "destructive" });
    },
  });

  const deleteTestimonialMutation = useMutation({
    mutationFn: api.testimonials.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['testimonials'] });
      toast({ title: "تم حذف الشهادة بنجاح" });
      setDeleteConfirmId(null);
    },
    onError: (error: Error) => {
      toast({ title: "خطأ في حذف الشهادة", description: error.message, variant: "destructive" });
    },
  });

  const createFeatureMutation = useMutation({
    mutationFn: ({ tripId, data }: { tripId: number; data: { name: string; icon?: string } }) =>
      api.tripFeatures.create(tripId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trip-features'] });
      toast({ title: "تمت إضافة الميزة بنجاح" });
      setFeatureName("");
      setFeatureIcon("");
    },
    onError: (error: Error) => {
      toast({ title: "خطأ في إضافة الميزة", description: error.message, variant: "destructive" });
    },
  });

  const deleteFeatureMutation = useMutation({
    mutationFn: api.tripFeatures.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trip-features'] });
      toast({ title: "تم حذف الميزة بنجاح" });
    },
    onError: (error: Error) => {
      toast({ title: "خطأ في حذف الميزة", description: error.message, variant: "destructive" });
    },
  });

  const createCityOptionMutation = useMutation({
    mutationFn: ({ tripId, data }: { tripId: number; data: { cityName: string; gatheringLocationUrl?: string; price: string } }) =>
      api.tripCityOptions.create(tripId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trip-city-options'] });
      toast({ title: "تمت إضافة المدينة بنجاح" });
      setNewCityName("");
      setNewCityGatheringUrl("");
      setNewCityPrice("");
    },
    onError: (error: Error) => {
      toast({ title: "خطأ في إضافة المدينة", description: error.message, variant: "destructive" });
    },
  });

  const deleteCityOptionMutation = useMutation({
    mutationFn: api.tripCityOptions.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trip-city-options'] });
      toast({ title: "تم حذف المدينة بنجاح" });
    },
    onError: (error: Error) => {
      toast({ title: "خطأ في حذف المدينة", description: error.message, variant: "destructive" });
    },
  });

  const createFleetMutation = useMutation({
    mutationFn: api.fleet.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['fleet'] });
      toast({ title: "تمت إضافة عنصر الأسطول بنجاح" });
      setFleetForm({ name: "", type: "company", description: "", features: [], images: [], videoUrl: "" });
    },
    onError: (error: Error) => {
      toast({ title: "خطأ في إضافة عنصر الأسطول", description: error.message, variant: "destructive" });
    },
  });

  const updateFleetMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<Fleet> }) => api.fleet.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['fleet'] });
      toast({ title: "تم تحديث عنصر الأسطول بنجاح" });
      setEditingFleet(null);
    },
    onError: (error: Error) => {
      toast({ title: "خطأ في تحديث عنصر الأسطول", description: error.message, variant: "destructive" });
    },
  });

  const deleteFleetMutation = useMutation({
    mutationFn: api.fleet.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['fleet'] });
      toast({ title: "تم حذف عنصر الأسطول بنجاح" });
      setDeleteConfirmId(null);
    },
    onError: (error: Error) => {
      toast({ title: "خطأ في حذف عنصر الأسطول", description: error.message, variant: "destructive" });
    },
  });

  const createHotelMutation = useMutation({
    mutationFn: api.hotels.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hotels'] });
      toast({ title: "تمت إضافة الفندق بنجاح" });
      setHotelForm({ name: "", city: "مكة المكرمة", description: "", stars: "5", distanceToHaram: "", features: [], images: [], locationUrl: "" });
    },
    onError: (error: Error) => {
      toast({ title: "خطأ في إضافة الفندق", description: error.message, variant: "destructive" });
    },
  });

  const updateHotelMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<Hotel> }) => api.hotels.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hotels'] });
      toast({ title: "تم تحديث الفندق بنجاح" });
      setEditingHotel(null);
    },
    onError: (error: Error) => {
      toast({ title: "خطأ في تحديث الفندق", description: error.message, variant: "destructive" });
    },
  });

  const deleteHotelMutation = useMutation({
    mutationFn: api.hotels.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hotels'] });
      toast({ title: "تم حذف الفندق بنجاح" });
      setDeleteConfirmId(null);
    },
    onError: (error: Error) => {
      toast({ title: "خطأ في حذف الفندق", description: error.message, variant: "destructive" });
    },
  });

  const createGalleryMutation = useMutation({
    mutationFn: api.gallery.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['gallery'] });
      toast({ title: "تمت إضافة عنصر المعرض بنجاح" });
      setGalleryForm({ title: "", type: "image", url: "", thumbnail: "", tripName: "", date: "" });
    },
    onError: (error: Error) => {
      toast({ title: "خطأ في إضافة عنصر المعرض", description: error.message, variant: "destructive" });
    },
  });

  const updateGalleryMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<Gallery> }) => api.gallery.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['gallery'] });
      toast({ title: "تم تحديث عنصر المعرض بنجاح" });
      setEditingGallery(null);
    },
    onError: (error: Error) => {
      toast({ title: "خطأ في تحديث عنصر المعرض", description: error.message, variant: "destructive" });
    },
  });

  const deleteGalleryMutation = useMutation({
    mutationFn: api.gallery.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['gallery'] });
      toast({ title: "تم حذف عنصر المعرض بنجاح" });
      setDeleteConfirmId(null);
    },
    onError: (error: Error) => {
      toast({ title: "خطأ في حذف عنصر المعرض", description: error.message, variant: "destructive" });
    },
  });

  const logoutMutation = useMutation({
    mutationFn: api.auth.logout,
    onSuccess: () => {
      localStorage.removeItem("isAdmin");
      setLocation("/admin/login");
    },
    onError: () => {
      localStorage.removeItem("isAdmin");
      setLocation("/admin/login");
    },
  });

  if (localStorage.getItem("isAdmin") !== "true") {
    setLocation("/admin/login");
    return null;
  }

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  const updateStatus = (id: number, newStatus: 'pending' | 'confirmed' | 'cancelled') => {
    updateStatusMutation.mutate({ id, status: newStatus });
  };

  const getTripName = (tripId: number) => {
    return trips?.find(t => t.id === tripId)?.title || "غير معروف";
  };

  const filteredContacts = contacts?.filter((contact: Contact) => {
    let matchesSubject = true;
    let matchesDate = true;
    let matchesReadStatus = true;

    if (filterSubject) {
      matchesSubject = contact.subject.toLowerCase().includes(filterSubject.toLowerCase());
    }
    if (filterDate) {
      const contactDate = new Date(contact.createdAt).toISOString().split('T')[0];
      matchesDate = contactDate === filterDate;
    }
    if (filterReadStatus !== "all") {
      matchesReadStatus = filterReadStatus === "read" ? contact.isRead : !contact.isRead;
    }
    return matchesSubject && matchesDate && matchesReadStatus;
  }) || [];

  const unreadCount = contacts?.filter((c: Contact) => !c.isRead).length || 0;

  const handleExportContacts = () => {
    if (!contacts || contacts.length === 0) {
      toast({ title: "لا توجد رسائل للتصدير", variant: "destructive" });
      return;
    }

    const csvHeader = "الاسم,البريد الإلكتروني,الهاتف,الموضوع,الرسالة,التاريخ,الحالة\n";
    const csvContent = filteredContacts.map((contact: Contact) => {
      const date = formatDate(contact.createdAt);
      const status = contact.isRead ? "مقروءة" : "غير مقروءة";
      return `"${contact.fullName}","${contact.email}","${contact.phone}","${contact.subject}","${contact.message.replace(/"/g, '""')}","${date}","${status}"`;
    }).join('\n');

    const blob = new Blob(['\uFEFF' + csvHeader + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `messages_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    toast({ title: "تم تصدير الرسائل بنجاح" });
  };

  // Validation helper functions with detailed error messages
  const validateTripForm = () => {
    const fieldLabels: Record<string, string> = {
      title: "عنوان الرحلة",
      departureDate: "تاريخ المغادرة",
      returnDate: "تاريخ العودة",
      departureCity: "مدينة المغادرة",
      hotelName: "اسم الفندق",
      price: "السعر",
      capacity: "السعة",
      daysCount: "عدد الأيام",
    };

    const missingFields: string[] = [];

    if (!tripForm.title) missingFields.push(fieldLabels.title);
    if (!tripForm.departureDate) missingFields.push(fieldLabels.departureDate);
    if (!tripForm.returnDate) missingFields.push(fieldLabels.returnDate);
    if (!tripForm.departureCity) missingFields.push(fieldLabels.departureCity);
    if (!tripForm.hotelName) missingFields.push(fieldLabels.hotelName);
    if (!tripForm.price) missingFields.push(fieldLabels.price);
    if (!tripForm.capacity) missingFields.push(fieldLabels.capacity);
    if (!tripForm.daysCount) missingFields.push(fieldLabels.daysCount);

    if (missingFields.length > 0) {
      return {
        isValid: false,
        message: `الحقول المطلوبة التالية لم تُملأ:\n• ${missingFields.join("\n• ")}`,
      };
    }

    // Validate price and capacity are numbers
    if (isNaN(parseFloat(tripForm.price))) {
      return {
        isValid: false,
        message: "السعر يجب أن يكون رقماً صحيحاً",
      };
    }

    if (isNaN(parseInt(tripForm.capacity))) {
      return {
        isValid: false,
        message: "السعة يجب أن تكون رقماً صحيحاً",
      };
    }

    return { isValid: true, message: "" };
  };

  const getErrorMessage = (error: Error, context: string): string => {
    return getDetailedErrorMessage(error, context);
  };

  const handleCreateTrip = () => {
    const validation = validateTripForm();
    if (!validation.isValid) {
      toast({
        title: "خطأ في النموذج",
        description: validation.message,
        variant: "destructive"
      });
      return;
    }
    createTripMutation.mutate({
      title: tripForm.title,
      departureDate: tripForm.departureDate,
      returnDate: tripForm.returnDate,
      departureCity: tripForm.departureCity,
      hotelName: tripForm.hotelName,
      price: parseFloat(tripForm.price),
      capacity: parseInt(tripForm.capacity),
      image: tripForm.image || "/placeholder-trip.jpg",
      secondaryImage: tripForm.secondaryImage || undefined,
      daysCount: parseInt(tripForm.daysCount),
      gatheringLocationUrl: tripForm.gatheringLocationUrl || undefined,
      hotelLocationUrl: tripForm.hotelLocationUrl || undefined,
      showPrice: showPriceForm ? 1 : 0,
      privateSingleRoomPrice: tripForm.privateSingleRoomPrice ? parseFloat(tripForm.privateSingleRoomPrice) : undefined,
      privateDoubleRoomPrice: tripForm.privateDoubleRoomPrice ? parseFloat(tripForm.privateDoubleRoomPrice) : undefined,
      privateTripleRoomPrice: tripForm.privateTripleRoomPrice ? parseFloat(tripForm.privateTripleRoomPrice) : undefined,
      madinahVisitPrice: tripForm.madinahVisitPrice ? parseFloat(tripForm.madinahVisitPrice) : undefined,
    });
  };

  const handleUpdateTrip = () => {
    if (!editingTrip) return;
    updateTripMutation.mutate({
      id: editingTrip.id,
      data: {
        title: editingTrip.title,
        departureDate: editingTrip.departureDate,
        returnDate: editingTrip.returnDate,
        departureCity: editingTrip.departureCity,
        hotelName: editingTrip.hotelName,
        price: parseFloat(String(editingTrip.price)),
        capacity: parseInt(String(editingTrip.capacity)),
        image: editingTrip.image,
        secondaryImage: editingTrip.secondaryImage,
        daysCount: parseInt(String(editingTrip.daysCount)),
        gatheringLocationUrl: editingTrip.gatheringLocationUrl,
        hotelLocationUrl: editingTrip.hotelLocationUrl,
        showPrice: Number(editingTrip.showPrice) === 1 ? 1 : 0,
        privateSingleRoomPrice: editingTrip.privateSingleRoomPrice ? parseFloat(String(editingTrip.privateSingleRoomPrice)) : null,
        privateDoubleRoomPrice: editingTrip.privateDoubleRoomPrice ? parseFloat(String(editingTrip.privateDoubleRoomPrice)) : null,
        privateTripleRoomPrice: editingTrip.privateTripleRoomPrice ? parseFloat(String(editingTrip.privateTripleRoomPrice)) : null,
        madinahVisitPrice: editingTrip.madinahVisitPrice ? parseFloat(String(editingTrip.madinahVisitPrice)) : null,
      },
    });
  };

  const handleDelete = () => {
    if (!deleteConfirmId) return;
    if (deleteConfirmId.type === 'trip') {
      deleteTripMutation.mutate(deleteConfirmId.id);
    } else if (deleteConfirmId.type === 'booking') {
      deleteBookingMutation.mutate(deleteConfirmId.id);
    } else if (deleteConfirmId.type === 'contact') {
      deleteContactMutation.mutate(deleteConfirmId.id);
    } else if (deleteConfirmId.type === 'fleet') {
      deleteFleetMutation.mutate(deleteConfirmId.id);
    } else if (deleteConfirmId.type === 'hotel') {
      deleteHotelMutation.mutate(deleteConfirmId.id);
    } else if (deleteConfirmId.type === 'gallery') {
      deleteGalleryMutation.mutate(deleteConfirmId.id);
    } else if (deleteConfirmId.type === 'service') {
      deleteServiceMutation.mutate(deleteConfirmId.id);
    } else if (deleteConfirmId.type === 'whyChooseUs') {
      deleteWhyChooseUsMutation.mutate(deleteConfirmId.id);
    } else if (deleteConfirmId.type === 'partner') {
      deletePartnerMutation.mutate(deleteConfirmId.id);
    } else if (deleteConfirmId.type === 'testimonial') {
      deleteTestimonialMutation.mutate(deleteConfirmId.id);
    }
  };

  const handleHotelImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, isEdit = false) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (isEdit) {
      setUploadingEditHotelImage(true);
    } else {
      setUploadingHotelImage(true);
    }

    try {
      const result = await api.upload(file);
      if (isEdit && editingHotel) {
        setEditingHotel({ ...editingHotel, images: [...editingHotel.images, result.url] });
      } else {
        setHotelForm({ ...hotelForm, images: [...hotelForm.images, result.url] });
      }
      toast({ title: "تم رفع الصورة بنجاح" });
    } catch (error: any) {
      toast({ title: "خطأ في رفع الصورة", description: error.message, variant: "destructive" });
    } finally {
      if (isEdit) {
        setUploadingEditHotelImage(false);
      } else {
        setUploadingHotelImage(false);
      }
    }
  };

  const handleRemoveHotelImage = (index: number, isEdit = false) => {
    if (isEdit && editingHotel) {
      setEditingHotel({ ...editingHotel, images: editingHotel.images.filter((_, i) => i !== index) });
    } else {
      setHotelForm({ ...hotelForm, images: hotelForm.images.filter((_, i) => i !== index) });
    }
  };

  const handleAddHotelFeature = () => {
    if (!newHotelFeature.trim()) return;
    setHotelForm({ ...hotelForm, features: [...hotelForm.features, newHotelFeature.trim()] });
    setNewHotelFeature("");
  };

  const handleRemoveHotelFeature = (index: number) => {
    setHotelForm({ ...hotelForm, features: hotelForm.features.filter((_, i) => i !== index) });
  };

  const handleAddEditHotelFeature = () => {
    if (!editHotelNewFeature.trim() || !editingHotel) return;
    setEditingHotel({ ...editingHotel, features: [...editingHotel.features, editHotelNewFeature.trim()] });
    setEditHotelNewFeature("");
  };

  const handleRemoveEditHotelFeature = (index: number) => {
    if (!editingHotel) return;
    setEditingHotel({ ...editingHotel, features: editingHotel.features.filter((_, i) => i !== index) });
  };

  const handleCreateHotel = () => {
    if (!hotelForm.name || !hotelForm.city || !hotelForm.description || !hotelForm.distanceToHaram) {
      toast({ title: "يرجى ملء جميع الحقول المطلوبة", variant: "destructive" });
      return;
    }
    createHotelMutation.mutate({
      name: hotelForm.name,
      city: hotelForm.city,
      description: hotelForm.description,
      stars: parseInt(hotelForm.stars),
      distanceToHaram: hotelForm.distanceToHaram,
      features: hotelForm.features,
      images: hotelForm.images,
      locationUrl: hotelForm.locationUrl || undefined,
    });
  };

  const handleUpdateHotel = () => {
    if (!editingHotel) return;
    updateHotelMutation.mutate({
      id: editingHotel.id,
      data: {
        name: editingHotel.name,
        city: editingHotel.city,
        description: editingHotel.description,
        stars: editingHotel.stars,
        distanceToHaram: editingHotel.distanceToHaram,
        features: editingHotel.features,
        images: editingHotel.images,
        locationUrl: editingHotel.locationUrl,
      },
    });
  };

  const handleGalleryImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, isEdit = false) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    if (isEdit) {
      const file = files[0];
      setUploadingEditGalleryImage(true);
      try {
        const result = await api.upload(file);
        if (editingGallery) {
          setEditingGallery({ ...editingGallery, url: result.url });
        }
        toast({ title: "تم رفع الصورة بنجاح" });
      } catch (error: any) {
        toast({ title: "خطأ في رفع الصورة", description: error.message, variant: "destructive" });
      } finally {
        setUploadingEditGalleryImage(false);
      }
    } else {
      setUploadingGalleryImage(true);
      try {
        const uploadedImages: { url: string; title: string }[] = [];
        for (let i = 0; i < files.length; i++) {
          const file = files[i];
          const result = await api.upload(file);
          uploadedImages.push({ url: result.url, title: `صورة ${pendingGalleryImages.length + i + 1}` });
        }
        setPendingGalleryImages([...pendingGalleryImages, ...uploadedImages]);
        toast({ title: `تم رفع ${files.length} صورة بنجاح` });
      } catch (error: any) {
        toast({ title: "خطأ في رفع الصور", description: error.message, variant: "destructive" });
      } finally {
        setUploadingGalleryImage(false);
      }
    }
    e.target.value = '';
  };

  const handleAddVideoUrl = () => {
    if (!newVideoUrl.trim()) {
      toast({ title: "يرجى إدخال رابط الفيديو", variant: "destructive" });
      return;
    }
    setPendingGalleryVideos([...pendingGalleryVideos, {
      url: newVideoUrl.trim(),
      title: newVideoTitle.trim() || `فيديو ${pendingGalleryVideos.length + 1}`,
      thumbnail: ""
    }]);
    setNewVideoUrl("");
    setNewVideoTitle("");
    toast({ title: "تمت إضافة رابط الفيديو" });
  };

  const handleRemovePendingImage = (index: number) => {
    setPendingGalleryImages(pendingGalleryImages.filter((_, i) => i !== index));
  };

  const handleRemovePendingVideo = (index: number) => {
    setPendingGalleryVideos(pendingGalleryVideos.filter((_, i) => i !== index));
  };

  const handleGalleryThumbnailUpload = async (e: React.ChangeEvent<HTMLInputElement>, isEdit = false) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (isEdit) {
      setUploadingEditGalleryThumbnail(true);
    } else {
      setUploadingGalleryThumbnail(true);
    }

    try {
      const result = await api.upload(file);
      if (isEdit && editingGallery) {
        setEditingGallery({ ...editingGallery, thumbnail: result.url });
      } else {
        setGalleryForm({ ...galleryForm, thumbnail: result.url });
      }
      toast({ title: "تم رفع الصورة المصغرة بنجاح" });
    } catch (error: any) {
      toast({ title: "خطأ في رفع الصورة", description: error.message, variant: "destructive" });
    } finally {
      if (isEdit) {
        setUploadingEditGalleryThumbnail(false);
      } else {
        setUploadingGalleryThumbnail(false);
      }
    }
  };

  const handleCreateGallery = async () => {
    const totalItems = pendingGalleryImages.length + pendingGalleryVideos.length;
    if (totalItems === 0) {
      toast({ title: "يرجى إضافة صور أو فيديوهات أولاً", variant: "destructive" });
      return;
    }

    const hasEmptyImageTitle = pendingGalleryImages.some(img => !img.title.trim());
    const hasEmptyVideoTitle = pendingGalleryVideos.some(vid => !vid.title.trim());
    const hasEmptyVideoUrl = pendingGalleryVideos.some(vid => !vid.url.trim());

    if (hasEmptyImageTitle || hasEmptyVideoTitle) {
      toast({ title: "يرجى ملء جميع العناوين", variant: "destructive" });
      return;
    }

    if (hasEmptyVideoUrl) {
      toast({ title: "يرجى ملء جميع روابط الفيديو", variant: "destructive" });
      return;
    }

    setCreatingBatchGallery(true);
    try {
      for (const image of pendingGalleryImages) {
        await api.gallery.create({
          title: image.title,
          type: 'image',
          url: image.url,
          tripName: galleryForm.tripName || undefined,
          date: galleryForm.date || undefined,
        });
      }

      for (const video of pendingGalleryVideos) {
        await api.gallery.create({
          title: video.title,
          type: 'video',
          url: video.url,
          thumbnail: video.thumbnail || undefined,
          tripName: galleryForm.tripName || undefined,
          date: galleryForm.date || undefined,
        });
      }

      queryClient.invalidateQueries({ queryKey: ['gallery'] });
      toast({ title: `تمت إضافة ${totalItems} عنصر للمعرض بنجاح` });
      setPendingGalleryImages([]);
      setPendingGalleryVideos([]);
      setGalleryForm({ title: "", type: "image", url: "", thumbnail: "", tripName: "", date: "" });
    } catch (error: any) {
      toast({ title: "خطأ في إضافة العناصر", description: error.message, variant: "destructive" });
    } finally {
      setCreatingBatchGallery(false);
    }
  };

  const handleUpdateGallery = () => {
    if (!editingGallery) return;
    updateGalleryMutation.mutate({
      id: editingGallery.id,
      data: {
        title: editingGallery.title,
        type: editingGallery.type,
        url: editingGallery.url,
        thumbnail: editingGallery.thumbnail,
        tripName: editingGallery.tripName,
        date: editingGallery.date,
      },
    });
  };

  const handleFleetImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, isEdit = false) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (isEdit) {
      setUploadingEditFleetImage(true);
    } else {
      setUploadingFleetImage(true);
    }

    try {
      const result = await api.upload(file);
      if (isEdit && editingFleet) {
        setEditingFleet({ ...editingFleet, images: [...editingFleet.images, result.url] });
      } else {
        setFleetForm({ ...fleetForm, images: [...fleetForm.images, result.url] });
      }
      toast({ title: "تم رفع الصورة بنجاح" });
    } catch (error: any) {
      toast({ title: "خطأ في رفع الصورة", description: error.message, variant: "destructive" });
    } finally {
      if (isEdit) {
        setUploadingEditFleetImage(false);
      } else {
        setUploadingFleetImage(false);
      }
    }
  };

  const handleRemoveFleetImage = (index: number, isEdit = false) => {
    if (isEdit && editingFleet) {
      setEditingFleet({ ...editingFleet, images: editingFleet.images.filter((_, i) => i !== index) });
    } else {
      setFleetForm({ ...fleetForm, images: fleetForm.images.filter((_, i) => i !== index) });
    }
  };

  const handleAddFleetFeature = () => {
    if (!newFleetFeature.trim()) return;
    setFleetForm({ ...fleetForm, features: [...fleetForm.features, newFleetFeature.trim()] });
    setNewFleetFeature("");
  };

  const handleRemoveFleetFeature = (index: number) => {
    setFleetForm({ ...fleetForm, features: fleetForm.features.filter((_, i) => i !== index) });
  };

  const handleAddEditFleetFeature = () => {
    if (!editFleetNewFeature.trim() || !editingFleet) return;
    setEditingFleet({ ...editingFleet, features: [...editingFleet.features, editFleetNewFeature.trim()] });
    setEditFleetNewFeature("");
  };

  const handleRemoveEditFleetFeature = (index: number) => {
    if (!editingFleet) return;
    setEditingFleet({ ...editingFleet, features: editingFleet.features.filter((_, i) => i !== index) });
  };

  const handleCreateFleet = () => {
    if (!fleetForm.name || !fleetForm.description) {
      toast({ title: "يرجى ملء جميع الحقول المطلوبة", variant: "destructive" });
      return;
    }
    createFleetMutation.mutate({
      name: fleetForm.name,
      type: fleetForm.type,
      description: fleetForm.description,
      features: fleetForm.features,
      images: fleetForm.images.length > 0 ? fleetForm.images : ["/placeholder-bus.jpg"],
      videoUrl: fleetForm.videoUrl || undefined,
    });
  };

  const handleUpdateFleet = () => {
    if (!editingFleet) return;
    updateFleetMutation.mutate({
      id: editingFleet.id,
      data: {
        name: editingFleet.name,
        type: editingFleet.type,
        description: editingFleet.description,
        features: editingFleet.features,
        images: editingFleet.images,
        videoUrl: editingFleet.videoUrl,
      },
    });
  };

  const getCityName = (city: string) => {
    const cities: Record<string, string> = {
      'Abha': 'أبها',
      'Khamis Mushait': 'خميس مشيط',
      'Jazan': 'جازان',
    };
    return cities[city] || city;
  };

  const formatArabicDate = (dateStr: string) => {
    if (!dateStr) return '';
    const [year, month, day] = dateStr.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    const days = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
    const months = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
    const dayName = days[date.getDay()];
    const monthName = months[date.getMonth()];
    return `${dayName} ${day} ${monthName} ${year}`;
  };

  const handleSecondaryImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, isEdit = false) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (isEdit) {
      setUploadingEditSecondaryImage(true);
    } else {
      setUploadingSecondaryImage(true);
    }

    try {
      const result = await api.upload(file);
      if (isEdit && editingTrip) {
        setEditingTrip({ ...editingTrip, secondaryImage: result.url });
      } else {
        setTripForm({ ...tripForm, secondaryImage: result.url });
      }
      toast({ title: "تم رفع الصورة الإضافية بنجاح" });
    } catch (error: any) {
      toast({ title: "خطأ في رفع الصورة", description: error.message, variant: "destructive" });
    } finally {
      if (isEdit) {
        setUploadingEditSecondaryImage(false);
      } else {
        setUploadingSecondaryImage(false);
      }
    }
  };

  const handleNewFeatureIconUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingNewFeatureIcon(true);
    try {
      const result = await api.upload(file);
      setNewFeatureIcon(result.url);
      toast({ title: "تم رفع الأيقونة بنجاح" });
    } catch (error: any) {
      toast({ title: "خطأ في رفع الأيقونة", description: error.message, variant: "destructive" });
    } finally {
      setUploadingNewFeatureIcon(false);
    }
  };

  const handleAddNewTripFeature = () => {
    if (!newFeatureName.trim()) {
      toast({ title: "يرجى إدخال اسم الميزة", variant: "destructive" });
      return;
    }
    setNewTripFeatures([...newTripFeatures, { name: newFeatureName.trim(), icon: newFeatureIcon }]);
    setNewFeatureName("");
    setNewFeatureIcon("");
  };

  const handleRemoveNewTripFeature = (index: number) => {
    setNewTripFeatures(newTripFeatures.filter((_, i) => i !== index));
  };

  return (
    <div className="min-h-screen bg-muted/30 font-sans" dir="rtl">
      <header className="bg-primary text-primary-foreground shadow-md">
        <div className="container mx-auto px-4 h-16 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Bus className="w-6 h-6" />
            <h1 className="text-xl font-bold font-serif">لوحة تحكم قوافل الزائرين</h1>
          </div>
          <div className="flex items-center gap-4">
            <span>مرحباً، المشرف</span>
            <Button variant="destructive" size="sm" onClick={handleLogout} className="gap-2" data-testid="button-logout">
              <LogOut className="w-4 h-4" />
              خروج
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <Tabs defaultValue="trips" className="space-y-6">
          <TabsList className="grid w-full grid-cols-12 max-w-[2000px]">
            <TabsTrigger value="trips" data-testid="tab-trips">إدارة الرحلات</TabsTrigger>
            <TabsTrigger value="bookings" data-testid="tab-bookings">إدارة الحجوزات</TabsTrigger>
            <TabsTrigger value="contacts" data-testid="tab-contacts">رسائل التواصل</TabsTrigger>
            <TabsTrigger value="cities" data-testid="tab-cities">مدن المغادرة</TabsTrigger>
            <TabsTrigger value="fleet" data-testid="tab-fleet">الأسطول</TabsTrigger>
            <TabsTrigger value="hotels" data-testid="tab-hotels">الفنادق</TabsTrigger>
            <TabsTrigger value="gallery" data-testid="tab-gallery">المعرض</TabsTrigger>
            <TabsTrigger value="services" data-testid="tab-services">الخدمات</TabsTrigger>
            <TabsTrigger value="why-choose-us" data-testid="tab-why-choose-us">لماذا نحن</TabsTrigger>
            <TabsTrigger value="partners" data-testid="tab-partners">الشركاء</TabsTrigger>
            <TabsTrigger value="testimonials" data-testid="tab-testimonials">قالوا عنا</TabsTrigger>
            <TabsTrigger value="settings" data-testid="tab-settings">الإعدادات</TabsTrigger>
          </TabsList>

          {/* Trips Management Tab */}
          <TabsContent value="trips" className="space-y-6">
            {/* Add New Trip Form */}
            <Card className="border-none shadow-md">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PlusCircle className="w-5 h-5" />
                  إضافة رحلة جديدة
                </CardTitle>
                <CardDescription>أدخل تفاصيل الرحلة الجديدة ليتم عرضها في الموقع</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label>عنوان الرحلة</Label>
                    <Input
                      placeholder="مثال: رحلة مكة المكرمة - نهاية الأسبوع"
                      value={tripForm.title}
                      onChange={(e) => setTripForm({ ...tripForm, title: e.target.value })}
                      data-testid="input-trip-title"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>تاريخ المغادرة</Label>
                    <DatePicker
                      value={tripForm.departureDate ? new Date(tripForm.departureDate.split('/').reverse().join('-')) : undefined}
                      onChange={(date) => setTripForm({ ...tripForm, departureDate: date ? format(date, "yyyy/MM/dd") : "" })}
                      placeholder="dd/mm/yyyy"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>تاريخ العودة</Label>
                    <DatePicker
                      value={tripForm.returnDate ? new Date(tripForm.returnDate.split('/').reverse().join('-')) : undefined}
                      onChange={(date) => setTripForm({ ...tripForm, returnDate: date ? format(date, "yyyy/MM/dd") : "" })}
                      placeholder="dd/mm/yyyy"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>مدينة المغادرة</Label>
                    <Select
                      value={tripForm.departureCity}
                      onValueChange={(val) => setTripForm({ ...tripForm, departureCity: val })}
                    >
                      <SelectTrigger data-testid="select-trip-city">
                        <SelectValue placeholder="اختر المدينة" />
                      </SelectTrigger>
                      <SelectContent>
                        {departureCities && departureCities.length > 0 ? (
                          departureCities.map((city) => (
                            <SelectItem key={city.id} value={city.name}>{city.name}</SelectItem>
                          ))
                        ) : (
                          <div className="px-2 py-1.5 text-sm text-muted-foreground">لا توجد مدن - أضف مدن من تبويب "مدن المغادرة"</div>
                        )}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>اسم الفندق</Label>
                    <Input
                      placeholder="اسم الفندق"
                      value={tripForm.hotelName}
                      onChange={(e) => setTripForm({ ...tripForm, hotelName: e.target.value })}
                      data-testid="input-trip-hotel"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>السعر (ر.س)</Label>
                    <Input
                      type="number"
                      placeholder="0.00"
                      value={tripForm.price}
                      onChange={(e) => setTripForm({ ...tripForm, price: e.target.value })}
                      data-testid="input-trip-price"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>العدد المتاح</Label>
                    <Input
                      type="number"
                      placeholder="50"
                      value={tripForm.capacity}
                      onChange={(e) => setTripForm({ ...tripForm, capacity: e.target.value })}
                      data-testid="input-trip-capacity"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>عدد الأيام</Label>
                    <Input
                      type="number"
                      placeholder="3"
                      value={tripForm.daysCount}
                      onChange={(e) => setTripForm({ ...tripForm, daysCount: e.target.value })}
                      data-testid="input-trip-days"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>رابط موقع التجمع (Google Maps)</Label>
                    <Input
                      type="url"
                      placeholder="https://maps.google.com/..."
                      value={tripForm.gatheringLocationUrl}
                      onChange={(e) => setTripForm({ ...tripForm, gatheringLocationUrl: e.target.value })}
                      data-testid="input-trip-gathering-location"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>رابط موقع الفندق (Google Maps)</Label>
                    <Input
                      type="url"
                      placeholder="https://maps.google.com/..."
                      value={tripForm.hotelLocationUrl}
                      onChange={(e) => setTripForm({ ...tripForm, hotelLocationUrl: e.target.value })}
                      data-testid="input-trip-hotel-location"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>الصورة الرئيسية (البارزة)</Label>
                    <div className="flex items-center gap-4">
                      <Input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleImageUpload(e)}
                        disabled={uploadingImage}
                        className="flex-1"
                        data-testid="input-trip-image"
                      />
                      {uploadingImage && <Loader2 className="w-5 h-5 animate-spin" />}
                      {tripForm.image && tripForm.image !== "/placeholder-trip.jpg" && (
                        <img src={tripForm.image} alt="معاينة" className="w-16 h-16 object-cover rounded" />
                      )}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>الصورة الإضافية للعرض</Label>
                    <div className="flex items-center gap-4">
                      <Input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleSecondaryImageUpload(e)}
                        disabled={uploadingSecondaryImage}
                        className="flex-1"
                        data-testid="input-trip-secondary-image"
                      />
                      {uploadingSecondaryImage && <Loader2 className="w-5 h-5 animate-spin" />}
                      {tripForm.secondaryImage && (
                        <img src={tripForm.secondaryImage} alt="معاينة" className="w-16 h-16 object-cover rounded" />
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t pt-4">
                  <div className="space-y-0.5">
                    <Label className="text-base font-medium">إظهار السعر للزوار</Label>
                    <p className="text-sm text-muted-foreground">عند التفعيل سيظهر السعر في بطاقة الرحلة</p>
                  </div>
                  <Switch
                    checked={showPriceForm}
                    onCheckedChange={setShowPriceForm}
                    data-testid="switch-show-price"
                  />
                </div>

                <div className="space-y-4 border-t pt-4">
                  <Label className="text-lg font-bold">أسعار الغرف الخاصة (إضافي)</Label>
                  <p className="text-sm text-muted-foreground">حدد السعر الإضافي للغرف الخاصة (يضاف للسعر الأساسي)</p>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label>غرفة فردية خاصة (ر.س)</Label>
                      <Input
                        type="number"
                        placeholder="مثال: 1000"
                        value={tripForm.privateSingleRoomPrice}
                        onChange={(e) => setTripForm({ ...tripForm, privateSingleRoomPrice: e.target.value })}
                        data-testid="input-trip-single-room-price"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>غرفة ثنائية خاصة (ر.س)</Label>
                      <Input
                        type="number"
                        placeholder="مثال: 800"
                        value={tripForm.privateDoubleRoomPrice}
                        onChange={(e) => setTripForm({ ...tripForm, privateDoubleRoomPrice: e.target.value })}
                        data-testid="input-trip-double-room-price"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>غرفة ثلاثية خاصة (ر.س)</Label>
                      <Input
                        type="number"
                        placeholder="مثال: 700"
                        value={tripForm.privateTripleRoomPrice}
                        onChange={(e) => setTripForm({ ...tripForm, privateTripleRoomPrice: e.target.value })}
                        data-testid="input-trip-triple-room-price"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-4 border-t pt-4">
                  <Label className="text-lg font-bold">زيارة المدينة المنورة</Label>
                  <p className="text-sm text-muted-foreground">حدد السعر الإضافي لخيار زيارة المدينة المنورة (اختياري)</p>
                  <div className="space-y-2">
                    <Label>رسوم زيارة المدينة (ر.س)</Label>
                    <Input
                      type="number"
                      placeholder="مثال: 300"
                      value={tripForm.madinahVisitPrice}
                      onChange={(e) => setTripForm({ ...tripForm, madinahVisitPrice: e.target.value })}
                      data-testid="input-trip-madinah-visit-price"
                      className="max-w-sm"
                    />
                  </div>
                </div>

                <div className="space-y-4 border-t pt-4">
                  <Label className="text-lg font-bold">مدن المغادرة المتاحة</Label>
                  <p className="text-sm text-muted-foreground">يمكنك إضافة مدن مغادرة متعددة بأسعار ومواقع تجمع مختلفة</p>
                  <div className="flex flex-wrap gap-2 mb-2">
                    {newTripCities.map((city, index) => (
                      <div key={index} className="flex items-center gap-2 bg-muted px-3 py-2 rounded-lg">
                        <MapPin className="w-4 h-4 text-primary" />
                        <span className="font-medium">{city.cityName}</span>
                        <span className="text-sm text-muted-foreground">- {city.price} ر.س</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveNewTripCity(index)}
                          className="text-destructive hover:text-destructive/80 mr-2"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-2 items-end">
                    <div className="space-y-2">
                      <Label>اسم المدينة</Label>
                      <Input
                        placeholder="مثال: أبها"
                        value={newCityName}
                        onChange={(e) => setNewCityName(e.target.value)}
                        data-testid="input-new-city-name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>رابط موقع التجمع</Label>
                      <Input
                        type="url"
                        placeholder="https://maps.google.com/..."
                        value={newCityGatheringUrl}
                        onChange={(e) => setNewCityGatheringUrl(e.target.value)}
                        data-testid="input-new-city-gathering-url"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>السعر (ر.س)</Label>
                      <Input
                        type="number"
                        placeholder="0.00"
                        value={newCityPrice}
                        onChange={(e) => setNewCityPrice(e.target.value)}
                        data-testid="input-new-city-price"
                      />
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleAddNewTripCity}
                      className="gap-1"
                      data-testid="button-add-new-city"
                    >
                      <PlusCircle className="w-4 h-4" />
                      إضافة مدينة
                    </Button>
                  </div>
                </div>

                <div className="space-y-4 border-t pt-4">
                  <Label className="text-lg font-bold">مميزات الرحلة</Label>
                  <div className="flex flex-wrap gap-2 mb-2">
                    {newTripFeatures.map((feature, index) => (
                      <div key={index} className="flex items-center gap-2 bg-muted px-3 py-1 rounded-full">
                        {feature.icon && <img src={feature.icon} alt="" className="w-5 h-5 rounded" />}
                        <span>{feature.name}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveNewTripFeature(index)}
                          className="text-destructive hover:text-destructive/80"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                  <div className="flex flex-col md:flex-row gap-2 items-end">
                    <div className="flex-1 space-y-2">
                      <Label>اسم الميزة</Label>
                      <Input
                        placeholder="مثال: إفطار مجاني"
                        value={newFeatureName}
                        onChange={(e) => setNewFeatureName(e.target.value)}
                        data-testid="input-new-feature-name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>أيقونة الميزة (اختياري)</Label>
                      <div className="flex items-center gap-2">
                        <Input
                          type="file"
                          accept="image/*"
                          onChange={handleNewFeatureIconUpload}
                          disabled={uploadingNewFeatureIcon}
                          className="w-40"
                          data-testid="input-new-feature-icon"
                        />
                        {uploadingNewFeatureIcon && <Loader2 className="w-4 h-4 animate-spin" />}
                        {newFeatureIcon && <img src={newFeatureIcon} alt="" className="w-8 h-8 rounded" />}
                      </div>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleAddNewTripFeature}
                      className="gap-1"
                      data-testid="button-add-new-feature"
                    >
                      <PlusCircle className="w-4 h-4" />
                      إضافة ميزة
                    </Button>
                  </div>
                </div>

                <div className="pt-4">
                  <Button
                    className="w-full md:w-auto bg-primary hover:bg-primary/90 gap-2"
                    onClick={handleCreateTrip}
                    disabled={createTripMutation.isPending}
                    data-testid="button-add-trip"
                  >
                    {createTripMutation.isPending ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <PlusCircle className="w-4 h-4" />
                    )}
                    إضافة الرحلة
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Trips List */}
            <Card className="border-none shadow-md">
              <CardHeader>
                <CardTitle>جميع الرحلات</CardTitle>
                <CardDescription>عرض وتعديل وحذف الرحلات المتاحة</CardDescription>
              </CardHeader>
              <CardContent>
                {tripsLoading ? (
                  <div className="flex justify-center items-center py-20">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                    <span className="mr-3 text-lg">جاري تحميل الرحلات...</span>
                  </div>
                ) : !trips || trips.length === 0 ? (
                  <div className="text-center py-20 text-muted-foreground">
                    <p className="text-lg">لا توجد رحلات حالياً</p>
                  </div>
                ) : (
                  <div className="grid gap-4">
                    {trips.map((trip) => (
                      <div key={trip.id} className="border rounded-lg p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4" data-testid={`card-trip-${trip.id}`}>
                        <div className="flex-1 space-y-2">
                          <h3 className="font-bold text-lg">{trip.title}</h3>
                          <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Calendar className="w-4 h-4" />
                              {formatArabicDate(trip.departureDate)} - {formatArabicDate(trip.returnDate)}
                            </span>
                            <span className="flex items-center gap-1">
                              <MapPin className="w-4 h-4" />
                              {getCityName(trip.departureCity)}
                            </span>
                            <span className="flex items-center gap-1">
                              <Hotel className="w-4 h-4" />
                              {trip.hotelName}
                            </span>
                            <span className="flex items-center gap-1">
                              <DollarSign className="w-4 h-4" />
                              {trip.price} ر.س
                            </span>
                            <span className="flex items-center gap-1">
                              <Users className="w-4 h-4" />
                              {trip.capacity} مقعد
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="w-4 h-4" />
                              {trip.daysCount} أيام
                            </span>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Dialog
                            open={editingTrip?.id === trip.id}
                            onOpenChange={(open) => {
                              if (!open) setEditingTrip(null);
                            }}
                          >
                            <DialogTrigger asChild>
                              <Button
                                variant="outline"
                                size="sm"
                                className="gap-1"
                                onClick={() => setEditingTrip({ ...trip, privateSingleRoomPrice: (trip as any).privateSingleRoomPrice || null, madinahVisitPrice: (trip as any).madinahVisitPrice || null })}
                                data-testid={`button-edit-trip-${trip.id}`}
                              >
                                <Pencil className="w-4 h-4" />
                                تعديل
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto" dir="rtl">
                              <DialogHeader>
                                <DialogTitle>تعديل الرحلة</DialogTitle>
                              </DialogHeader>
                              {editingTrip?.id === trip.id && (
                                <div className="space-y-4 py-4">
                                  <div className="space-y-2">
                                    <Label>عنوان الرحلة</Label>
                                    <Input
                                      value={editingTrip.title}
                                      onChange={(e) => setEditingTrip({ ...editingTrip, title: e.target.value })}
                                    />
                                  </div>
                                  <div className="space-y-2">
                                    <Label>تاريخ المغادرة</Label>
                                    <Input
                                      type="date"
                                      value={editingTrip.departureDate}
                                      onChange={(e) => setEditingTrip({ ...editingTrip, departureDate: e.target.value })}
                                    />
                                  </div>
                                  <div className="space-y-2">
                                    <Label>تاريخ العودة</Label>
                                    <Input
                                      type="date"
                                      value={editingTrip.returnDate}
                                      onChange={(e) => setEditingTrip({ ...editingTrip, returnDate: e.target.value })}
                                    />
                                  </div>
                                  <div className="space-y-2">
                                    <Label>مدينة المغادرة</Label>
                                    <Select
                                      value={editingTrip.departureCity}
                                      onValueChange={(val) => setEditingTrip({ ...editingTrip, departureCity: val })}
                                    >
                                      <SelectTrigger>
                                        <SelectValue />
                                      </SelectTrigger>
                                      <SelectContent>
                                        {departureCities?.map((city) => (
                                          <SelectItem key={city.id} value={city.name}>{city.name}</SelectItem>
                                        ))}
                                      </SelectContent>
                                    </Select>
                                  </div>
                                  <div className="space-y-2">
                                    <Label>اسم الفندق</Label>
                                    <Input
                                      value={editingTrip.hotelName}
                                      onChange={(e) => setEditingTrip({ ...editingTrip, hotelName: e.target.value })}
                                    />
                                  </div>
                                  <div className="grid grid-cols-3 gap-4">
                                    <div className="space-y-2">
                                      <Label>السعر (ر.س)</Label>
                                      <Input
                                        type="number"
                                        value={editingTrip.price}
                                        onChange={(e) => setEditingTrip({ ...editingTrip, price: e.target.value })}
                                      />
                                    </div>
                                    <div className="space-y-2">
                                      <Label>العدد المتاح</Label>
                                      <Input
                                        type="number"
                                        value={editingTrip.capacity}
                                        onChange={(e) => setEditingTrip({ ...editingTrip, capacity: parseInt(e.target.value) || 0 })}
                                      />
                                    </div>
                                    <div className="space-y-2">
                                      <Label>عدد الأيام</Label>
                                      <Input
                                        type="number"
                                        value={editingTrip.daysCount}
                                        onChange={(e) => setEditingTrip({ ...editingTrip, daysCount: parseInt(e.target.value) || 3 })}
                                      />
                                    </div>
                                  </div>
                                  <div className="space-y-2">
                                    <Label>رابط موقع التجمع</Label>
                                    <Input
                                      type="url"
                                      placeholder="https://maps.google.com/..."
                                      value={editingTrip.gatheringLocationUrl || ""}
                                      onChange={(e) => setEditingTrip({ ...editingTrip, gatheringLocationUrl: e.target.value || null })}
                                    />
                                  </div>
                                  <div className="space-y-2">
                                    <Label>رابط موقع الفندق</Label>
                                    <Input
                                      type="url"
                                      placeholder="https://maps.google.com/..."
                                      value={editingTrip.hotelLocationUrl || ""}
                                      onChange={(e) => setEditingTrip({ ...editingTrip, hotelLocationUrl: e.target.value || null })}
                                    />
                                  </div>
                                  <div className="space-y-2">
                                    <Label>الصورة الرئيسية (البارزة)</Label>
                                    <div className="flex items-center gap-4">
                                      <Input
                                        type="file"
                                        accept="image/*"
                                        onChange={(e) => handleImageUpload(e, true)}
                                        disabled={uploadingEditImage}
                                        className="flex-1"
                                      />
                                      {uploadingEditImage && <Loader2 className="w-5 h-5 animate-spin" />}
                                      {editingTrip.image && (
                                        <img src={editingTrip.image} alt="معاينة" className="w-16 h-16 object-cover rounded" />
                                      )}
                                    </div>
                                  </div>
                                  <div className="space-y-2">
                                    <Label>الصورة الإضافية للعرض</Label>
                                    <div className="flex items-center gap-4">
                                      <Input
                                        type="file"
                                        accept="image/*"
                                        onChange={(e) => handleSecondaryImageUpload(e, true)}
                                        disabled={uploadingEditSecondaryImage}
                                        className="flex-1"
                                      />
                                      {uploadingEditSecondaryImage && <Loader2 className="w-5 h-5 animate-spin" />}
                                      {editingTrip.secondaryImage && (
                                        <img src={editingTrip.secondaryImage} alt="معاينة" className="w-16 h-16 object-cover rounded" />
                                      )}
                                    </div>
                                  </div>
                                  <div className="flex items-center justify-between border-t pt-4">
                                    <div className="space-y-0.5">
                                      <Label className="text-base font-medium">إظهار السعر للزوار</Label>
                                      <p className="text-sm text-muted-foreground">عند التفعيل سيظهر السعر في بطاقة الرحلة</p>
                                    </div>
                                    <Switch
                                      checked={editingTrip.showPrice}
                                      onCheckedChange={(checked) => setEditingTrip({ ...editingTrip, showPrice: checked })}
                                      data-testid="switch-edit-show-price"
                                    />
                                  </div>
                                  <div className="space-y-4 border-t pt-4">
                                    <Label className="text-lg font-bold">أسعار الغرف الخاصة (إضافي)</Label>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                      <div className="space-y-2">
                                        <Label>غرفة فردية خاصة (ر.س)</Label>
                                        <Input
                                          type="number"
                                          placeholder="مثال: 1000"
                                          value={editingTrip.privateSingleRoomPrice || ""}
                                          onChange={(e) => setEditingTrip({ ...editingTrip, privateSingleRoomPrice: e.target.value || null })}
                                          data-testid="input-edit-single-room-price"
                                        />
                                      </div>
                                      <div className="space-y-2">
                                        <Label>غرفة ثنائية خاصة (ر.س)</Label>
                                        <Input
                                          type="number"
                                          placeholder="مثال: 800"
                                          value={editingTrip.privateDoubleRoomPrice || ""}
                                          onChange={(e) => setEditingTrip({ ...editingTrip, privateDoubleRoomPrice: e.target.value || null })}
                                          data-testid="input-edit-double-room-price"
                                        />
                                      </div>
                                      <div className="space-y-2">
                                        <Label>غرفة ثلاثية خاصة (ر.س)</Label>
                                        <Input
                                          type="number"
                                          placeholder="مثال: 700"
                                          value={editingTrip.privateTripleRoomPrice || ""}
                                          onChange={(e) => setEditingTrip({ ...editingTrip, privateTripleRoomPrice: e.target.value || null })}
                                          data-testid="input-edit-triple-room-price"
                                        />
                                      </div>
                                    </div>
                                  </div>
                                  <div className="space-y-4 border-t pt-4">
                                    <Label className="text-lg font-bold">زيارة المدينة المنورة</Label>
                                    <div className="space-y-2">
                                      <Label>رسوم زيارة المدينة (ر.س)</Label>
                                      <Input
                                        type="number"
                                        placeholder="مثال: 300"
                                        value={editingTrip.madinahVisitPrice || ""}
                                        onChange={(e) => setEditingTrip({ ...editingTrip, madinahVisitPrice: e.target.value || null })}
                                        data-testid="input-edit-madinah-visit-price"
                                        className="max-w-sm"
                                      />
                                    </div>
                                  </div>
                                </div>
                              )}
                              <DialogFooter className="gap-2">
                                <DialogClose asChild>
                                  <Button variant="outline">إلغاء</Button>
                                </DialogClose>
                                <Button
                                  onClick={handleUpdateTrip}
                                  disabled={updateTripMutation.isPending}
                                  data-testid="button-save-trip"
                                >
                                  {updateTripMutation.isPending ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                  ) : "حفظ التغييرات"}
                                </Button>
                              </DialogFooter>
                            </DialogContent>
                          </Dialog>
                          <Button
                            variant="destructive"
                            size="sm"
                            className="gap-1"
                            onClick={() => setDeleteConfirmId({ type: 'trip', id: trip.id })}
                            data-testid={`button-delete-trip-${trip.id}`}
                          >
                            <Trash2 className="w-4 h-4" />
                            حذف
                          </Button>
                          <Button
                            variant="secondary"
                            size="sm"
                            className="gap-1"
                            onClick={() => setManagingFeaturesTrip({ ...trip, privateSingleRoomPrice: (trip as any).privateSingleRoomPrice || null, madinahVisitPrice: (trip as any).madinahVisitPrice || null })}
                            data-testid={`button-features-trip-${trip.id}`}
                          >
                            <Star className="w-4 h-4" />
                            المميزات
                          </Button>
                          <Button
                            variant="secondary"
                            size="sm"
                            className="gap-1"
                            onClick={() => setManagingCitiesTrip({ ...trip, privateSingleRoomPrice: (trip as any).privateSingleRoomPrice || null, madinahVisitPrice: (trip as any).madinahVisitPrice || null })}
                            data-testid={`button-cities-trip-${trip.id}`}
                          >
                            <MapPin className="w-4 h-4" />
                            المدن
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Bookings Management Tab */}
          <TabsContent value="bookings">
            <Card className="border-none shadow-md">
              <CardHeader>
                <CardTitle>جميع الحجوزات</CardTitle>
                <CardDescription>عرض وإدارة طلبات الحجز المقدمة من العملاء</CardDescription>
              </CardHeader>
              <CardContent>
                {bookingsLoading ? (
                  <div className="flex justify-center items-center py-20">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                    <span className="mr-3 text-lg">جاري تحميل الحجوزات...</span>
                  </div>
                ) : !bookings || bookings.length === 0 ? (
                  <div className="text-center py-20 text-muted-foreground">
                    <p className="text-lg">لا توجد حجوزات حالياً</p>
                  </div>
                ) : (
                  <div className="rounded-md border overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="text-right">رقم الحجز</TableHead>
                          <TableHead className="text-right">اسم العميل</TableHead>
                          <TableHead className="text-right">الرحلة</TableHead>
                          <TableHead className="text-right">رقم الجوال</TableHead>
                          <TableHead className="text-right">الركاب</TableHead>
                          <TableHead className="text-right">نوع الغرفة</TableHead>
                          <TableHead className="text-right">الحالة</TableHead>
                          <TableHead className="text-right">تحديث الحالة</TableHead>
                          <TableHead className="text-right">إجراءات</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {bookings.map((booking) => (
                          <TableRow key={booking.id} data-testid={`row-booking-${booking.id}`}>
                            <TableCell className="font-medium">#{booking.id}</TableCell>
                            <TableCell>{booking.customerName}</TableCell>
                            <TableCell className="max-w-[200px] truncate" title={getTripName(booking.tripId)}>
                              {getTripName(booking.tripId)}
                            </TableCell>
                            <TableCell>{booking.phone}</TableCell>
                            <TableCell>
                              <div className="text-sm">
                                <span>{booking.adultsCount} كبار</span>
                                {booking.childrenCount > 0 && (
                                  <span className="text-muted-foreground"> + {booking.childrenCount} صغار</span>
                                )}
                                {booking.childrenAges && (
                                  <div className="text-xs text-muted-foreground">
                                    أعمار: {booking.childrenAges.split(',').join('، ')} سنة
                                  </div>
                                )}
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline">
                                {booking.roomType === 'shared' ? 'مشتركة' :
                                  booking.roomType === 'private' ? 'خاصة' :
                                    booking.roomType === 'private_double' ? 'ثنائية خاصة' :
                                      booking.roomType === 'private_triple' ? 'ثلاثية خاصة' : 'مشتركة'}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <Badge variant={
                                booking.status === 'confirmed' ? 'default' :
                                  booking.status === 'cancelled' ? 'destructive' : 'secondary'
                              }>
                                {booking.status === 'confirmed' ? 'مؤكد' :
                                  booking.status === 'cancelled' ? 'ملغي' : 'قيد الانتظار'}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <Select
                                defaultValue={booking.status}
                                onValueChange={(val) => updateStatus(booking.id, val as 'pending' | 'confirmed' | 'cancelled')}
                                disabled={updateStatusMutation.isPending}
                              >
                                <SelectTrigger className="w-[130px]" data-testid={`select-status-${booking.id}`}>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="pending">قيد الانتظار</SelectItem>
                                  <SelectItem value="confirmed">تأكيد</SelectItem>
                                  <SelectItem value="cancelled">إلغاء</SelectItem>
                                </SelectContent>
                              </Select>
                            </TableCell>
                            <TableCell>
                              <div className="flex gap-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => setViewingBooking(booking)}
                                  data-testid={`button-view-booking-${booking.id}`}
                                >
                                  <Eye className="w-4 h-4" />
                                </Button>
                                <Button
                                  variant="destructive"
                                  size="sm"
                                  onClick={() => setDeleteConfirmId({ type: 'booking', id: booking.id })}
                                  data-testid={`button-delete-booking-${booking.id}`}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Booking Details Dialog */}
            <Dialog open={!!viewingBooking} onOpenChange={(open) => !open && setViewingBooking(null)}>
              <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <Users className="w-5 h-5" />
                    تفاصيل الحجز #{viewingBooking?.id}
                  </DialogTitle>
                </DialogHeader>
                {viewingBooking && (
                  <div className="space-y-4">
                    <div className="bg-muted/50 p-4 rounded-lg space-y-2">
                      <h4 className="font-bold border-b pb-2">معلومات الرحلة</h4>
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div><span className="text-muted-foreground">الرحلة: </span>{getTripName(viewingBooking.tripId)}</div>
                        <div><span className="text-muted-foreground">مدينة الانطلاق: </span>{viewingBooking.departureCity || '-'}</div>
                        <div><span className="text-muted-foreground">نوع الغرفة: </span>
                          {viewingBooking.roomType === 'shared' ? 'مشتركة' :
                            viewingBooking.roomType === 'private_single' ? 'فردية خاصة' :
                              viewingBooking.roomType === 'private_double' ? 'ثنائية خاصة' :
                                viewingBooking.roomType === 'private_triple' ? 'ثلاثية خاصة' : 'مشتركة'}
                        </div>
                        <div><span className="text-muted-foreground">زيارة المدينة: </span>{viewingBooking.madinahVisit ? 'نعم' : 'لا'}</div>
                      </div>
                    </div>

                    <div className="bg-muted/50 p-4 rounded-lg space-y-3">
                      <h4 className="font-bold border-b pb-2">قائمة الركاب ({viewingBooking.passengersCount} راكب)</h4>

                      <div className="bg-white border border-primary/20 p-3 rounded-lg">
                        <div className="font-bold text-primary mb-2">الحاجز الرئيسي</div>
                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <div><span className="text-muted-foreground">الاسم: </span>{viewingBooking.customerName}</div>
                          <div><span className="text-muted-foreground">رقم الهوية: </span>{viewingBooking.nationalId}</div>
                          <div><span className="text-muted-foreground">الجنسية: </span>{viewingBooking.nationality || '-'}</div>
                          <div><span className="text-muted-foreground">الجوال: </span>{viewingBooking.phone}</div>
                        </div>
                      </div>

                      {viewingBooking.additionalPassengers && (() => {
                        try {
                          const passengers = JSON.parse(viewingBooking.additionalPassengers);
                          return passengers.filter((p: any) => p.name?.trim()).map((p: any, i: number) => (
                            <div key={i} className="bg-white border p-3 rounded-lg">
                              <div className="font-medium mb-2">راكب {i + 2}</div>
                              <div className="grid grid-cols-2 gap-2 text-sm">
                                <div><span className="text-muted-foreground">الاسم: </span>{p.name}</div>
                                <div><span className="text-muted-foreground">رقم الهوية: </span>{p.nationalId}</div>
                                <div><span className="text-muted-foreground">الجنسية: </span>{p.nationality || '-'}</div>
                                {p.phone && <div><span className="text-muted-foreground">الجوال: </span>{p.phone}</div>}
                              </div>
                            </div>
                          ));
                        } catch { return null; }
                      })()}

                      {viewingBooking.childrenCount > 0 && (
                        <div className="bg-blue-50 border border-blue-200 p-3 rounded-lg">
                          <div className="font-medium text-blue-700">الأطفال ({viewingBooking.childrenCount})</div>
                          {viewingBooking.childrenAges && (
                            <div className="text-sm text-blue-600">أعمار: {viewingBooking.childrenAges.split(',').join('، ')} سنة</div>
                          )}
                        </div>
                      )}

                      {viewingBooking.infantsCount > 0 && (
                        <div className="bg-purple-50 border border-purple-200 p-3 rounded-lg">
                          <div className="font-medium text-purple-700">الرضع ({viewingBooking.infantsCount}) - مجاناً</div>
                        </div>
                      )}
                    </div>

                    <div className="flex justify-between items-center pt-2 border-t">
                      <span>تاريخ الحجز: {formatDate(viewingBooking.createdAt)}</span>
                      <Badge variant={viewingBooking.status === 'confirmed' ? 'default' : viewingBooking.status === 'cancelled' ? 'destructive' : 'secondary'}>
                        {viewingBooking.status === 'confirmed' ? 'مؤكد' : viewingBooking.status === 'cancelled' ? 'ملغي' : 'قيد الانتظار'}
                      </Badge>
                    </div>
                  </div>
                )}
                <DialogFooter>
                  <DialogClose asChild>
                    <Button>إغلاق</Button>
                  </DialogClose>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </TabsContent>

          {/* Contacts Tab */}
          <TabsContent value="contacts">
            <Card className="border-none shadow-md">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Mail className="w-5 h-5" />
                      رسائل التواصل
                      {unreadCount > 0 && (
                        <Badge variant="destructive" className="mr-2">{unreadCount} غير مقروءة</Badge>
                      )}
                    </CardTitle>
                    <CardDescription>عرض وإدارة رسائل العملاء</CardDescription>
                  </div>
                  <Button onClick={handleExportContacts} variant="outline" className="gap-2" data-testid="button-export-contacts">
                    <Download className="w-4 h-4" />
                    تصدير CSV
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {/* Filters */}
                <div className="flex flex-wrap gap-4 mb-6 p-4 bg-muted/50 rounded-lg">
                  <div className="space-y-2">
                    <Label>بحث بالموضوع</Label>
                    <Input
                      placeholder="ابحث في الموضوع..."
                      value={filterSubject}
                      onChange={(e) => setFilterSubject(e.target.value)}
                      className="w-48"
                      data-testid="input-filter-subject"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>التاريخ</Label>
                    <Input
                      type="date"
                      value={filterDate}
                      onChange={(e) => setFilterDate(e.target.value)}
                      className="w-48"
                      data-testid="input-filter-date"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>الحالة</Label>
                    <Select value={filterReadStatus} onValueChange={(value: "all" | "read" | "unread") => setFilterReadStatus(value)}>
                      <SelectTrigger className="w-40" data-testid="select-filter-read-status">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">الكل</SelectItem>
                        <SelectItem value="unread">غير مقروءة</SelectItem>
                        <SelectItem value="read">مقروءة</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  {(filterSubject || filterDate || filterReadStatus !== "all") && (
                    <div className="flex items-end">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setFilterSubject("");
                          setFilterDate("");
                          setFilterReadStatus("all");
                        }}
                        data-testid="button-clear-filters"
                      >
                        مسح الفلاتر
                      </Button>
                    </div>
                  )}
                </div>

                {contactsLoading ? (
                  <div className="flex justify-center items-center py-20">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                    <span className="mr-3 text-lg">جاري تحميل الرسائل...</span>
                  </div>
                ) : !contacts || contacts.length === 0 ? (
                  <div className="text-center py-20 text-muted-foreground">
                    <p className="text-lg">لا توجد رسائل حالياً</p>
                  </div>
                ) : filteredContacts.length === 0 ? (
                  <div className="text-center py-20 text-muted-foreground">
                    <p className="text-lg">لا توجد نتائج تطابق معايير البحث</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredContacts.map((contact: Contact) => (
                      <div
                        key={contact.id}
                        className={`border rounded-lg p-4 space-y-3 ${!contact.isRead ? 'bg-primary/5 border-primary/30' : ''}`}
                        data-testid={`card-contact-${contact.id}`}
                      >
                        <div className="flex justify-between items-start">
                          <div className="flex items-center gap-3">
                            {!contact.isRead && (
                              <div className="w-2 h-2 rounded-full bg-primary" />
                            )}
                            <div>
                              <h3 className="font-bold text-lg">{contact.fullName}</h3>
                              <p className="text-sm text-muted-foreground">{contact.email} | {contact.phone}</p>
                              <p className="text-xs text-muted-foreground mt-1">
                                {formatDate(contact.createdAt)} {new Date(contact.createdAt).toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })}
                              </p>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => updateReadStatusMutation.mutate({ id: contact.id, isRead: !contact.isRead })}
                              disabled={updateReadStatusMutation.isPending}
                              data-testid={`button-toggle-read-${contact.id}`}
                            >
                              {contact.isRead ? (
                                <><EyeOff className="w-4 h-4 ml-1" /> غير مقروءة</>
                              ) : (
                                <><Eye className="w-4 h-4 ml-1" /> مقروءة</>
                              )}
                            </Button>
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => setDeleteConfirmId({ type: 'contact', id: contact.id })}
                              data-testid={`button-delete-contact-${contact.id}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                        <div>
                          <Badge variant="outline" className="mb-2">{contact.subject}</Badge>
                          <p className="text-sm">{contact.message}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Departure Cities Tab */}
          <TabsContent value="cities">
            <Card className="border-none shadow-md">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="w-5 h-5" />
                  إدارة مدن المغادرة
                </CardTitle>
                <CardDescription>إضافة وتعديل وحذف مدن المغادرة المتاحة للرحلات</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Add new city form */}
                <div className="flex gap-4 items-end">
                  <div className="flex-1 space-y-2">
                    <Label>اسم المدينة الجديدة</Label>
                    <Input
                      placeholder="مثال: أبها، خميس مشيط، جازان"
                      value={departureCityName}
                      onChange={(e) => setDepartureCityName(e.target.value)}
                      data-testid="input-departure-city-name"
                    />
                  </div>
                  <Button
                    onClick={() => createDepartureCityMutation.mutate({ name: departureCityName.trim() })}
                    disabled={createDepartureCityMutation.isPending || !departureCityName.trim()}
                    className="gap-2"
                    data-testid="button-add-departure-city"
                  >
                    {createDepartureCityMutation.isPending ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <PlusCircle className="w-4 h-4" />
                    )}
                    إضافة مدينة
                  </Button>
                </div>

                {/* Cities list */}
                {departureCitiesLoading ? (
                  <div className="flex justify-center items-center py-20">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                    <span className="mr-3 text-lg">جاري تحميل المدن...</span>
                  </div>
                ) : !departureCities || departureCities.length === 0 ? (
                  <div className="text-center py-20 text-muted-foreground">
                    <MapPin className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p className="text-lg">لا توجد مدن مضافة حالياً</p>
                    <p className="text-sm">أضف مدن المغادرة لتظهر في نموذج إنشاء الرحلات</p>
                  </div>
                ) : (
                  <div className="border rounded-lg overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="text-right w-16">#</TableHead>
                          <TableHead className="text-right">اسم المدينة</TableHead>
                          <TableHead className="text-right w-40">الإجراءات</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {departureCities.map((city, index) => (
                          <TableRow key={city.id} data-testid={`row-city-${city.id}`}>
                            <TableCell className="font-medium">{index + 1}</TableCell>
                            <TableCell>
                              {editingCity?.id === city.id ? (
                                <Input
                                  value={editingCity.name}
                                  onChange={(e) => setEditingCity({ ...editingCity, name: e.target.value })}
                                  className="max-w-xs"
                                  data-testid={`input-edit-city-${city.id}`}
                                />
                              ) : (
                                <div className="flex items-center gap-2">
                                  <MapPin className="w-4 h-4 text-primary" />
                                  <span>{city.name}</span>
                                </div>
                              )}
                            </TableCell>
                            <TableCell>
                              <div className="flex gap-2">
                                {editingCity?.id === city.id ? (
                                  <>
                                    <Button
                                      size="sm"
                                      onClick={() => updateDepartureCityMutation.mutate({ id: city.id, name: editingCity.name.trim() })}
                                      disabled={updateDepartureCityMutation.isPending || !editingCity.name.trim()}
                                      data-testid={`button-save-city-${city.id}`}
                                    >
                                      {updateDepartureCityMutation.isPending ? (
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                      ) : "حفظ"}
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      onClick={() => setEditingCity(null)}
                                      data-testid={`button-cancel-edit-city-${city.id}`}
                                    >
                                      إلغاء
                                    </Button>
                                  </>
                                ) : (
                                  <>
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      onClick={() => setEditingCity({ id: city.id, name: city.name })}
                                      data-testid={`button-edit-city-${city.id}`}
                                    >
                                      <Pencil className="w-4 h-4" />
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="destructive"
                                      onClick={() => setDeletingCityId(city.id)}
                                      data-testid={`button-delete-city-${city.id}`}
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </Button>
                                  </>
                                )}
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Fleet Management Tab */}
          <TabsContent value="fleet" className="space-y-6">
            {/* Add New Fleet Form */}
            <Card className="border-none shadow-md">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PlusCircle className="w-5 h-5" />
                  إضافة عنصر أسطول جديد
                </CardTitle>
                <CardDescription>أدخل تفاصيل الحافلة أو المركبة الجديدة</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>اسم المركبة</Label>
                    <Input
                      placeholder="مثال: حافلة الجوف، مرسيدس VIP"
                      value={fleetForm.name}
                      onChange={(e) => setFleetForm({ ...fleetForm, name: e.target.value })}
                      data-testid="input-fleet-name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>نوع المركبة</Label>
                    <Select
                      value={fleetForm.type}
                      onValueChange={(val: 'company' | 'private') => setFleetForm({ ...fleetForm, type: val })}
                    >
                      <SelectTrigger data-testid="select-fleet-type">
                        <SelectValue placeholder="اختر النوع" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="company">شركات النقل</SelectItem>
                        <SelectItem value="private">خاص VIP</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>الوصف</Label>
                  <Input
                    placeholder="وصف المركبة ومميزاتها"
                    value={fleetForm.description}
                    onChange={(e) => setFleetForm({ ...fleetForm, description: e.target.value })}
                    data-testid="input-fleet-description"
                  />
                </div>
                <div className="space-y-2">
                  <Label>رابط فيديو يوتيوب (اختياري)</Label>
                  <Input
                    type="url"
                    placeholder="https://www.youtube.com/embed/..."
                    value={fleetForm.videoUrl}
                    onChange={(e) => setFleetForm({ ...fleetForm, videoUrl: e.target.value })}
                    data-testid="input-fleet-video"
                  />
                </div>
                <div className="space-y-2">
                  <Label>المميزات</Label>
                  <div className="flex gap-2">
                    <Input
                      placeholder="أضف ميزة جديدة"
                      value={newFleetFeature}
                      onChange={(e) => setNewFleetFeature(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleAddFleetFeature()}
                      data-testid="input-fleet-feature"
                    />
                    <Button type="button" onClick={handleAddFleetFeature} data-testid="button-add-fleet-feature">
                      <PlusCircle className="w-4 h-4" />
                    </Button>
                  </div>
                  {fleetForm.features.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {fleetForm.features.map((feature, index) => (
                        <Badge key={index} variant="secondary" className="gap-1 px-3 py-1">
                          {feature}
                          <button
                            onClick={() => handleRemoveFleetFeature(index)}
                            className="hover:text-destructive"
                            data-testid={`button-remove-fleet-feature-${index}`}
                          >
                            ×
                          </button>
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
                <div className="space-y-2">
                  <Label>صور المركبة</Label>
                  <div className="flex items-center gap-4">
                    <Input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFleetImageUpload(e)}
                      disabled={uploadingFleetImage}
                      data-testid="input-fleet-image"
                    />
                    {uploadingFleetImage && <Loader2 className="w-5 h-5 animate-spin" />}
                  </div>
                  {fleetForm.images.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {fleetForm.images.map((img, index) => (
                        <div key={index} className="relative group">
                          <img src={img} alt={`صورة ${index + 1}`} className="w-16 h-16 object-cover rounded" />
                          <button
                            type="button"
                            onClick={() => handleRemoveFleetImage(index)}
                            className="absolute -top-2 -right-2 bg-destructive text-white rounded-full w-5 h-5 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                            data-testid={`button-remove-fleet-image-${index}`}
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <Button
                  onClick={handleCreateFleet}
                  disabled={createFleetMutation.isPending || !fleetForm.name || !fleetForm.description}
                  className="w-full gap-2"
                  data-testid="button-create-fleet"
                >
                  {createFleetMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <PlusCircle className="w-4 h-4" />
                  )}
                  إضافة عنصر الأسطول
                </Button>
              </CardContent>
            </Card>

            {/* Fleet List */}
            <Card className="border-none shadow-md">
              <CardHeader>
                <CardTitle>عناصر الأسطول</CardTitle>
                <CardDescription>عرض وإدارة الحافلات والمركبات</CardDescription>
              </CardHeader>
              <CardContent>
                {fleetLoading ? (
                  <div className="flex justify-center items-center py-20">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                    <span className="mr-3 text-lg">جاري تحميل الأسطول...</span>
                  </div>
                ) : !fleetItems || fleetItems.length === 0 ? (
                  <div className="text-center py-20 text-muted-foreground">
                    <Bus className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p className="text-lg">لا توجد عناصر في الأسطول حالياً</p>
                  </div>
                ) : (
                  <div className="rounded-md border overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="text-right w-20">الصورة</TableHead>
                          <TableHead className="text-right">الاسم</TableHead>
                          <TableHead className="text-right">النوع</TableHead>
                          <TableHead className="text-right">المميزات</TableHead>
                          <TableHead className="text-right w-32">إجراءات</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {fleetItems.map((item: Fleet) => (
                          <TableRow key={item.id} data-testid={`row-fleet-${item.id}`}>
                            <TableCell>
                              {item.images && item.images.length > 0 ? (
                                <div className="relative">
                                  <img src={item.images[0]} alt={item.name} className="w-16 h-12 object-cover rounded" />
                                  {item.images.length > 1 && (
                                    <span className="absolute -top-1 -right-1 bg-primary text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                                      {item.images.length}
                                    </span>
                                  )}
                                </div>
                              ) : (
                                <div className="w-16 h-12 bg-muted rounded flex items-center justify-center">
                                  <Bus className="w-6 h-6 text-muted-foreground" />
                                </div>
                              )}
                            </TableCell>
                            <TableCell className="font-medium">{item.name}</TableCell>
                            <TableCell>
                              <Badge variant={item.type === 'company' ? 'default' : 'secondary'}>
                                {item.type === 'company' ? 'شركات النقل' : 'خاص VIP'}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <div className="flex flex-wrap gap-1">
                                {item.features.slice(0, 3).map((f, i) => (
                                  <Badge key={i} variant="outline" className="text-xs">{f}</Badge>
                                ))}
                                {item.features.length > 3 && (
                                  <Badge variant="outline" className="text-xs">+{item.features.length - 3}</Badge>
                                )}
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex gap-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => setEditingFleet(item)}
                                  data-testid={`button-edit-fleet-${item.id}`}
                                >
                                  <Pencil className="w-4 h-4" />
                                </Button>
                                <Button
                                  variant="destructive"
                                  size="sm"
                                  onClick={() => setDeleteConfirmId({ type: 'fleet', id: item.id })}
                                  data-testid={`button-delete-fleet-${item.id}`}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Hotels Management Tab */}
          <TabsContent value="hotels" className="space-y-6">
            {/* Add New Hotel Form */}
            <Card className="border-none shadow-md">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PlusCircle className="w-5 h-5" />
                  إضافة فندق جديد
                </CardTitle>
                <CardDescription>أدخل تفاصيل الفندق الجديد ليتم عرضه في الموقع</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>اسم الفندق</Label>
                    <Input
                      placeholder="مثال: فندق المروة رويال"
                      value={hotelForm.name}
                      onChange={(e) => setHotelForm({ ...hotelForm, name: e.target.value })}
                      data-testid="input-hotel-name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>المدينة</Label>
                    <Select
                      value={hotelForm.city}
                      onValueChange={(val) => setHotelForm({ ...hotelForm, city: val })}
                    >
                      <SelectTrigger data-testid="select-hotel-city">
                        <SelectValue placeholder="اختر المدينة" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="مكة المكرمة">مكة المكرمة</SelectItem>
                        <SelectItem value="المدينة المنورة">المدينة المنورة</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>الوصف</Label>
                  <Input
                    placeholder="وصف الفندق ومميزاته"
                    value={hotelForm.description}
                    onChange={(e) => setHotelForm({ ...hotelForm, description: e.target.value })}
                    data-testid="input-hotel-description"
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>تصنيف النجوم</Label>
                    <Select
                      value={hotelForm.stars}
                      onValueChange={(val) => setHotelForm({ ...hotelForm, stars: val })}
                    >
                      <SelectTrigger data-testid="select-hotel-stars">
                        <SelectValue placeholder="اختر التصنيف" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="5">5 نجوم</SelectItem>
                        <SelectItem value="4">4 نجوم</SelectItem>
                        <SelectItem value="3">3 نجوم</SelectItem>
                        <SelectItem value="2">2 نجوم</SelectItem>
                        <SelectItem value="1">1 نجمة</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>المسافة إلى الحرم</Label>
                    <Input
                      placeholder="مثال: 200 متر"
                      value={hotelForm.distanceToHaram}
                      onChange={(e) => setHotelForm({ ...hotelForm, distanceToHaram: e.target.value })}
                      data-testid="input-hotel-distance"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>رابط الموقع على الخريطة (اختياري)</Label>
                  <Input
                    type="url"
                    placeholder="https://maps.google.com/..."
                    value={hotelForm.locationUrl}
                    onChange={(e) => setHotelForm({ ...hotelForm, locationUrl: e.target.value })}
                    data-testid="input-hotel-location"
                  />
                </div>
                <div className="space-y-2">
                  <Label>المميزات</Label>
                  <div className="flex gap-2">
                    <Input
                      placeholder="أضف ميزة جديدة"
                      value={newHotelFeature}
                      onChange={(e) => setNewHotelFeature(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleAddHotelFeature()}
                      data-testid="input-hotel-feature"
                    />
                    <Button type="button" onClick={handleAddHotelFeature} data-testid="button-add-hotel-feature">
                      <PlusCircle className="w-4 h-4" />
                    </Button>
                  </div>
                  {hotelForm.features.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {hotelForm.features.map((feature, index) => (
                        <Badge key={index} variant="secondary" className="gap-1 px-3 py-1">
                          {feature}
                          <button
                            onClick={() => handleRemoveHotelFeature(index)}
                            className="hover:text-destructive"
                            data-testid={`button-remove-hotel-feature-${index}`}
                          >
                            ×
                          </button>
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
                <div className="space-y-2">
                  <Label>صور الفندق</Label>
                  <div className="flex items-center gap-4">
                    <Input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleHotelImageUpload(e)}
                      disabled={uploadingHotelImage}
                      data-testid="input-hotel-image"
                    />
                    {uploadingHotelImage && <Loader2 className="w-5 h-5 animate-spin" />}
                  </div>
                  {hotelForm.images.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {hotelForm.images.map((img, index) => (
                        <div key={index} className="relative group">
                          <img src={img} alt={`صورة ${index + 1}`} className="w-16 h-16 object-cover rounded" />
                          <button
                            type="button"
                            onClick={() => handleRemoveHotelImage(index)}
                            className="absolute -top-2 -right-2 bg-destructive text-white rounded-full w-5 h-5 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                            data-testid={`button-remove-hotel-image-${index}`}
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <Button
                  onClick={handleCreateHotel}
                  disabled={createHotelMutation.isPending || !hotelForm.name || !hotelForm.description || !hotelForm.distanceToHaram}
                  className="w-full gap-2"
                  data-testid="button-create-hotel"
                >
                  {createHotelMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <PlusCircle className="w-4 h-4" />
                  )}
                  إضافة الفندق
                </Button>
              </CardContent>
            </Card>

            {/* Hotels List */}
            <Card className="border-none shadow-md">
              <CardHeader>
                <CardTitle>قائمة الفنادق</CardTitle>
                <CardDescription>عرض وإدارة الفنادق المتاحة</CardDescription>
              </CardHeader>
              <CardContent>
                {hotelsLoading ? (
                  <div className="flex justify-center items-center py-20">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                    <span className="mr-3 text-lg">جاري تحميل الفنادق...</span>
                  </div>
                ) : !hotels || hotels.length === 0 ? (
                  <div className="text-center py-20 text-muted-foreground">
                    <Hotel className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p className="text-lg">لا توجد فنادق حالياً</p>
                  </div>
                ) : (
                  <div className="rounded-md border overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="text-right w-20">الصورة</TableHead>
                          <TableHead className="text-right">الاسم</TableHead>
                          <TableHead className="text-right">المدينة</TableHead>
                          <TableHead className="text-right">التصنيف</TableHead>
                          <TableHead className="text-right">المسافة للحرم</TableHead>
                          <TableHead className="text-right w-32">إجراءات</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {hotels.map((hotel: Hotel) => (
                          <TableRow key={hotel.id} data-testid={`row-hotel-${hotel.id}`}>
                            <TableCell>
                              {hotel.images && hotel.images.length > 0 ? (
                                <div className="relative">
                                  <img src={hotel.images[0]} alt={hotel.name} className="w-16 h-12 object-cover rounded" />
                                  {hotel.images.length > 1 && (
                                    <span className="absolute -top-1 -right-1 bg-primary text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                                      {hotel.images.length}
                                    </span>
                                  )}
                                </div>
                              ) : (
                                <div className="w-16 h-12 bg-muted rounded flex items-center justify-center">
                                  <Hotel className="w-6 h-6 text-muted-foreground" />
                                </div>
                              )}
                            </TableCell>
                            <TableCell className="font-medium">{hotel.name}</TableCell>
                            <TableCell>
                              <Badge variant="outline">{hotel.city}</Badge>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-1">
                                {Array.from({ length: hotel.stars }).map((_, i) => (
                                  <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                                ))}
                              </div>
                            </TableCell>
                            <TableCell>{hotel.distanceToHaram}</TableCell>
                            <TableCell>
                              <div className="flex gap-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => setEditingHotel(hotel)}
                                  data-testid={`button-edit-hotel-${hotel.id}`}
                                >
                                  <Pencil className="w-4 h-4" />
                                </Button>
                                <Button
                                  variant="destructive"
                                  size="sm"
                                  onClick={() => setDeleteConfirmId({ type: 'hotel', id: hotel.id })}
                                  data-testid={`button-delete-hotel-${hotel.id}`}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Gallery Management Tab */}
          <TabsContent value="gallery" className="space-y-6">
            <Card className="border-none shadow-md">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PlusCircle className="w-5 h-5" />
                  إضافة للمعرض
                </CardTitle>
                <CardDescription>أضف عدة صور وفيديوهات يوتيوب في نفس الوقت</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>اسم الرحلة (اختياري - يُطبق على جميع العناصر)</Label>
                    <Input
                      placeholder="مثال: رحلة نهاية الأسبوع"
                      value={galleryForm.tripName}
                      onChange={(e) => setGalleryForm({ ...galleryForm, tripName: e.target.value })}
                      data-testid="input-gallery-trip-name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>التاريخ (اختياري - يُطبق على جميع العناصر)</Label>
                    <Input
                      type="date"
                      value={galleryForm.date}
                      onChange={(e) => setGalleryForm({ ...galleryForm, date: e.target.value })}
                      data-testid="input-gallery-date"
                    />
                  </div>
                </div>

                <div className="border rounded-lg p-4 space-y-4">
                  <Label className="text-base font-semibold flex items-center gap-2">
                    <Upload className="w-4 h-4" />
                    رفع الصور
                  </Label>
                  <div className="flex items-center gap-4">
                    <Input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={(e) => handleGalleryImageUpload(e)}
                      disabled={uploadingGalleryImage}
                      className="flex-1"
                      data-testid="input-gallery-images"
                    />
                    {uploadingGalleryImage && (
                      <div className="flex items-center gap-2">
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span className="text-sm text-muted-foreground">جاري الرفع...</span>
                      </div>
                    )}
                  </div>
                  {pendingGalleryImages.length > 0 && (
                    <div className="space-y-2">
                      <Label className="text-sm text-muted-foreground">الصور المضافة ({pendingGalleryImages.length})</Label>
                      <div className="flex flex-wrap gap-3">
                        {pendingGalleryImages.map((img, index) => (
                          <div key={index} className="relative group">
                            <img src={img.url} alt={img.title} className="w-20 h-20 object-cover rounded-lg border" />
                            <button
                              type="button"
                              onClick={() => handleRemovePendingImage(index)}
                              className="absolute -top-2 -right-2 bg-destructive text-white rounded-full w-6 h-6 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity shadow-md"
                              data-testid={`button-remove-pending-image-${index}`}
                            >
                              ×
                            </button>
                            <Input
                              value={img.title}
                              onChange={(e) => {
                                const updated = [...pendingGalleryImages];
                                updated[index].title = e.target.value;
                                setPendingGalleryImages(updated);
                              }}
                              className="mt-1 text-xs h-7"
                              placeholder="عنوان الصورة"
                              data-testid={`input-pending-image-title-${index}`}
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="border rounded-lg p-4 space-y-4">
                  <Label className="text-base font-semibold flex items-center gap-2">
                    <Link className="w-4 h-4" />
                    إضافة فيديوهات يوتيوب
                  </Label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-sm">رابط الفيديو</Label>
                      <Input
                        type="url"
                        placeholder="https://www.youtube.com/watch?v=..."
                        value={newVideoUrl}
                        onChange={(e) => setNewVideoUrl(e.target.value)}
                        data-testid="input-gallery-video-url"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-sm">عنوان الفيديو (اختياري)</Label>
                      <div className="flex gap-2">
                        <Input
                          placeholder="مثال: جولة في الحرم المكي"
                          value={newVideoTitle}
                          onChange={(e) => setNewVideoTitle(e.target.value)}
                          onKeyPress={(e) => e.key === 'Enter' && handleAddVideoUrl()}
                          data-testid="input-gallery-video-title"
                        />
                        <Button type="button" onClick={handleAddVideoUrl} data-testid="button-add-video-url">
                          <PlusCircle className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                  {pendingGalleryVideos.length > 0 && (
                    <div className="space-y-2">
                      <Label className="text-sm text-muted-foreground">الفيديوهات المضافة ({pendingGalleryVideos.length})</Label>
                      <div className="space-y-3">
                        {pendingGalleryVideos.map((video, index) => (
                          <div key={index} className="p-3 border rounded-lg bg-muted/30 space-y-2">
                            <div className="flex items-center gap-3">
                              <div className="w-12 h-12 bg-muted rounded flex items-center justify-center overflow-hidden">
                                {video.thumbnail ? (
                                  <img src={video.thumbnail} alt="" className="w-full h-full object-cover" />
                                ) : (
                                  <span className="text-xl">🎬</span>
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <Input
                                  value={video.title}
                                  onChange={(e) => {
                                    const updated = [...pendingGalleryVideos];
                                    updated[index].title = e.target.value;
                                    setPendingGalleryVideos(updated);
                                  }}
                                  className="h-8 text-sm"
                                  placeholder="عنوان الفيديو"
                                  data-testid={`input-pending-video-title-${index}`}
                                />
                                <p className="text-xs text-muted-foreground truncate mt-1" dir="ltr">{video.url}</p>
                              </div>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleRemovePendingVideo(index)}
                                data-testid={`button-remove-pending-video-${index}`}
                              >
                                <Trash2 className="w-4 h-4 text-destructive" />
                              </Button>
                            </div>
                            <div className="flex items-center gap-2">
                              <Label className="text-xs whitespace-nowrap">صورة مصغرة:</Label>
                              <Input
                                type="file"
                                accept="image/*"
                                className="h-8 text-xs"
                                onChange={async (e) => {
                                  const file = e.target.files?.[0];
                                  if (!file) return;
                                  try {
                                    const result = await api.upload(file);
                                    const updated = [...pendingGalleryVideos];
                                    updated[index].thumbnail = result.url;
                                    setPendingGalleryVideos(updated);
                                    toast({ title: "تم رفع الصورة المصغرة" });
                                  } catch (error: any) {
                                    toast({ title: "خطأ في رفع الصورة", description: error.message, variant: "destructive" });
                                  }
                                }}
                                data-testid={`input-pending-video-thumbnail-${index}`}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {(pendingGalleryImages.length > 0 || pendingGalleryVideos.length > 0) && (
                  <div className="bg-muted/50 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">إجمالي العناصر: {pendingGalleryImages.length + pendingGalleryVideos.length}</p>
                        <p className="text-sm text-muted-foreground">
                          {pendingGalleryImages.length} صورة، {pendingGalleryVideos.length} فيديو
                        </p>
                      </div>
                      <Button
                        onClick={handleCreateGallery}
                        disabled={creatingBatchGallery}
                        className="gap-2"
                        data-testid="button-create-gallery"
                      >
                        {creatingBatchGallery ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <PlusCircle className="w-4 h-4" />
                        )}
                        إضافة الكل للمعرض
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="border-none shadow-md">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Image className="w-5 h-5" />
                  المعرض الحالي
                </CardTitle>
                <CardDescription>قائمة الصور والفيديوهات في المعرض</CardDescription>
              </CardHeader>
              <CardContent>
                {galleryLoading ? (
                  <div className="flex justify-center items-center py-8">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                  </div>
                ) : !galleryItems || galleryItems.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <p>لا توجد عناصر في المعرض</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="text-right">الصورة</TableHead>
                          <TableHead className="text-right">العنوان</TableHead>
                          <TableHead className="text-right">النوع</TableHead>
                          <TableHead className="text-right">الرحلة</TableHead>
                          <TableHead className="text-right">التاريخ</TableHead>
                          <TableHead className="text-right">الإجراءات</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {galleryItems.map((item: Gallery) => (
                          <TableRow key={item.id} data-testid={`gallery-row-${item.id}`}>
                            <TableCell>
                              {item.type === 'image' ? (
                                <img
                                  src={item.url}
                                  alt={item.title}
                                  className="w-16 h-16 object-cover rounded"
                                />
                              ) : (
                                <div className="w-16 h-16 bg-muted rounded flex items-center justify-center">
                                  {item.thumbnail ? (
                                    <img
                                      src={item.thumbnail}
                                      alt={item.title}
                                      className="w-16 h-16 object-cover rounded"
                                    />
                                  ) : (
                                    <span className="text-2xl">🎬</span>
                                  )}
                                </div>
                              )}
                            </TableCell>
                            <TableCell className="font-medium">{item.title}</TableCell>
                            <TableCell>
                              <Badge variant={item.type === 'image' ? 'default' : 'secondary'}>
                                {item.type === 'image' ? 'صورة' : 'فيديو'}
                              </Badge>
                            </TableCell>
                            <TableCell>{item.tripName || '-'}</TableCell>
                            <TableCell>{item.date || '-'}</TableCell>
                            <TableCell>
                              <div className="flex gap-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => setEditingGallery(item)}
                                  data-testid={`button-edit-gallery-${item.id}`}
                                >
                                  <Pencil className="w-4 h-4" />
                                </Button>
                                <Button
                                  variant="destructive"
                                  size="sm"
                                  onClick={() => setDeleteConfirmId({ type: 'gallery', id: item.id })}
                                  data-testid={`button-delete-gallery-${item.id}`}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Services Tab */}
          <TabsContent value="services" className="space-y-6">
            <Card className="border-none shadow-md">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PlusCircle className="w-5 h-5" />
                  إضافة خدمة جديدة
                </CardTitle>
                <CardDescription>أضف خدمات لعرضها في الصفحة الرئيسية</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>عنوان الخدمة *</Label>
                    <Input
                      placeholder="مثال: نقل حديث ومكيف"
                      value={serviceForm.title}
                      onChange={(e) => setServiceForm({ ...serviceForm, title: e.target.value })}
                      data-testid="input-service-title"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>الأيقونة *</Label>
                    <Select
                      value={serviceForm.icon}
                      onValueChange={(val) => setServiceForm({ ...serviceForm, icon: val })}
                    >
                      <SelectTrigger data-testid="select-service-icon">
                        <SelectValue placeholder="اختر أيقونة" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Bus">باص</SelectItem>
                        <SelectItem value="Hotel">فندق</SelectItem>
                        <SelectItem value="Users">مجموعات</SelectItem>
                        <SelectItem value="Star">نجمة</SelectItem>
                        <SelectItem value="ShieldCheck">أمان</SelectItem>
                        <SelectItem value="Clock">ساعة</SelectItem>
                        <SelectItem value="MapPin">موقع</SelectItem>
                        <SelectItem value="Phone">هاتف</SelectItem>
                        <SelectItem value="Mail">بريد</SelectItem>
                        <SelectItem value="Calendar">تقويم</SelectItem>
                        <SelectItem value="DollarSign">سعر</SelectItem>
                        <SelectItem value="Settings">إعدادات</SelectItem>
                        <SelectItem value="Wrench">أدوات</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label>وصف الخدمة *</Label>
                    <Input
                      placeholder="وصف مختصر للخدمة"
                      value={serviceForm.description}
                      onChange={(e) => setServiceForm({ ...serviceForm, description: e.target.value })}
                      data-testid="input-service-description"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>الترتيب</Label>
                    <Input
                      type="number"
                      placeholder="1"
                      value={serviceForm.order}
                      onChange={(e) => setServiceForm({ ...serviceForm, order: e.target.value })}
                      data-testid="input-service-order"
                    />
                  </div>
                </div>
                <Button
                  className="mt-4 gap-2"
                  onClick={() => {
                    if (!serviceForm.title.trim() || !serviceForm.description.trim()) {
                      toast({ title: "يرجى ملء جميع الحقول المطلوبة", variant: "destructive" });
                      return;
                    }
                    createServiceMutation.mutate({
                      title: serviceForm.title.trim(),
                      description: serviceForm.description.trim(),
                      icon: serviceForm.icon,
                      order: parseInt(serviceForm.order) || 1,
                    });
                  }}
                  disabled={createServiceMutation.isPending}
                  data-testid="button-add-service"
                >
                  {createServiceMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <PlusCircle className="w-4 h-4" />
                  )}
                  إضافة الخدمة
                </Button>
              </CardContent>
            </Card>

            <Card className="border-none shadow-md">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Wrench className="w-5 h-5" />
                  الخدمات الحالية
                </CardTitle>
                <CardDescription>عرض وتعديل الخدمات المتاحة</CardDescription>
              </CardHeader>
              <CardContent>
                {servicesLoading ? (
                  <div className="flex justify-center items-center py-20">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                    <span className="mr-3 text-lg">جاري تحميل الخدمات...</span>
                  </div>
                ) : !services || services.length === 0 ? (
                  <div className="text-center py-10 text-muted-foreground">
                    <Wrench className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>لا توجد خدمات مضافة</p>
                    <p className="text-sm">أضف خدمات جديدة ليتم عرضها في الصفحة الرئيسية</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>الأيقونة</TableHead>
                          <TableHead>العنوان</TableHead>
                          <TableHead>الوصف</TableHead>
                          <TableHead>الترتيب</TableHead>
                          <TableHead>إجراءات</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {services.map((service: Service) => (
                          <TableRow key={service.id} data-testid={`row-service-${service.id}`}>
                            <TableCell>
                              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                                {service.icon === 'Bus' && <Bus className="w-5 h-5" />}
                                {service.icon === 'Hotel' && <Hotel className="w-5 h-5" />}
                                {service.icon === 'Users' && <Users className="w-5 h-5" />}
                                {service.icon === 'Star' && <Star className="w-5 h-5" />}
                                {service.icon === 'ShieldCheck' && <ShieldCheck className="w-5 h-5" />}
                                {service.icon === 'Clock' && <Clock className="w-5 h-5" />}
                                {service.icon === 'MapPin' && <MapPin className="w-5 h-5" />}
                                {service.icon === 'Phone' && <Phone className="w-5 h-5" />}
                                {service.icon === 'Mail' && <Mail className="w-5 h-5" />}
                                {service.icon === 'Calendar' && <Calendar className="w-5 h-5" />}
                                {service.icon === 'DollarSign' && <DollarSign className="w-5 h-5" />}
                                {service.icon === 'Settings' && <Settings className="w-5 h-5" />}
                                {service.icon === 'Wrench' && <Wrench className="w-5 h-5" />}
                              </div>
                            </TableCell>
                            <TableCell className="font-medium">{service.title}</TableCell>
                            <TableCell className="max-w-xs truncate">{service.description}</TableCell>
                            <TableCell>{service.order}</TableCell>
                            <TableCell>
                              <div className="flex gap-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => setEditingService(service)}
                                  data-testid={`button-edit-service-${service.id}`}
                                >
                                  <Pencil className="w-4 h-4" />
                                </Button>
                                <Button
                                  variant="destructive"
                                  size="sm"
                                  onClick={() => setDeleteConfirmId({ type: 'service', id: service.id })}
                                  data-testid={`button-delete-service-${service.id}`}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Why Choose Us Tab */}
          <TabsContent value="why-choose-us" className="space-y-6">
            <Card className="border-none shadow-md">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PlusCircle className="w-5 h-5" />
                  إضافة ميزة جديدة
                </CardTitle>
                <CardDescription>أضف مميزات لقسم "لماذا تختار قوافل الزائرين" في الصفحة الرئيسية</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>عنوان الميزة *</Label>
                    <Input
                      placeholder="مثال: مصداقية وأمان"
                      value={whyChooseUsForm.title}
                      onChange={(e) => setWhyChooseUsForm({ ...whyChooseUsForm, title: e.target.value })}
                      data-testid="input-why-choose-us-title"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>الأيقونة *</Label>
                    <Select
                      value={whyChooseUsForm.icon}
                      onValueChange={(val) => setWhyChooseUsForm({ ...whyChooseUsForm, icon: val })}
                    >
                      <SelectTrigger data-testid="select-why-choose-us-icon">
                        <SelectValue placeholder="اختر أيقونة" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ShieldCheck">أمان</SelectItem>
                        <SelectItem value="Clock">ساعة</SelectItem>
                        <SelectItem value="MapPin">موقع</SelectItem>
                        <SelectItem value="Bus">باص</SelectItem>
                        <SelectItem value="Hotel">فندق</SelectItem>
                        <SelectItem value="Users">مجموعات</SelectItem>
                        <SelectItem value="Star">نجمة</SelectItem>
                        <SelectItem value="Phone">هاتف</SelectItem>
                        <SelectItem value="Mail">بريد</SelectItem>
                        <SelectItem value="Calendar">تقويم</SelectItem>
                        <SelectItem value="DollarSign">سعر</SelectItem>
                        <SelectItem value="Settings">إعدادات</SelectItem>
                        <SelectItem value="Wrench">أدوات</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label>وصف الميزة *</Label>
                    <Input
                      placeholder="وصف مختصر للميزة"
                      value={whyChooseUsForm.description}
                      onChange={(e) => setWhyChooseUsForm({ ...whyChooseUsForm, description: e.target.value })}
                      data-testid="input-why-choose-us-description"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>الترتيب</Label>
                    <Input
                      type="number"
                      placeholder="1"
                      value={whyChooseUsForm.order}
                      onChange={(e) => setWhyChooseUsForm({ ...whyChooseUsForm, order: e.target.value })}
                      data-testid="input-why-choose-us-order"
                    />
                  </div>
                </div>
                <Button
                  className="mt-4 gap-2"
                  onClick={() => {
                    if (!whyChooseUsForm.title.trim() || !whyChooseUsForm.description.trim()) {
                      toast({ title: "يرجى ملء جميع الحقول المطلوبة", variant: "destructive" });
                      return;
                    }
                    createWhyChooseUsMutation.mutate({
                      title: whyChooseUsForm.title.trim(),
                      description: whyChooseUsForm.description.trim(),
                      icon: whyChooseUsForm.icon,
                      order: parseInt(whyChooseUsForm.order) || 1,
                    });
                  }}
                  disabled={createWhyChooseUsMutation.isPending}
                  data-testid="button-add-why-choose-us"
                >
                  {createWhyChooseUsMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <PlusCircle className="w-4 h-4" />
                  )}
                  إضافة الميزة
                </Button>
              </CardContent>
            </Card>

            <Card className="border-none shadow-md">
              <CardHeader>
                <CardTitle>المميزات الحالية</CardTitle>
                <CardDescription>مميزات قسم "لماذا تختار قوافل الزائرين" المعروضة في الصفحة الرئيسية</CardDescription>
              </CardHeader>
              <CardContent>
                {whyChooseUsLoading ? (
                  <div className="flex justify-center items-center py-10">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                  </div>
                ) : !whyChooseUsItems || whyChooseUsItems.length === 0 ? (
                  <div className="text-center py-10 text-muted-foreground">
                    لا توجد مميزات مضافة حالياً
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-16">الأيقونة</TableHead>
                          <TableHead>العنوان</TableHead>
                          <TableHead className="max-w-xs">الوصف</TableHead>
                          <TableHead className="w-20">الترتيب</TableHead>
                          <TableHead className="w-24">إجراءات</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {whyChooseUsItems.sort((a, b) => a.order - b.order).map((item) => (
                          <TableRow key={item.id} data-testid={`row-why-choose-us-${item.id}`}>
                            <TableCell>
                              <div className="w-8 h-8 rounded-full bg-secondary/20 flex items-center justify-center text-secondary">
                                {item.icon === 'ShieldCheck' && <ShieldCheck className="w-5 h-5" />}
                                {item.icon === 'Clock' && <Clock className="w-5 h-5" />}
                                {item.icon === 'MapPin' && <MapPin className="w-5 h-5" />}
                                {item.icon === 'Bus' && <Bus className="w-5 h-5" />}
                                {item.icon === 'Hotel' && <Hotel className="w-5 h-5" />}
                                {item.icon === 'Users' && <Users className="w-5 h-5" />}
                                {item.icon === 'Star' && <Star className="w-5 h-5" />}
                                {item.icon === 'Phone' && <Phone className="w-5 h-5" />}
                                {item.icon === 'Mail' && <Mail className="w-5 h-5" />}
                                {item.icon === 'Calendar' && <Calendar className="w-5 h-5" />}
                                {item.icon === 'DollarSign' && <DollarSign className="w-5 h-5" />}
                                {item.icon === 'Settings' && <Settings className="w-5 h-5" />}
                                {item.icon === 'Wrench' && <Wrench className="w-5 h-5" />}
                              </div>
                            </TableCell>
                            <TableCell className="font-medium">{item.title}</TableCell>
                            <TableCell className="max-w-xs truncate">{item.description}</TableCell>
                            <TableCell>{item.order}</TableCell>
                            <TableCell>
                              <div className="flex gap-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => setEditingWhyChooseUs(item)}
                                  data-testid={`button-edit-why-choose-us-${item.id}`}
                                >
                                  <Pencil className="w-4 h-4" />
                                </Button>
                                <Button
                                  variant="destructive"
                                  size="sm"
                                  onClick={() => setDeleteConfirmId({ type: 'whyChooseUs', id: item.id })}
                                  data-testid={`button-delete-why-choose-us-${item.id}`}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Partners Tab */}
          <TabsContent value="partners" className="space-y-6">
            <Card className="border-none shadow-md">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PlusCircle className="w-5 h-5" />
                  إضافة شريك جديد
                </CardTitle>
                <CardDescription>أضف شركاء النجاح والجمعيات الخيرية وأهل الخير الداعمين</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>اسم الشريك *</Label>
                    <Input
                      placeholder="مثال: شركة الراجحي"
                      value={partnerForm.name}
                      onChange={(e) => setPartnerForm({ ...partnerForm, name: e.target.value })}
                      data-testid="input-partner-name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>نوع الشريك *</Label>
                    <Select
                      value={partnerForm.type}
                      onValueChange={(val: 'success' | 'charity' | 'supporter') => setPartnerForm({ ...partnerForm, type: val })}
                    >
                      <SelectTrigger data-testid="select-partner-type">
                        <SelectValue placeholder="اختر نوع الشريك" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="success">شركاء النجاح</SelectItem>
                        <SelectItem value="charity">الجمعيات الخيرية</SelectItem>
                        <SelectItem value="supporter">أهل الخير الداعمين</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label>وصف الشريك *</Label>
                    <Input
                      placeholder="وصف مختصر للشريك ونوع الشراكة"
                      value={partnerForm.description}
                      onChange={(e) => setPartnerForm({ ...partnerForm, description: e.target.value })}
                      data-testid="input-partner-description"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>صورة الشريك</Label>
                    <div className="flex gap-2">
                      <Input
                        type="file"
                        accept="image/*"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          setUploadingPartnerImage(true);
                          try {
                            const result = await api.upload(file);
                            setPartnerForm({ ...partnerForm, image: result.url });
                            toast({ title: "تم رفع الصورة بنجاح" });
                          } catch (error: any) {
                            toast({ title: "خطأ في رفع الصورة", description: error.message, variant: "destructive" });
                          } finally {
                            setUploadingPartnerImage(false);
                          }
                        }}
                        disabled={uploadingPartnerImage}
                        data-testid="input-partner-image"
                      />
                      {uploadingPartnerImage && <Loader2 className="w-5 h-5 animate-spin" />}
                    </div>
                    {partnerForm.image && (
                      <div className="mt-2">
                        <img src={partnerForm.image} alt="معاينة" className="w-16 h-16 rounded-full object-cover" />
                      </div>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label>الترتيب</Label>
                    <Input
                      type="number"
                      placeholder="1"
                      value={partnerForm.order}
                      onChange={(e) => setPartnerForm({ ...partnerForm, order: e.target.value })}
                      data-testid="input-partner-order"
                    />
                  </div>
                </div>
                <Button
                  className="mt-4 gap-2"
                  onClick={() => {
                    if (!partnerForm.name.trim() || !partnerForm.description.trim()) {
                      toast({ title: "يرجى ملء جميع الحقول المطلوبة", variant: "destructive" });
                      return;
                    }
                    createPartnerMutation.mutate({
                      name: partnerForm.name.trim(),
                      description: partnerForm.description.trim(),
                      image: partnerForm.image || "/placeholder-partner.jpg",
                      type: partnerForm.type,
                      order: parseInt(partnerForm.order) || 1,
                    });
                  }}
                  disabled={createPartnerMutation.isPending}
                  data-testid="button-add-partner"
                >
                  {createPartnerMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <PlusCircle className="w-4 h-4" />
                  )}
                  إضافة الشريك
                </Button>
              </CardContent>
            </Card>

            <Card className="border-none shadow-md">
              <CardHeader>
                <CardTitle>الشركاء الحاليون</CardTitle>
                <CardDescription>قائمة الشركاء المعروضة في الصفحة الرئيسية</CardDescription>
              </CardHeader>
              <CardContent>
                {partnersLoading ? (
                  <div className="flex justify-center items-center py-10">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                  </div>
                ) : !partners || partners.length === 0 ? (
                  <div className="text-center py-10 text-muted-foreground">
                    لا يوجد شركاء مضافين حالياً
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-16">الصورة</TableHead>
                          <TableHead>الاسم</TableHead>
                          <TableHead>النوع</TableHead>
                          <TableHead className="max-w-xs">الوصف</TableHead>
                          <TableHead className="w-20">الترتيب</TableHead>
                          <TableHead className="w-24">إجراءات</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {partners.sort((a, b) => a.order - b.order).map((partner) => (
                          <TableRow key={partner.id} data-testid={`row-partner-${partner.id}`}>
                            <TableCell>
                              <div className="w-10 h-10 rounded-full overflow-hidden bg-slate-100">
                                {partner.image ? (
                                  <img src={partner.image} alt={partner.name} className="w-full h-full object-cover" />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                                    <Image className="w-5 h-5" />
                                  </div>
                                )}
                              </div>
                            </TableCell>
                            <TableCell className="font-medium">{partner.name}</TableCell>
                            <TableCell>
                              <Badge variant={partner.type === 'success' ? 'default' : partner.type === 'charity' ? 'secondary' : 'outline'}>
                                {partner.type === 'success' ? 'شركاء النجاح' : partner.type === 'charity' ? 'الجمعيات الخيرية' : 'أهل الخير الداعمين'}
                              </Badge>
                            </TableCell>
                            <TableCell className="max-w-xs truncate">{partner.description}</TableCell>
                            <TableCell>{partner.order}</TableCell>
                            <TableCell>
                              <div className="flex gap-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => setEditingPartner(partner)}
                                  data-testid={`button-edit-partner-${partner.id}`}
                                >
                                  <Pencil className="w-4 h-4" />
                                </Button>
                                <Button
                                  variant="destructive"
                                  size="sm"
                                  onClick={() => setDeleteConfirmId({ type: 'partner', id: partner.id })}
                                  data-testid={`button-delete-partner-${partner.id}`}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Testimonials Tab */}
          <TabsContent value="testimonials" className="space-y-6">
            <Card className="border-none shadow-md">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PlusCircle className="w-5 h-5" />
                  إضافة شهادة جديدة
                </CardTitle>
                <CardDescription>أضف آراء وشهادات ضيوف الرحمن عن تجربتهم معنا</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>الاسم *</Label>
                    <Input
                      placeholder="مثال: أحمد محمد"
                      value={testimonialForm.name}
                      onChange={(e) => setTestimonialForm({ ...testimonialForm, name: e.target.value })}
                      data-testid="input-testimonial-name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>الصفة / الوظيفة</Label>
                    <Input
                      placeholder="مثال: معتمر من الرياض"
                      value={testimonialForm.role}
                      onChange={(e) => setTestimonialForm({ ...testimonialForm, role: e.target.value })}
                      data-testid="input-testimonial-role"
                    />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label>نص الشهادة *</Label>
                    <Input
                      placeholder="رأي العميل في الخدمة المقدمة"
                      value={testimonialForm.content}
                      onChange={(e) => setTestimonialForm({ ...testimonialForm, content: e.target.value })}
                      data-testid="input-testimonial-content"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>التقييم (من 5)</Label>
                    <Select
                      value={testimonialForm.rating}
                      onValueChange={(val) => setTestimonialForm({ ...testimonialForm, rating: val })}
                    >
                      <SelectTrigger data-testid="select-testimonial-rating">
                        <SelectValue placeholder="اختر التقييم" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="5">5 نجوم</SelectItem>
                        <SelectItem value="4">4 نجوم</SelectItem>
                        <SelectItem value="3">3 نجوم</SelectItem>
                        <SelectItem value="2">نجمتان</SelectItem>
                        <SelectItem value="1">نجمة واحدة</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>صورة العميل</Label>
                    <div className="flex gap-2">
                      <Input
                        type="file"
                        accept="image/*"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          setUploadingTestimonialImage(true);
                          try {
                            const result = await api.upload(file);
                            setTestimonialForm({ ...testimonialForm, image: result.url });
                            toast({ title: "تم رفع الصورة بنجاح" });
                          } catch (error: any) {
                            toast({ title: "خطأ في رفع الصورة", description: error.message, variant: "destructive" });
                          } finally {
                            setUploadingTestimonialImage(false);
                          }
                        }}
                        disabled={uploadingTestimonialImage}
                        data-testid="input-testimonial-image"
                      />
                      {uploadingTestimonialImage && <Loader2 className="w-5 h-5 animate-spin" />}
                    </div>
                    {testimonialForm.image && (
                      <div className="mt-2">
                        <img src={testimonialForm.image} alt="معاينة" className="w-16 h-16 rounded-full object-cover" />
                      </div>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label>الترتيب</Label>
                    <Input
                      type="number"
                      placeholder="1"
                      value={testimonialForm.order}
                      onChange={(e) => setTestimonialForm({ ...testimonialForm, order: e.target.value })}
                      data-testid="input-testimonial-order"
                    />
                  </div>
                </div>
                <Button
                  className="mt-4 gap-2"
                  onClick={() => {
                    if (!testimonialForm.name.trim() || !testimonialForm.content.trim()) {
                      toast({ title: "يرجى ملء جميع الحقول المطلوبة", variant: "destructive" });
                      return;
                    }
                    createTestimonialMutation.mutate({
                      name: testimonialForm.name.trim(),
                      role: testimonialForm.role.trim() || "معتمر",
                      content: testimonialForm.content.trim(),
                      rating: parseInt(testimonialForm.rating) || 5,
                      image: testimonialForm.image || "/placeholder-avatar.jpg",
                      order: parseInt(testimonialForm.order) || 1,
                    });
                  }}
                  disabled={createTestimonialMutation.isPending}
                  data-testid="button-add-testimonial"
                >
                  {createTestimonialMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <PlusCircle className="w-4 h-4" />
                  )}
                  إضافة الشهادة
                </Button>
              </CardContent>
            </Card>

            <Card className="border-none shadow-md">
              <CardHeader>
                <CardTitle>الشهادات الحالية</CardTitle>
                <CardDescription>قائمة شهادات العملاء المعروضة في قسم "قالوا عنا"</CardDescription>
              </CardHeader>
              <CardContent>
                {testimonialsLoading ? (
                  <div className="flex justify-center items-center py-10">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                  </div>
                ) : !testimonials || testimonials.length === 0 ? (
                  <div className="text-center py-10 text-muted-foreground">
                    لا توجد شهادات مضافة حالياً
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-16">الصورة</TableHead>
                          <TableHead>الاسم</TableHead>
                          <TableHead>الصفة</TableHead>
                          <TableHead className="max-w-xs">الشهادة</TableHead>
                          <TableHead className="w-20">التقييم</TableHead>
                          <TableHead className="w-20">الترتيب</TableHead>
                          <TableHead className="w-24">إجراءات</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {testimonials.sort((a, b) => a.order - b.order).map((testimonial) => (
                          <TableRow key={testimonial.id} data-testid={`row-testimonial-${testimonial.id}`}>
                            <TableCell>
                              <div className="w-10 h-10 rounded-full overflow-hidden bg-slate-100">
                                {testimonial.image ? (
                                  <img src={testimonial.image} alt={testimonial.name} className="w-full h-full object-cover" />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                                    <Image className="w-5 h-5" />
                                  </div>
                                )}
                              </div>
                            </TableCell>
                            <TableCell className="font-medium">{testimonial.name}</TableCell>
                            <TableCell>{testimonial.role}</TableCell>
                            <TableCell className="max-w-xs truncate">{testimonial.content}</TableCell>
                            <TableCell>
                              <div className="flex items-center gap-1">
                                {[...Array(5)].map((_, i) => (
                                  <Star
                                    key={i}
                                    className={`w-3 h-3 ${i < testimonial.rating ? "text-yellow-500 fill-yellow-500" : "text-gray-300"}`}
                                  />
                                ))}
                              </div>
                            </TableCell>
                            <TableCell>{testimonial.order}</TableCell>
                            <TableCell>
                              <div className="flex gap-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => setEditingTestimonial(testimonial)}
                                  data-testid={`button-edit-testimonial-${testimonial.id}`}
                                >
                                  <Pencil className="w-4 h-4" />
                                </Button>
                                <Button
                                  variant="destructive"
                                  size="sm"
                                  onClick={() => setDeleteConfirmId({ type: 'testimonial', id: testimonial.id })}
                                  data-testid={`button-delete-testimonial-${testimonial.id}`}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings">
            <Card className="border-none shadow-md">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building2 className="w-5 h-5" />
                  إعدادات بيانات الشركة
                </CardTitle>
                <CardDescription>تعديل بيانات التواصل والموقع التي تظهر في صفحة "تواصل معنا"</CardDescription>
              </CardHeader>
              <CardContent>
                {companyInfoLoading ? (
                  <div className="flex justify-center items-center py-20">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                    <span className="mr-3 text-lg">جاري تحميل البيانات...</span>
                  </div>
                ) : (
                  <form onSubmit={(e) => {
                    e.preventDefault();
                    updateCompanyInfoMutation.mutate({
                      phone1: companyInfoForm.phone1,
                      phone2: companyInfoForm.phone2 || null,
                      email1: companyInfoForm.email1,
                      email2: companyInfoForm.email2 || null,
                      address: companyInfoForm.address,
                      city: companyInfoForm.city,
                      workHoursWeekdays: companyInfoForm.workHoursWeekdays,
                      workHoursFriday: companyInfoForm.workHoursFriday || null,
                      mapUrl: companyInfoForm.mapUrl || null,
                      whatsapp: companyInfoForm.whatsapp || null,
                      aboutUs: companyInfoForm.aboutUs || null,
                      aboutImage: companyInfoForm.aboutImage || null,
                      whyChooseUsImage: companyInfoForm.whyChooseUsImage || null,
                    } as any);
                  }} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label className="flex items-center gap-2"><Phone className="w-4 h-4" /> رقم الهاتف الأول *</Label>
                        <Input
                          placeholder="مثال: 0507778888"
                          value={companyInfoForm.phone1}
                          onChange={(e) => setCompanyInfoForm(prev => ({ ...prev, phone1: e.target.value }))}
                          data-testid="input-company-phone1"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="flex items-center gap-2"><Phone className="w-4 h-4" /> رقم الهاتف الثاني</Label>
                        <Input
                          placeholder="اختياري"
                          value={companyInfoForm.phone2}
                          onChange={(e) => setCompanyInfoForm(prev => ({ ...prev, phone2: e.target.value }))}
                          data-testid="input-company-phone2"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="flex items-center gap-2"><MailIcon className="w-4 h-4" /> البريد الإلكتروني الأول *</Label>
                        <Input
                          type="email"
                          placeholder="مثال: info@company.com"
                          value={companyInfoForm.email1}
                          onChange={(e) => setCompanyInfoForm(prev => ({ ...prev, email1: e.target.value }))}
                          data-testid="input-company-email1"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="flex items-center gap-2"><MailIcon className="w-4 h-4" /> البريد الإلكتروني الثاني</Label>
                        <Input
                          type="email"
                          placeholder="اختياري"
                          value={companyInfoForm.email2}
                          onChange={(e) => setCompanyInfoForm(prev => ({ ...prev, email2: e.target.value }))}
                          data-testid="input-company-email2"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="flex items-center gap-2"><MapPin className="w-4 h-4" /> العنوان *</Label>
                        <Input
                          placeholder="عنوان المكتب"
                          value={companyInfoForm.address}
                          onChange={(e) => setCompanyInfoForm(prev => ({ ...prev, address: e.target.value }))}
                          data-testid="input-company-address"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="flex items-center gap-2"><MapPin className="w-4 h-4" /> المدينة *</Label>
                        <Input
                          placeholder="اسم المدينة"
                          value={companyInfoForm.city}
                          onChange={(e) => setCompanyInfoForm(prev => ({ ...prev, city: e.target.value }))}
                          data-testid="input-company-city"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="flex items-center gap-2"><Clock className="w-4 h-4" /> ساعات العمل (السبت - الخميس) *</Label>
                        <Input
                          placeholder="مثال: 9:00 ص - 10:00 م"
                          value={companyInfoForm.workHoursWeekdays}
                          onChange={(e) => setCompanyInfoForm(prev => ({ ...prev, workHoursWeekdays: e.target.value }))}
                          data-testid="input-company-hours-weekdays"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="flex items-center gap-2"><Clock className="w-4 h-4" /> ساعات العمل (الجمعة)</Label>
                        <Input
                          placeholder="مثال: 4:00 م - 10:00 م"
                          value={companyInfoForm.workHoursFriday}
                          onChange={(e) => setCompanyInfoForm(prev => ({ ...prev, workHoursFriday: e.target.value }))}
                          data-testid="input-company-hours-friday"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="flex items-center gap-2"><Link className="w-4 h-4" /> رابط خرائط جوجل</Label>
                        <Input
                          type="url"
                          placeholder="رابط الموقع على خرائط جوجل"
                          value={companyInfoForm.mapUrl}
                          onChange={(e) => setCompanyInfoForm(prev => ({ ...prev, mapUrl: e.target.value }))}
                          data-testid="input-company-map"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="flex items-center gap-2"><Phone className="w-4 h-4" /> رقم الواتساب</Label>
                        <Input
                          placeholder="مثال: 966507778888"
                          value={companyInfoForm.whatsapp}
                          onChange={(e) => setCompanyInfoForm(prev => ({ ...prev, whatsapp: e.target.value }))}
                          data-testid="input-company-whatsapp"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label className="flex items-center gap-2"><Building2 className="w-4 h-4" /> من نحن</Label>
                      <textarea
                        className="w-full min-h-[200px] p-3 border rounded-md resize-y bg-background text-foreground"
                        placeholder="اكتب نبذة عن الشركة وخدماتها..."
                        value={companyInfoForm.aboutUs}
                        onChange={(e) => setCompanyInfoForm(prev => ({ ...prev, aboutUs: e.target.value }))}
                        data-testid="input-company-about"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="flex items-center gap-2"><Image className="w-4 h-4" /> صورة قسم "من نحن"</Label>
                      <div className="flex items-center gap-4">
                        <Input
                          type="file"
                          accept="image/*"
                          onChange={handleAboutImageUpload}
                          disabled={uploadingAboutImage}
                          data-testid="input-about-image"
                        />
                        {uploadingAboutImage && <Loader2 className="w-5 h-5 animate-spin" />}
                      </div>
                      {companyInfoForm.aboutImage && (
                        <div className="mt-2">
                          <img src={companyInfoForm.aboutImage} alt="صورة من نحن" className="w-32 h-32 object-cover rounded-lg" />
                        </div>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label className="flex items-center gap-2"><Image className="w-4 h-4" /> صورة قسم "لماذا نحن"</Label>
                      <div className="flex items-center gap-4">
                        <Input
                          type="file"
                          accept="image/*"
                          onChange={handleWhyChooseUsImageUpload}
                          disabled={uploadingWhyChooseUsImage}
                          data-testid="input-why-choose-us-image"
                        />
                        {uploadingWhyChooseUsImage && <Loader2 className="w-5 h-5 animate-spin" />}
                      </div>
                      {companyInfoForm.whyChooseUsImage && (
                        <div className="mt-2">
                          <img src={companyInfoForm.whyChooseUsImage} alt="صورة لماذا نحن" className="w-32 h-32 object-cover rounded-lg" />
                        </div>
                      )}
                    </div>
                    <Button
                      type="submit"
                      disabled={updateCompanyInfoMutation.isPending || !companyInfo}
                      className="gap-2"
                      data-testid="button-save-company-info"
                    >
                      {updateCompanyInfoMutation.isPending ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Settings className="w-4 h-4" />
                      )}
                      حفظ التغييرات
                    </Button>
                  </form>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      {/* Edit Gallery Dialog */}
      <Dialog open={!!editingGallery} onOpenChange={(open) => {
        if (!open) setEditingGallery(null);
      }}>
        <DialogContent dir="rtl" className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Pencil className="w-5 h-5" />
              تعديل عنصر المعرض
            </DialogTitle>
          </DialogHeader>
          {editingGallery && (
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>العنوان</Label>
                <Input
                  value={editingGallery.title}
                  onChange={(e) => setEditingGallery({ ...editingGallery, title: e.target.value })}
                  data-testid="input-edit-gallery-title"
                />
              </div>
              <div className="space-y-2">
                <Label>نوع الوسائط</Label>
                <Select
                  value={editingGallery.type}
                  onValueChange={(val) => setEditingGallery({ ...editingGallery, type: val })}
                >
                  <SelectTrigger data-testid="select-edit-gallery-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="image">صورة</SelectItem>
                    <SelectItem value="video">فيديو</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>اسم الرحلة</Label>
                  <Input
                    value={editingGallery.tripName || ""}
                    onChange={(e) => setEditingGallery({ ...editingGallery, tripName: e.target.value || null })}
                    data-testid="input-edit-gallery-trip-name"
                  />
                </div>
                <div className="space-y-2">
                  <Label>التاريخ</Label>
                  <Input
                    type="date"
                    value={editingGallery.date || ""}
                    onChange={(e) => setEditingGallery({ ...editingGallery, date: e.target.value || null })}
                    data-testid="input-edit-gallery-date"
                  />
                </div>
              </div>
              {editingGallery.type === 'image' ? (
                <div className="space-y-2">
                  <Label>الصورة</Label>
                  <div className="flex items-center gap-4">
                    <Input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleGalleryImageUpload(e, true)}
                      disabled={uploadingEditGalleryImage}
                      className="flex-1"
                      data-testid="input-edit-gallery-image"
                    />
                    {uploadingEditGalleryImage && <Loader2 className="w-5 h-5 animate-spin" />}
                    {editingGallery.url && (
                      <img src={editingGallery.url} alt="معاينة" className="w-16 h-16 object-cover rounded" />
                    )}
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>رابط الفيديو</Label>
                    <Input
                      type="url"
                      value={editingGallery.url}
                      onChange={(e) => setEditingGallery({ ...editingGallery, url: e.target.value })}
                      data-testid="input-edit-gallery-video-url"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>صورة مصغرة</Label>
                    <div className="flex items-center gap-4">
                      <Input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleGalleryThumbnailUpload(e, true)}
                        disabled={uploadingEditGalleryThumbnail}
                        className="flex-1"
                        data-testid="input-edit-gallery-thumbnail"
                      />
                      {uploadingEditGalleryThumbnail && <Loader2 className="w-5 h-5 animate-spin" />}
                      {editingGallery.thumbnail && (
                        <img src={editingGallery.thumbnail} alt="معاينة" className="w-16 h-16 object-cover rounded" />
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingGallery(null)}>
              إلغاء
            </Button>
            <Button
              onClick={handleUpdateGallery}
              disabled={updateGalleryMutation.isPending}
              data-testid="button-save-gallery"
            >
              {updateGalleryMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                "حفظ التغييرات"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Service Dialog */}
      <Dialog open={!!editingService} onOpenChange={(open) => {
        if (!open) setEditingService(null);
      }}>
        <DialogContent dir="rtl" className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Pencil className="w-5 h-5" />
              تعديل الخدمة
            </DialogTitle>
          </DialogHeader>
          {editingService && (
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>عنوان الخدمة *</Label>
                <Input
                  value={editingService.title}
                  onChange={(e) => setEditingService({ ...editingService, title: e.target.value })}
                  data-testid="input-edit-service-title"
                />
              </div>
              <div className="space-y-2">
                <Label>الأيقونة *</Label>
                <Select
                  value={editingService.icon}
                  onValueChange={(val) => setEditingService({ ...editingService, icon: val })}
                >
                  <SelectTrigger data-testid="select-edit-service-icon">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Bus">باص</SelectItem>
                    <SelectItem value="Hotel">فندق</SelectItem>
                    <SelectItem value="Users">مجموعات</SelectItem>
                    <SelectItem value="Star">نجمة</SelectItem>
                    <SelectItem value="ShieldCheck">أمان</SelectItem>
                    <SelectItem value="Clock">ساعة</SelectItem>
                    <SelectItem value="MapPin">موقع</SelectItem>
                    <SelectItem value="Phone">هاتف</SelectItem>
                    <SelectItem value="Mail">بريد</SelectItem>
                    <SelectItem value="Calendar">تقويم</SelectItem>
                    <SelectItem value="DollarSign">سعر</SelectItem>
                    <SelectItem value="Settings">إعدادات</SelectItem>
                    <SelectItem value="Wrench">أدوات</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>وصف الخدمة *</Label>
                <Input
                  value={editingService.description}
                  onChange={(e) => setEditingService({ ...editingService, description: e.target.value })}
                  data-testid="input-edit-service-description"
                />
              </div>
              <div className="space-y-2">
                <Label>الترتيب</Label>
                <Input
                  type="number"
                  value={editingService.order}
                  onChange={(e) => setEditingService({ ...editingService, order: parseInt(e.target.value) || 1 })}
                  data-testid="input-edit-service-order"
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingService(null)}>
              إلغاء
            </Button>
            <Button
              onClick={() => {
                if (!editingService) return;
                updateServiceMutation.mutate({
                  id: editingService.id,
                  data: {
                    title: editingService.title,
                    description: editingService.description,
                    icon: editingService.icon,
                    order: editingService.order,
                  },
                });
              }}
              disabled={updateServiceMutation.isPending}
              data-testid="button-save-service"
            >
              {updateServiceMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                "حفظ التغييرات"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Why Choose Us Dialog */}
      <Dialog open={!!editingWhyChooseUs} onOpenChange={(open) => {
        if (!open) setEditingWhyChooseUs(null);
      }}>
        <DialogContent dir="rtl" className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Pencil className="w-5 h-5" />
              تعديل الميزة
            </DialogTitle>
          </DialogHeader>
          {editingWhyChooseUs && (
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>عنوان الميزة *</Label>
                <Input
                  value={editingWhyChooseUs.title}
                  onChange={(e) => setEditingWhyChooseUs({ ...editingWhyChooseUs, title: e.target.value })}
                  data-testid="input-edit-why-choose-title"
                />
              </div>
              <div className="space-y-2">
                <Label>الأيقونة *</Label>
                <Select
                  value={editingWhyChooseUs.icon}
                  onValueChange={(val) => setEditingWhyChooseUs({ ...editingWhyChooseUs, icon: val })}
                >
                  <SelectTrigger data-testid="select-edit-why-choose-icon">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ShieldCheck">أمان</SelectItem>
                    <SelectItem value="Clock">ساعة</SelectItem>
                    <SelectItem value="MapPin">موقع</SelectItem>
                    <SelectItem value="Bus">باص</SelectItem>
                    <SelectItem value="Hotel">فندق</SelectItem>
                    <SelectItem value="Users">مجموعات</SelectItem>
                    <SelectItem value="Star">نجمة</SelectItem>
                    <SelectItem value="Phone">هاتف</SelectItem>
                    <SelectItem value="Mail">بريد</SelectItem>
                    <SelectItem value="Calendar">تقويم</SelectItem>
                    <SelectItem value="DollarSign">سعر</SelectItem>
                    <SelectItem value="Settings">إعدادات</SelectItem>
                    <SelectItem value="Wrench">أدوات</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>وصف الميزة *</Label>
                <Input
                  value={editingWhyChooseUs.description}
                  onChange={(e) => setEditingWhyChooseUs({ ...editingWhyChooseUs, description: e.target.value })}
                  data-testid="input-edit-why-choose-description"
                />
              </div>
              <div className="space-y-2">
                <Label>الترتيب</Label>
                <Input
                  type="number"
                  value={editingWhyChooseUs.order}
                  onChange={(e) => setEditingWhyChooseUs({ ...editingWhyChooseUs, order: parseInt(e.target.value) || 1 })}
                  data-testid="input-edit-why-choose-order"
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingWhyChooseUs(null)}>
              إلغاء
            </Button>
            <Button
              onClick={() => {
                if (!editingWhyChooseUs) return;
                updateWhyChooseUsMutation.mutate({
                  id: editingWhyChooseUs.id,
                  data: {
                    title: editingWhyChooseUs.title,
                    description: editingWhyChooseUs.description,
                    icon: editingWhyChooseUs.icon,
                    order: editingWhyChooseUs.order,
                  },
                });
              }}
              disabled={updateWhyChooseUsMutation.isPending}
              data-testid="button-save-why-choose"
            >
              {updateWhyChooseUsMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                "حفظ التغييرات"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Partner Dialog */}
      <Dialog open={!!editingPartner} onOpenChange={(open) => {
        if (!open) setEditingPartner(null);
      }}>
        <DialogContent dir="rtl" className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Pencil className="w-5 h-5" />
              تعديل الشريك
            </DialogTitle>
          </DialogHeader>
          {editingPartner && (
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>اسم الشريك *</Label>
                <Input
                  value={editingPartner.name}
                  onChange={(e) => setEditingPartner({ ...editingPartner, name: e.target.value })}
                  data-testid="input-edit-partner-name"
                />
              </div>
              <div className="space-y-2">
                <Label>نوع الشريك *</Label>
                <Select
                  value={editingPartner.type}
                  onValueChange={(val: 'success' | 'charity' | 'supporter') => setEditingPartner({ ...editingPartner, type: val })}
                >
                  <SelectTrigger data-testid="select-edit-partner-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="success">شركاء النجاح</SelectItem>
                    <SelectItem value="charity">الجمعيات الخيرية</SelectItem>
                    <SelectItem value="supporter">أهل الخير الداعمين</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>وصف الشريك *</Label>
                <Input
                  value={editingPartner.description}
                  onChange={(e) => setEditingPartner({ ...editingPartner, description: e.target.value })}
                  data-testid="input-edit-partner-description"
                />
              </div>
              <div className="space-y-2">
                <Label>صورة الشريك</Label>
                <div className="flex gap-2 items-center">
                  {editingPartner.image && (
                    <img src={editingPartner.image} alt="الصورة الحالية" className="w-12 h-12 rounded-full object-cover" />
                  )}
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      setUploadingEditPartnerImage(true);
                      try {
                        const result = await api.upload(file);
                        setEditingPartner({ ...editingPartner, image: result.url });
                        toast({ title: "تم رفع الصورة بنجاح" });
                      } catch (error: any) {
                        toast({ title: "خطأ في رفع الصورة", description: error.message, variant: "destructive" });
                      } finally {
                        setUploadingEditPartnerImage(false);
                      }
                    }}
                    disabled={uploadingEditPartnerImage}
                    data-testid="input-edit-partner-image"
                  />
                  {uploadingEditPartnerImage && <Loader2 className="w-5 h-5 animate-spin" />}
                </div>
              </div>
              <div className="space-y-2">
                <Label>الترتيب</Label>
                <Input
                  type="number"
                  value={editingPartner.order}
                  onChange={(e) => setEditingPartner({ ...editingPartner, order: parseInt(e.target.value) || 1 })}
                  data-testid="input-edit-partner-order"
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingPartner(null)}>
              إلغاء
            </Button>
            <Button
              onClick={() => {
                if (!editingPartner) return;
                updatePartnerMutation.mutate({
                  id: editingPartner.id,
                  data: {
                    name: editingPartner.name,
                    description: editingPartner.description,
                    image: editingPartner.image,
                    type: editingPartner.type,
                    order: editingPartner.order,
                  },
                });
              }}
              disabled={updatePartnerMutation.isPending}
              data-testid="button-save-partner"
            >
              {updatePartnerMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                "حفظ التغييرات"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Testimonial Dialog */}
      <Dialog open={!!editingTestimonial} onOpenChange={(open) => {
        if (!open) setEditingTestimonial(null);
      }}>
        <DialogContent dir="rtl" className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Pencil className="w-5 h-5" />
              تعديل الشهادة
            </DialogTitle>
          </DialogHeader>
          {editingTestimonial && (
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>الاسم *</Label>
                <Input
                  value={editingTestimonial.name}
                  onChange={(e) => setEditingTestimonial({ ...editingTestimonial, name: e.target.value })}
                  data-testid="input-edit-testimonial-name"
                />
              </div>
              <div className="space-y-2">
                <Label>الصفة / الوظيفة</Label>
                <Input
                  value={editingTestimonial.role}
                  onChange={(e) => setEditingTestimonial({ ...editingTestimonial, role: e.target.value })}
                  data-testid="input-edit-testimonial-role"
                />
              </div>
              <div className="space-y-2">
                <Label>نص الشهادة *</Label>
                <Input
                  value={editingTestimonial.content}
                  onChange={(e) => setEditingTestimonial({ ...editingTestimonial, content: e.target.value })}
                  data-testid="input-edit-testimonial-content"
                />
              </div>
              <div className="space-y-2">
                <Label>التقييم</Label>
                <Select
                  value={String(editingTestimonial.rating)}
                  onValueChange={(val) => setEditingTestimonial({ ...editingTestimonial, rating: parseInt(val) })}
                >
                  <SelectTrigger data-testid="select-edit-testimonial-rating">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="5">5 نجوم</SelectItem>
                    <SelectItem value="4">4 نجوم</SelectItem>
                    <SelectItem value="3">3 نجوم</SelectItem>
                    <SelectItem value="2">نجمتان</SelectItem>
                    <SelectItem value="1">نجمة واحدة</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>صورة العميل</Label>
                <div className="flex gap-2 items-center">
                  {editingTestimonial.image && (
                    <img src={editingTestimonial.image} alt="الصورة الحالية" className="w-12 h-12 rounded-full object-cover" />
                  )}
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      setUploadingEditTestimonialImage(true);
                      try {
                        const result = await api.upload(file);
                        setEditingTestimonial({ ...editingTestimonial, image: result.url });
                        toast({ title: "تم رفع الصورة بنجاح" });
                      } catch (error: any) {
                        toast({ title: "خطأ في رفع الصورة", description: error.message, variant: "destructive" });
                      } finally {
                        setUploadingEditTestimonialImage(false);
                      }
                    }}
                    disabled={uploadingEditTestimonialImage}
                    data-testid="input-edit-testimonial-image"
                  />
                  {uploadingEditTestimonialImage && <Loader2 className="w-5 h-5 animate-spin" />}
                </div>
              </div>
              <div className="space-y-2">
                <Label>الترتيب</Label>
                <Input
                  type="number"
                  value={editingTestimonial.order}
                  onChange={(e) => setEditingTestimonial({ ...editingTestimonial, order: parseInt(e.target.value) || 1 })}
                  data-testid="input-edit-testimonial-order"
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingTestimonial(null)}>
              إلغاء
            </Button>
            <Button
              onClick={() => {
                if (!editingTestimonial) return;
                updateTestimonialMutation.mutate({
                  id: editingTestimonial.id,
                  data: {
                    name: editingTestimonial.name,
                    role: editingTestimonial.role,
                    content: editingTestimonial.content,
                    rating: editingTestimonial.rating,
                    image: editingTestimonial.image,
                    order: editingTestimonial.order,
                  },
                });
              }}
              disabled={updateTestimonialMutation.isPending}
              data-testid="button-save-testimonial"
            >
              {updateTestimonialMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                "حفظ التغييرات"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Fleet Dialog */}
      <Dialog open={!!editingFleet} onOpenChange={(open) => {
        if (!open) {
          setEditingFleet(null);
          setEditFleetNewFeature("");
        }
      }}>
        <DialogContent dir="rtl" className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Pencil className="w-5 h-5" />
              تعديل عنصر الأسطول
            </DialogTitle>
          </DialogHeader>
          {editingFleet && (
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>اسم المركبة</Label>
                  <Input
                    value={editingFleet.name}
                    onChange={(e) => setEditingFleet({ ...editingFleet, name: e.target.value })}
                    data-testid="input-edit-fleet-name"
                  />
                </div>
                <div className="space-y-2">
                  <Label>نوع المركبة</Label>
                  <Select
                    value={editingFleet.type}
                    onValueChange={(val: 'company' | 'private') => setEditingFleet({ ...editingFleet, type: val })}
                  >
                    <SelectTrigger data-testid="select-edit-fleet-type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="company">شركات النقل</SelectItem>
                      <SelectItem value="private">خاص VIP</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>الوصف</Label>
                <Input
                  value={editingFleet.description}
                  onChange={(e) => setEditingFleet({ ...editingFleet, description: e.target.value })}
                  data-testid="input-edit-fleet-description"
                />
              </div>
              <div className="space-y-2">
                <Label>رابط فيديو يوتيوب (اختياري)</Label>
                <Input
                  type="url"
                  value={editingFleet.videoUrl || ""}
                  onChange={(e) => setEditingFleet({ ...editingFleet, videoUrl: e.target.value || null })}
                  data-testid="input-edit-fleet-video"
                />
              </div>
              <div className="space-y-2">
                <Label>المميزات</Label>
                <div className="flex gap-2">
                  <Input
                    placeholder="أضف ميزة جديدة"
                    value={editFleetNewFeature}
                    onChange={(e) => setEditFleetNewFeature(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleAddEditFleetFeature()}
                    data-testid="input-edit-fleet-feature"
                  />
                  <Button type="button" onClick={handleAddEditFleetFeature} data-testid="button-add-edit-fleet-feature">
                    <PlusCircle className="w-4 h-4" />
                  </Button>
                </div>
                {editingFleet.features.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {editingFleet.features.map((feature, index) => (
                      <Badge key={index} variant="secondary" className="gap-1 px-3 py-1">
                        {feature}
                        <button
                          onClick={() => handleRemoveEditFleetFeature(index)}
                          className="hover:text-destructive"
                          data-testid={`button-remove-edit-fleet-feature-${index}`}
                        >
                          ×
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
              <div className="space-y-2">
                <Label>صور المركبة</Label>
                <div className="flex items-center gap-4">
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFleetImageUpload(e, true)}
                    disabled={uploadingEditFleetImage}
                    data-testid="input-edit-fleet-image"
                  />
                  {uploadingEditFleetImage && <Loader2 className="w-5 h-5 animate-spin" />}
                </div>
                {editingFleet.images && editingFleet.images.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {editingFleet.images.map((img, index) => (
                      <div key={index} className="relative group">
                        <img src={img} alt={`صورة ${index + 1}`} className="w-16 h-16 object-cover rounded" />
                        <button
                          type="button"
                          onClick={() => handleRemoveFleetImage(index, true)}
                          className="absolute -top-2 -right-2 bg-destructive text-white rounded-full w-5 h-5 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                          data-testid={`button-remove-edit-fleet-image-${index}`}
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setEditingFleet(null)}>
              إلغاء
            </Button>
            <Button
              onClick={handleUpdateFleet}
              disabled={updateFleetMutation.isPending}
              data-testid="button-save-fleet"
            >
              {updateFleetMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : "حفظ التغييرات"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Hotel Dialog */}
      <Dialog open={!!editingHotel} onOpenChange={(open) => {
        if (!open) {
          setEditingHotel(null);
          setEditHotelNewFeature("");
        }
      }}>
        <DialogContent dir="rtl" className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Pencil className="w-5 h-5" />
              تعديل الفندق
            </DialogTitle>
          </DialogHeader>
          {editingHotel && (
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>اسم الفندق</Label>
                  <Input
                    value={editingHotel.name}
                    onChange={(e) => setEditingHotel({ ...editingHotel, name: e.target.value })}
                    data-testid="input-edit-hotel-name"
                  />
                </div>
                <div className="space-y-2">
                  <Label>المدينة</Label>
                  <Select
                    value={editingHotel.city}
                    onValueChange={(val) => setEditingHotel({ ...editingHotel, city: val })}
                  >
                    <SelectTrigger data-testid="select-edit-hotel-city">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="مكة المكرمة">مكة المكرمة</SelectItem>
                      <SelectItem value="المدينة المنورة">المدينة المنورة</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>الوصف</Label>
                <Input
                  value={editingHotel.description}
                  onChange={(e) => setEditingHotel({ ...editingHotel, description: e.target.value })}
                  data-testid="input-edit-hotel-description"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>تصنيف النجوم</Label>
                  <Select
                    value={editingHotel.stars.toString()}
                    onValueChange={(val) => setEditingHotel({ ...editingHotel, stars: parseInt(val) })}
                  >
                    <SelectTrigger data-testid="select-edit-hotel-stars">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="5">5 نجوم</SelectItem>
                      <SelectItem value="4">4 نجوم</SelectItem>
                      <SelectItem value="3">3 نجوم</SelectItem>
                      <SelectItem value="2">2 نجوم</SelectItem>
                      <SelectItem value="1">1 نجمة</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>المسافة إلى الحرم</Label>
                  <Input
                    value={editingHotel.distanceToHaram}
                    onChange={(e) => setEditingHotel({ ...editingHotel, distanceToHaram: e.target.value })}
                    data-testid="input-edit-hotel-distance"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>رابط الموقع على الخريطة (اختياري)</Label>
                <Input
                  type="url"
                  value={editingHotel.locationUrl || ""}
                  onChange={(e) => setEditingHotel({ ...editingHotel, locationUrl: e.target.value || null })}
                  data-testid="input-edit-hotel-location"
                />
              </div>
              <div className="space-y-2">
                <Label>المميزات</Label>
                <div className="flex gap-2">
                  <Input
                    placeholder="أضف ميزة جديدة"
                    value={editHotelNewFeature}
                    onChange={(e) => setEditHotelNewFeature(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleAddEditHotelFeature()}
                    data-testid="input-edit-hotel-feature"
                  />
                  <Button type="button" onClick={handleAddEditHotelFeature} data-testid="button-add-edit-hotel-feature">
                    <PlusCircle className="w-4 h-4" />
                  </Button>
                </div>
                {editingHotel.features.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {editingHotel.features.map((feature, index) => (
                      <Badge key={index} variant="secondary" className="gap-1 px-3 py-1">
                        {feature}
                        <button
                          onClick={() => handleRemoveEditHotelFeature(index)}
                          className="hover:text-destructive"
                          data-testid={`button-remove-edit-hotel-feature-${index}`}
                        >
                          ×
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
              <div className="space-y-2">
                <Label>صور الفندق</Label>
                <div className="flex items-center gap-4">
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleHotelImageUpload(e, true)}
                    disabled={uploadingEditHotelImage}
                    data-testid="input-edit-hotel-image"
                  />
                  {uploadingEditHotelImage && <Loader2 className="w-5 h-5 animate-spin" />}
                </div>
                {editingHotel.images && editingHotel.images.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {editingHotel.images.map((img, index) => (
                      <div key={index} className="relative group">
                        <img src={img} alt={`صورة ${index + 1}`} className="w-16 h-16 object-cover rounded" />
                        <button
                          type="button"
                          onClick={() => handleRemoveHotelImage(index, true)}
                          className="absolute -top-2 -right-2 bg-destructive text-white rounded-full w-5 h-5 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                          data-testid={`button-remove-edit-hotel-image-${index}`}
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setEditingHotel(null)}>
              إلغاء
            </Button>
            <Button
              onClick={handleUpdateHotel}
              disabled={updateHotelMutation.isPending}
              data-testid="button-save-hotel"
            >
              {updateHotelMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : "حفظ التغييرات"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete City Confirmation Dialog */}
      <Dialog open={!!deletingCityId} onOpenChange={(open) => !open && setDeletingCityId(null)}>
        <DialogContent dir="rtl">
          <DialogHeader>
            <DialogTitle>تأكيد حذف المدينة</DialogTitle>
          </DialogHeader>
          <p className="py-4">
            هل أنت متأكد من حذف هذه المدينة؟ لا يمكن التراجع عن هذا الإجراء.
          </p>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setDeletingCityId(null)}>
              إلغاء
            </Button>
            <Button
              variant="destructive"
              onClick={() => deletingCityId && deleteDepartureCityMutation.mutate(deletingCityId)}
              disabled={deleteDepartureCityMutation.isPending}
              data-testid="button-confirm-delete-city"
            >
              {deleteDepartureCityMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : "تأكيد الحذف"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!deleteConfirmId} onOpenChange={(open) => !open && setDeleteConfirmId(null)}>
        <DialogContent dir="rtl">
          <DialogHeader>
            <DialogTitle>تأكيد الحذف</DialogTitle>
          </DialogHeader>
          <p className="py-4">
            هل أنت متأكد من حذف هذا العنصر؟ لا يمكن التراجع عن هذا الإجراء.
          </p>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setDeleteConfirmId(null)}>
              إلغاء
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={deleteTripMutation.isPending || deleteBookingMutation.isPending || deleteContactMutation.isPending || deleteFleetMutation.isPending || deleteHotelMutation.isPending || deletePartnerMutation.isPending}
              data-testid="button-confirm-delete"
            >
              {(deleteTripMutation.isPending || deleteBookingMutation.isPending || deleteContactMutation.isPending || deleteFleetMutation.isPending || deleteHotelMutation.isPending || deletePartnerMutation.isPending) ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : "تأكيد الحذف"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Features Management Dialog */}
      <Dialog open={!!managingFeaturesTrip} onOpenChange={(open) => {
        if (!open) {
          setManagingFeaturesTrip(null);
          setFeatureName("");
          setFeatureIcon("");
        }
      }}>
        <DialogContent dir="rtl" className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Star className="w-5 h-5" />
              إدارة مميزات الرحلة
            </DialogTitle>
          </DialogHeader>
          {managingFeaturesTrip && (
            <div className="space-y-4 py-4">
              <p className="text-sm text-muted-foreground">
                رحلة: <strong>{managingFeaturesTrip.title}</strong>
              </p>

              <div className="space-y-3 border rounded-lg p-4">
                <Label className="text-base font-semibold">إضافة ميزة جديدة</Label>
                <div className="space-y-2">
                  <Label>اسم الميزة</Label>
                  <Input
                    placeholder="مثال: إفطار مجاني، واي فاي، نقل VIP"
                    value={featureName}
                    onChange={(e) => setFeatureName(e.target.value)}
                    data-testid="input-feature-name"
                  />
                </div>
                <div className="space-y-2">
                  <Label>أيقونة الميزة (اختياري)</Label>
                  <div className="flex items-center gap-4">
                    <Input
                      type="file"
                      accept="image/*"
                      onChange={handleFeatureIconUpload}
                      disabled={uploadingFeatureIcon}
                      className="flex-1"
                      data-testid="input-feature-icon"
                    />
                    {uploadingFeatureIcon && <Loader2 className="w-5 h-5 animate-spin" />}
                    {featureIcon && (
                      <img src={featureIcon} alt="أيقونة" className="w-10 h-10 object-cover rounded" />
                    )}
                  </div>
                </div>
                <Button
                  onClick={handleAddFeature}
                  disabled={createFeatureMutation.isPending || !featureName.trim()}
                  className="w-full gap-2"
                  data-testid="button-add-feature"
                >
                  {createFeatureMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <PlusCircle className="w-4 h-4" />
                  )}
                  إضافة الميزة
                </Button>
              </div>

              <div className="space-y-3">
                <Label className="text-base font-semibold">المميزات الحالية</Label>
                {featuresLoading ? (
                  <div className="flex justify-center items-center py-6">
                    <Loader2 className="w-6 h-6 animate-spin text-primary" />
                  </div>
                ) : !tripFeatures || tripFeatures.length === 0 ? (
                  <div className="text-center py-6 text-muted-foreground border rounded-lg">
                    <p>لا توجد مميزات لهذه الرحلة</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {tripFeatures.map((feature: TripFeature) => (
                      <div
                        key={feature.id}
                        className="flex items-center justify-between border rounded-lg p-3"
                        data-testid={`feature-item-${feature.id}`}
                      >
                        <div className="flex items-center gap-3">
                          {feature.icon ? (
                            <img src={feature.icon} alt="" className="w-8 h-8 object-cover rounded" />
                          ) : (
                            <div className="w-8 h-8 bg-muted rounded flex items-center justify-center">
                              <Star className="w-4 h-4 text-muted-foreground" />
                            </div>
                          )}
                          <span>{feature.name}</span>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteFeatureMutation.mutate(feature.id)}
                          disabled={deleteFeatureMutation.isPending}
                          data-testid={`button-delete-feature-${feature.id}`}
                        >
                          <Trash2 className="w-4 h-4 text-destructive" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setManagingFeaturesTrip(null)}>
              إغلاق
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* City Options Management Dialog */}
      <Dialog open={!!managingCitiesTrip} onOpenChange={(open) => {
        if (!open) {
          setManagingCitiesTrip(null);
          setNewCityName("");
          setNewCityGatheringUrl("");
          setNewCityPrice("");
        }
      }}>
        <DialogContent dir="rtl" className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <MapPin className="w-5 h-5" />
              إدارة مدن المغادرة
            </DialogTitle>
          </DialogHeader>
          {managingCitiesTrip && (
            <div className="space-y-4 py-4">
              <p className="text-sm text-muted-foreground">
                رحلة: <strong>{managingCitiesTrip.title}</strong>
              </p>

              <div className="space-y-3 border rounded-lg p-4">
                <Label className="text-base font-semibold">إضافة مدينة جديدة</Label>
                <div className="space-y-2">
                  <Label>اسم المدينة</Label>
                  <Input
                    placeholder="مثال: أبها، خميس مشيط، جازان"
                    value={newCityName}
                    onChange={(e) => setNewCityName(e.target.value)}
                    data-testid="input-city-name"
                  />
                </div>
                <div className="space-y-2">
                  <Label>رابط موقع التجمع (اختياري)</Label>
                  <Input
                    type="url"
                    placeholder="https://maps.google.com/..."
                    value={newCityGatheringUrl}
                    onChange={(e) => setNewCityGatheringUrl(e.target.value)}
                    data-testid="input-city-gathering-url"
                  />
                </div>
                <div className="space-y-2">
                  <Label>السعر (ر.س)</Label>
                  <Input
                    type="number"
                    placeholder="0.00"
                    value={newCityPrice}
                    onChange={(e) => setNewCityPrice(e.target.value)}
                    data-testid="input-city-price"
                  />
                </div>
                <Button
                  onClick={handleAddCityOption}
                  disabled={createCityOptionMutation.isPending || !newCityName.trim() || !newCityPrice.trim()}
                  className="w-full gap-2"
                  data-testid="button-add-city-option"
                >
                  {createCityOptionMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <PlusCircle className="w-4 h-4" />
                  )}
                  إضافة المدينة
                </Button>
              </div>

              <div className="space-y-3">
                <Label className="text-base font-semibold">المدن المتاحة</Label>
                {cityOptionsLoading ? (
                  <div className="flex justify-center items-center py-6">
                    <Loader2 className="w-6 h-6 animate-spin text-primary" />
                  </div>
                ) : !tripCityOptions || tripCityOptions.length === 0 ? (
                  <div className="text-center py-6 text-muted-foreground border rounded-lg">
                    <p>لا توجد مدن إضافية لهذه الرحلة</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {tripCityOptions.map((city: TripCityOption) => (
                      <div
                        key={city.id}
                        className="flex items-center justify-between border rounded-lg p-3"
                        data-testid={`city-item-${city.id}`}
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-primary/10 rounded flex items-center justify-center">
                            <MapPin className="w-4 h-4 text-primary" />
                          </div>
                          <div>
                            <span className="font-medium">{city.cityName}</span>
                            <p className="text-sm text-muted-foreground">{city.price} ر.س</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {city.gatheringLocationUrl && (
                            <a
                              href={city.gatheringLocationUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-primary hover:text-primary/80"
                            >
                              <Link className="w-4 h-4" />
                            </a>
                          )}
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => deleteCityOptionMutation.mutate(city.id)}
                            disabled={deleteCityOptionMutation.isPending}
                            data-testid={`button-delete-city-${city.id}`}
                          >
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setManagingCitiesTrip(null)}>
              إغلاق
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
