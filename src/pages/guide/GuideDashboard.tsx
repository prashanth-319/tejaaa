import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { apiClient } from '../../services/api';
import { 
  MapPin, 
  Calendar, 
  DollarSign, 
  Users, 
  Star,
  TrendingUp,
  Clock,
  CheckCircle,
  Navigation,
  Settings
} from 'lucide-react';
import LoadingSpinner from '../../components/common/LoadingSpinner';

interface GuideStats {
  totalBookings: number;
  upcomingBookings: number;
  completedBookings: number;
  totalEarnings: number;
  averageRating: number;
  totalReviews: number;
}

interface Booking {
  _id: string;
  serviceDetails: {
    serviceName: string;
    startDateTime: string;
    endDateTime: string;
    meetingPoint: string;
  };
  pricing: {
    totalAmount: number;
  };
  status: string;
  userId: {
    profile: {
      firstName: string;
      lastName: string;
    };
  };
}

const GuideDashboard: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<GuideStats>({
    totalBookings: 0,
    upcomingBookings: 0,
    completedBookings: 0,
    totalEarnings: 0,
    averageRating: 0,
    totalReviews: 0
  });
  const [recentBookings, setRecentBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [locationSharing, setLocationSharing] = useState(true);

  useEffect(() => {
    fetchDashboardData();
    if (locationSharing) {
      startLocationTracking();
    }
  }, [locationSharing]);

  const fetchDashboardData = async () => {
    try {
      // Fetch guide's bookings
      const bookingsResponse = await apiClient.get('/guides/bookings/my');
      const bookings = bookingsResponse.data.bookings;
      
      setRecentBookings(bookings.slice(0, 5));

      // Calculate stats
      const totalBookings = bookings.length;
      const upcomingBookings = bookings.filter((booking: Booking) => 
        new Date(booking.serviceDetails.startDateTime) > new Date() && 
        booking.status !== 'cancelled'
      ).length;
      const completedBookings = bookings.filter((booking: Booking) => 
        booking.status === 'completed'
      ).length;
      const totalEarnings = bookings
        .filter((booking: Booking) => booking.status === 'completed')
        .reduce((sum: number, booking: Booking) => sum + booking.pricing.totalAmount, 0);

      setStats({
        totalBookings,
        upcomingBookings,
        completedBookings,
        totalEarnings,
        averageRating: 4.8, // Mock data
        totalReviews: 24 // Mock data
      });

    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const startLocationTracking = () => {
    if (!navigator.geolocation) return;

    const watchId = navigator.geolocation.watchPosition(
      async (position) => {
        try {
          await apiClient.updateGuideLocation(
            [position.coords.longitude, position.coords.latitude],
            position.coords.accuracy
          );
        } catch (error) {
          console.error('Location update failed:', error);
        }
      },
      (error) => {
        console.error('Geolocation error:', error);
        setLocationSharing(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 30000,
        maximumAge: 60000
      }
    );

    return () => {
      navigator.geolocation.clearWatch(watchId);
    };
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'confirmed':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'pending':
        return <Clock className="h-4 w-4 text-yellow-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading your guide dashboard..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Welcome Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Welcome, {user?.profile.firstName}!
          </h1>
          <p className="text-gray-600">
            Manage your bookings and help travelers discover authentic local experiences.
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-teal-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Bookings</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalBookings}</p>
              </div>
              <div className="bg-teal-100 p-3 rounded-lg">
                <Calendar className="h-6 w-6 text-teal-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-blue-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Upcoming</p>
                <p className="text-2xl font-bold text-gray-900">{stats.upcomingBookings}</p>
              </div>
              <div className="bg-blue-100 p-3 rounded-lg">
                <Clock className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-green-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Earnings</p>
                <p className="text-2xl font-bold text-gray-900">₹{stats.totalEarnings.toLocaleString()}</p>
              </div>
              <div className="bg-green-100 p-3 rounded-lg">
                <DollarSign className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-yellow-500">
            
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Rating</p>
                <p className="text-2xl font-bold text-gray-900">{stats.averageRating}</p>
              </div>
              <div className="bg-yellow-100 p-3 rounded-lg">
                <Star className="h-6 w-6 text-yellow-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Location Sharing */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="bg-blue-100 p-3 rounded-lg">
                <Navigation className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Live Location Sharing</h3>
                <p className="text-gray-600">Help tourists find you easily with real-time location</p>
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={locationSharing}
                onChange={(e) => setLocationSharing(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-teal-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-teal-600"></div>
            </label>
          </div>
        </div>

        {/* Recent Bookings */}
        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-900">Recent Bookings</h2>
              <button className="text-teal-600 hover:text-teal-700 font-medium transition-colors">
                View All
              </button>
            </div>
          </div>

          {recentBookings.length > 0 ? (
            <div className="divide-y divide-gray-200">
              {recentBookings.map((booking) => (
                <div key={booking._id} className="px-6 py-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="bg-teal-100 p-2 rounded-lg">
                        <Users className="h-5 w-5 text-teal-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">
                          {booking.serviceDetails.serviceName}
                        </h3>
                        <p className="text-sm text-gray-600">
                          {booking.userId.profile.firstName} {booking.userId.profile.lastName}
                        </p>
                        <p className="text-sm text-gray-500">
                          {new Date(booking.serviceDetails.startDateTime).toLocaleDateString()} at{' '}
                          {new Date(booking.serviceDetails.startDateTime).toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <div className="text-right">
                        <p className="font-semibold text-gray-900">
                          ₹{booking.pricing.totalAmount.toLocaleString()}
                        </p>
                        <div className={`inline-flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(booking.status)}`}>
                          {getStatusIcon(booking.status)}
                          <span className="capitalize">{booking.status}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="px-6 py-12 text-center">
              <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No bookings yet</h3>
              <p className="text-gray-600 mb-6">
                Your bookings will appear here once travelers start booking your services.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default GuideDashboard;