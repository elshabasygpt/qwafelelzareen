import busImage from "@assets/stock_images/modern_luxury_coach__6d901f40.jpg";
import interiorImage from "@assets/stock_images/luxury_bus_interior__0811c31a.jpg";
import tourBusImage from "@assets/stock_images/modern_tourist_bus_c_66ef9f4f.jpg";
import logoGov from "@assets/stock_images/ministry_of_hajj_and_8bc5c061.jpg";
import logoCharity from "@assets/stock_images/islamic_charity_foun_1daa8e6d.jpg";
import logoCorp from "@assets/stock_images/corporate_business_p_0fa430da.jpg";

// Hotel Images
import hotelRoom from "@assets/stock_images/luxury_hotel_room_ma_762c2cd4.jpg";
import hotelLobby from "@assets/stock_images/luxury_hotel_lobby_m_b40df5ad.jpg";
import hotelBath from "@assets/stock_images/modern_hotel_bathroo_fdbb5fc1.jpg";
import hotelRest from "@assets/stock_images/hotel_restaurant_buf_91e4b742.jpg";
import kaabaView from "@assets/stock_images/kaaba_view_from_hote_7f1352d9.jpg";
import madinahHotel from "@assets/stock_images/madinah_hotel_exteri_04957d8d.jpg";

// Gallery Images
import pilgrimsGroup from "@assets/stock_images/group_of_pilgrims_in_6553b1b6.jpg";
import busPassengers from "@assets/stock_images/bus_trip_passengers__d1916b8e.jpg";
import makkahTower from "@assets/stock_images/makkah_clock_tower_l_1ef03e54.jpg";
import madinahCourtyard from "@assets/stock_images/madinah_mosque_court_02488c36.jpg";
import zamzamWater from "@assets/stock_images/pilgrims_drinking_za_67376b88.jpg";
import saudiFood from "@assets/stock_images/saudi_traditional_fo_3887515d.jpg";

export type FleetItem = {
  id: number;
  name: string;
  type: 'company' | 'private';
  description: string;
  features: string[];
  image: string;
  videoUrl?: string;
};

export const FLEET_DATA: FleetItem[] = [
  {
    id: 1,
    name: "شركة النقل الجماعي الحديث",
    type: 'company',
    description: "أسطول متكامل من حافلات مرسيدس وترافيجو الحديثة موديل 2025، مجهزة بأعلى معايير السلامة والراحة.",
    features: ["مقاعد جلدية فاخرة", "شاشات ترفيه فردية", "واي فاي مجاني", "دورة مياه", "بوفيه مفتوح"],
    image: tourBusImage,
    videoUrl: "https://www.youtube.com/embed/LXb3EKWsInQ" // Example generic bus video
  },
  {
    id: 2,
    name: "حافلات VIP الخاصة",
    type: 'private',
    description: "حافلات خاصة للمجموعات والعائلات توفر خصوصية تامة وخدمات فندقية 5 نجوم أثناء التنقل.",
    features: ["خصوصية تامة", "مقاعد مساج", "شاشات 4K", "ثلاجة ومشروبات", "مضيف خاص"],
    image: interiorImage,
    videoUrl: "https://www.youtube.com/embed/LXb3EKWsInQ"
  },
  {
    id: 3,
    name: "أسطول القوافل الذهبية",
    type: 'company',
    description: "شريكنا الاستراتيجي في النقل، يوفر حافلات بسعة 50 راكب مع مساحات واسعة للأمتعة.",
    features: ["تكييف مركزي متطور", "نظام تتبع GPS", "سائقين محترفين", "تأمين شامل للركاب"],
    image: busImage,
  }
];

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

export const TESTIMONIALS = [
  {
    id: 1,
    name: "محمد عبدالكريم",
    role: "معتمر سابق",
    content: "تجربة رائعة جداً مع قوافل الزائرين. الباصات مريحة جداً والفندق كان قريباً من الحرم. شكراً لكم على التنظيم المميز.",
    rating: 5,
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80"
  },
  {
    id: 2,
    name: "سعيد الشهراني",
    role: "عميل دائم",
    content: "هذه المرة الثالثة التي أسافر فيها معكم. المصداقية والالتزام بالمواعيد هو ما يميزكم. أنصح الجميع بالتعامل معكم.",
    rating: 5,
    image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80"
  },
  {
    id: 3,
    name: "أم عبدالله",
    role: "معتمرة",
    content: "جزاكم الله خيراً على حسن التعامل. السائقين محترفين والمشرفين متعاونين جداً. رحلة ميسرة ولله الحمد.",
    rating: 4,
    image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80"
  }
];

export const PARTNERS = [
  { 
    name: "وزارة الحج والعمرة", 
    type: "success",
    image: logoGov,
    description: "الجهة الرسمية المنظمة والمشرفة على خدمات الحج والعمرة، نعمل تحت مظلتهم لضمان الامتثال لأعلى المعايير."
  },
  { 
    name: "النقابة العامة للسيارات", 
    type: "success",
    image: logoCorp,
    description: "شريكنا الاستراتيجي في تنظيم النقل وضمان سلامة وجودة المركبات المستخدمة لنقل ضيوف الرحمن."
  },
  { 
    name: "فنادق فيرمونت", 
    type: "success",
    image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&q=80",
    description: "شريك الضيافة الفاخرة، نقدم من خلالهم إقامة متميزة تليق بعملائنا الكرام بجوار الحرم."
  },
  { 
    name: "جمعية البر الخيرية", 
    type: "charity",
    image: logoCharity,
    description: "نتعاون مع الجمعية في تسيير رحلات عمرة مجانية وميسرة للأسر المتعففة وكبار السن."
  },
  { 
    name: "مؤسسة تكافل", 
    type: "charity",
    image: logoCharity,
    description: "شراكة مجتمعية تهدف لدعم الأيتام وتمكينهم من أداء مناسك العمرة بيسر وسهولة."
  },
  { 
    name: "أوقاف الراجحي", 
    type: "supporter",
    image: logoCorp,
    description: "أحد أبرز الداعمين لمشاريعنا الخيرية وحملات العمرة المجانية التي نطلقها سنوياً."
  },
  { 
    name: "مؤسسة السبيعي الخيرية", 
    type: "supporter",
    image: logoCharity,
    description: "دعم سخي ومستمر لتطوير خدماتنا الموجهة لذوي الاحتياجات الخاصة من المعتمرين."
  }
];

