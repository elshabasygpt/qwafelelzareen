
import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import Trips from "@/pages/trips";
import Hotels from "@/pages/hotels";
import Fleet from "@/pages/fleet";
import Gallery from "@/pages/gallery";
import Contact from "@/pages/contact";
import Booking from "@/pages/booking";
import AdminLogin from "@/pages/admin/login";
import AdminDashboard from "@/pages/admin/dashboard";
import DynamicPage from "@/pages/dynamic-page";

import AdminLayout from "@/pages/admin/layout";
import SettingsPage from "@/pages/admin/settings";
import PagesPage from "@/pages/admin/pages";
import MenusPage from "@/pages/admin/menus";
import UsersPage from "@/pages/admin/users";

import AdminHotels from "@/pages/admin/hotels";
import AdminGallery from "@/pages/admin/gallery";
import AdminHeroSections from "@/pages/admin/hero-sections";
import AdminBookings from "@/pages/admin/bookings";
import AdminContacts from "@/pages/admin/contacts";
import Dashboard from "@/pages/admin/dashboard-new";
import AdminFleet from "@/pages/admin/fleet";
import AdminServices from "@/pages/admin/services";
import AdminWhyChooseUs from "@/pages/admin/why-choose-us";
import AdminPartners from "@/pages/admin/partners";
import AdminTestimonials from "@/pages/admin/testimonials";
import AdminAboutUs from "@/pages/admin/about-us";
import BlogIndex from "@/pages/blog/index";
import BlogPostDetail from "@/pages/blog/[slug]";
import BlogCategories from "@/pages/admin/blog/categories";
import BlogPosts from "@/pages/admin/blog/index";
import BlogEditor from "@/pages/admin/blog/editor";

import AdminTrips from "@/pages/admin/trips";
import AdminDepartureCities from "@/pages/admin/departure-cities";

// Bus Management System
import TransportCompanies from "@/pages/admin/transport-companies";
import AdminBuses from "@/pages/admin/buses";
import AdminDrivers from "@/pages/admin/drivers";
import AdminBusTrips from "@/pages/admin/bus-trips";
import AdminBusRentals from "@/pages/admin/bus-rentals";
import AdminBusAuditLogs from "@/pages/admin/bus-audit-logs";
import AdminBusReports from "@/pages/admin/bus-reports";

// Delegate Management System
import AdminDelegates from "@/pages/admin/delegates";
import AdminPilgrims from "@/pages/admin/pilgrims";
import AdminDelegatePayments from "@/pages/admin/delegate-payments";
import DelegateLayout from "@/pages/delegate/layout";
import DelegateLogin from "@/pages/delegate/login";
import DelegateDashboard from "@/pages/delegate/dashboard";
import DelegateRegisterPilgrim from "@/pages/delegate/register-pilgrim";
import DelegateMyPilgrims from "@/pages/delegate/my-pilgrims";
import DelegateNotifications from "@/pages/delegate/notifications";
import DelegateReports from "@/pages/delegate/reports";

// Driver Portal
import DriverLogin from "@/pages/driver/login";
import DriverDashboard from "@/pages/driver/dashboard";
import DriverTrip from "@/pages/driver/trip";
import DriverAlerts from "@/pages/driver/alerts";
import DriverSettings from "@/pages/driver/settings";

// Driver Management Admin
import AdminCollectionPoints from "@/pages/admin/collection-points";
import AdminDriverAlerts from "@/pages/admin/driver-alerts";
import AdminDriverReports from "@/pages/admin/driver-reports";