export const HOTELS_DATA = [
  {
    id: 1,
    name: "فندق ساعة مكة فيرمونت",
    city: "Makkah",
    stars: 5,
    distance: "0 متر (داخل الحرم)",
    description: "أيقونة الضيافة في مكة المكرمة، يتميز بإطلالات مباشرة على الكعبة المشرفة والحرم المكي. يوفر الفندق تجربة فاخرة لا تضاهى مع خدمات عالمية المستوى.",
    features: ["إطلالة مباشرة على الكعبة", "مصلى متصل بالحرم", "7 مطاعم عالمية", "نادي صحي وسبا", "خدمة غرف 24 ساعة"],
    images: [kaabaView, hotelRoom, hotelLobby, hotelBath],
    mainImage: kaabaView,
    location: "وقف الملك عبدالعزيز، أجياد، مكة المكرمة"
  },
  {
    id: 2,
    name: "فندق سويس أوتيل المقام",
    city: "Makkah",
    stars: 5,
    distance: "50 متر",
    description: "يقع في قلب العالم الإسلامي، ويوفر إطلالات بانورامية خلابة على المدينة المقدسة. يتميز بمدخل مباشر إلى الحرم المكي عبر مجمع أبراج البيت.",
    features: ["مدخل مباشر للحرم", "إطلالات بانورامية", "مطاعم متنوعة", "مركز تسوق", "خدمات لرجال الأعمال"],
    images: [hotelLobby, hotelRoom, hotelRest, hotelBath],
    mainImage: hotelLobby,
    location: "مجمع أبراج البيت، مكة المكرمة"
  },
  {
    id: 3,
    name: "فندق بولمان زمزم المدينة",
    city: "Madinah",
    stars: 5,
    distance: "150 متر",
    description: "يقع الفندق على بعد خطوات قليلة من المسجد النبوي الشريف، ويقدم مزيجاً فريداً من الروحانية والرفاهية العصرية.",
    features: ["قريب من الروضة الشريفة", "خدمة واي فاي سريعة", "مواقف سيارات", "مطعم الروشن", "قاعات اجتماعات"],
    images: [madinahHotel, hotelRoom, hotelLobby, hotelRest],
    mainImage: madinahHotel,
    location: "عمرو بن الجموح، المدينة المنورة"
  },
  {
    id: 4,
    name: "فندق أنوار المدينة موفنبيك",
    city: "Madinah",
    stars: 5,
    distance: "50 متر",
    description: "أكبر فندق في المدينة المنورة مع مرافق واسعة ومتعددة. يعتبر الخيار الأمثل للعائلات والمجموعات الكبيرة لقربه الشديد من الحرم النبوي.",
    features: ["موقع متميز", "سعة استيعابية كبيرة", "4 مطاعم", "مركز تسوق متصل", "خدمة صف السيارات"],
    images: [hotelRest, madinahHotel, hotelLobby, hotelRoom],
    mainImage: hotelRest,
    location: "المنطقة المركزية الشمالية، المدينة المنورة"
  }
];

export const GALLERY_DATA = [
  {
    id: 1,
    type: 'image',
    title: "مجموعة من المعتمرين في ساحة الحرم",
    date: "2024-12-01",
    url: pilgrimsGroup,
    tripName: "رحلة الخير 5"
  },
  {
    id: 2,
    type: 'image',
    title: "إفطار جماعي في الطريق",
    date: "2024-11-20",
    url: saudiFood,
    tripName: "رحلة الوفاء"
  },
  {
    id: 3,
    type: 'image',
    title: "أجواء إيمانية في المسجد النبوي",
    date: "2024-11-15",
    url: madinahCourtyard,
    tripName: "رحلة المدينة المنورة"
  },
  {
    id: 4,
    type: 'image',
    title: "برج الساعة وقت الغروب",
    date: "2024-11-10",
    url: makkahTower,
    tripName: "رحلة العمرة المميزة"
  },
  {
    id: 5,
    type: 'image',
    title: "ضيوف الرحمن يشربون ماء زمزم",
    date: "2024-10-25",
    url: zamzamWater,
    tripName: "رحلة الهدى"
  },
  {
    id: 6,
    type: 'video',
    title: "جولة في الباص VIP",
    date: "2024-10-15",
    url: "https://www.youtube.com/embed/LXb3EKWsInQ",
    thumbnail: busPassengers,
    tripName: "رحلة النخبة"
  },
  {
    id: 7,
    type: 'video',
    title: "مشاهد من رحلتنا الأخيرة",
    date: "2024-09-30",
    url: "https://www.youtube.com/embed/LXb3EKWsInQ",
    thumbnail: tourBusImage,
    tripName: "رحلة الصيف"
  }
];