function AdminRouter() {
  return (
    <AdminLayout>
      <Switch>
        <Route path="/admin/dashboard" component={Dashboard} />
        <Route path="/admin/trips" component={AdminTrips} />
        <Route path="/admin/departure-cities" component={AdminDepartureCities} />
        <Route path="/admin/bookings" component={AdminBookings} />
        <Route path="/admin/contacts" component={AdminContacts} />
        <Route path="/admin/settings" component={SettingsPage} />
        <Route path="/admin/pages" component={PagesPage} />
        <Route path="/admin/menus" component={MenusPage} />
        <Route path="/admin/hotels" component={AdminHotels} />
        <Route path="/admin/fleet" component={AdminFleet} />
        <Route path="/admin/gallery" component={AdminGallery} />
        <Route path="/admin/hero-sections" component={AdminHeroSections} />
        <Route path="/admin/services" component={AdminServices} />
        <Route path="/admin/why-choose-us" component={AdminWhyChooseUs} />
        <Route path="/admin/partners" component={AdminPartners} />
        <Route path="/admin/testimonials" component={AdminTestimonials} />
        <Route path="/admin/about-us" component={AdminAboutUs} />
        <Route path="/admin/about-us" component={AdminAboutUs} />
        <Route path="/admin/users" component={UsersPage} />
        <Route path="/admin/delegates" component={AdminDelegates} />
        <Route path="/admin/pilgrims" component={AdminPilgrims} />
        <Route path="/admin/delegate-payments" component={AdminDelegatePayments} />
        <Route path="/admin/transport-companies" component={TransportCompanies} />
        <Route path="/admin/buses" component={AdminBuses} />
        <Route path="/admin/drivers" component={AdminDrivers} />
        <Route path="/admin/bus-trips" component={AdminBusTrips} />
        <Route path="/admin/bus-rentals" component={AdminBusRentals} />
        <Route path="/admin/bus-audit-logs" component={AdminBusAuditLogs} />
        <Route path="/admin/collection-points" component={AdminCollectionPoints} />
        <Route path="/admin/driver-alerts" component={AdminDriverAlerts} />
        <Route path="/admin/driver-reports" component={AdminDriverReports} />
        <Route path="/admin/bus-reports" component={AdminBusReports} />
        <Route path="/admin">{() => <Redirect to="/admin/dashboard" />}</Route>
      </Switch>
    </AdminLayout>
  );
}

function DelegateRouter() {
  return (
    <DelegateLayout>
      <Switch>
        <Route path="/delegate/dashboard" component={DelegateDashboard} />
        <Route path="/delegate/register-pilgrim" component={DelegateRegisterPilgrim} />
        <Route path="/delegate/my-pilgrims" component={DelegateMyPilgrims} />
        <Route path="/delegate/notifications" component={DelegateNotifications} />
        <Route path="/delegate/reports" component={DelegateReports} />
        <Route path="/delegate">{() => <Redirect to="/delegate/dashboard" />}</Route>
      </Switch>
    </DelegateLayout>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/trips" component={Trips} />
      <Route path="/hotels" component={Hotels} />
      <Route path="/fleet" component={Fleet} />
      <Route path="/gallery" component={Gallery} />
      <Route path="/contact" component={Contact} />
      <Route path="/booking" component={Booking} />
      <Route path="/blog" component={BlogIndex} />
      <Route path="/blog/:slug" component={BlogPostDetail} />
      <Route path="/admin/login" component={AdminLogin} />

      {/* Explicit Admin Blog Routes to fix 404 */}
      <Route path="/admin/blog/categories">
        <AdminLayout><BlogCategories /></AdminLayout>
      </Route>
      <Route path="/admin/blog/posts">
        <AdminLayout><BlogPosts /></AdminLayout>
      </Route>
      <Route path="/admin/blog/editor">
        <AdminLayout><BlogEditor /></AdminLayout>
      </Route>
      <Route path="/admin/blog/editor/:id">
        <AdminLayout><BlogEditor /></AdminLayout>
      </Route>

      {/* Driver Portal Routes */}
      <Route path="/driver/login" component={DriverLogin} />
      <Route path="/driver/dashboard" component={DriverDashboard} />
      <Route path="/driver/trip/:id" component={DriverTrip} />
      <Route path="/driver/alerts" component={DriverAlerts} />
      <Route path="/driver/settings" component={DriverSettings} />
      <Route path="/driver">{() => <Redirect to="/driver/dashboard" />}</Route>

      {/* Delegate Panel Routes */}
      <Route path="/delegate/login" component={DelegateLogin} />
      <Route path="/delegate/:rest*" component={DelegateRouter} />

      {/* Admin redirect - /admin to /admin/dashboard */}
      <Route path="/admin">{() => <Redirect to="/admin/dashboard" />}</Route>
      <Route path="/admin/:rest*" component={AdminRouter} />
      <Route path="/:slug" component={DynamicPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
