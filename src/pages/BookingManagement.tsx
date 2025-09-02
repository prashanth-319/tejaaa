import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { apiClient } from '../services/api';
import { 
  Calendar, 
  MapPin, 
  Clock, 
  Users, 
  DollarSign,
  CheckCircle,
  AlertCircle,
  XCircle,
  Eye,
  MessageCircle
} from 'lucide-react';
import LoadingSpinner from '../components/common/LoadingSpinner';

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
    currency: string;
  };
  status: string;
  guideId: {
    _id: string;
    userId: {
      profile: {
        firstName: string;
        lastName: string;
      };
    };
    expertise: {
      regions: string[];
    };
    ratings: {
      average: number;
      totalReviews: number;
    };
  };
  tripId: {
    _id: string;
    tripDetails: {
      destination: string;
      duration: {
        days: number;
      };
    };
  };
}

const BookingManagement: React.FC = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'all' | 'upcoming' | 'completed' | 'cancelled'>('all');

  useEffect(() => {
    fetchBookings();
  }, [activeTab]);

  const fetchBookings = async () => {
    try {
      const params: any = {};
      if (activeTab !== 'all') {
        if (activeTab === 'upcoming') {
          params.status = 'confirmed';
        } else if (activeTab === 'completed') {
          params.status = 'completed';
        } else if (activeTab === 'cancelled') {
          params.status = 'cancelled';
        }
      }

      const response = await apiClient.get('/bookings', { params });
      setBookings(response.data.bookings);
    } catch (error) {
      console.error('Failed to fetch bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'confirmed':
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'pending':
        return <Clock className="h-5 w-5 text-yellow-500" />;
      case 'cancelled':
        return <XCircle className="h-5 w-5 text-red-500" />;
      default:
        return <AlertCircle className="h-5 w-5 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const tabs = [
    { key: 'all', label: 'All Bookings', count: bookings.length },
    { key: 'upcoming', label: 'Upcoming', count: bookings.filter(b => b.status === 'confirmed').length },
    { key: 'completed', label: 'Completed', count: bookings.filter(b => b.status === 'completed').length },
    { key: 'cancelled', label: 'Cancelled', count: bookings.filter(b => b.status === 'cancelled').length }
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading your bookings..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            My Bookings
          </h1>
          <p className="text-gray-600">
            Manage your guide bookings and trip reservations
          </p>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-xl shadow-md mb-8">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              {tabs.map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key as any)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === tab.key
                      ? 'border-teal-500 text-teal-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  {tab.label}
                  {tab.count > 0 && (
                    <span className={`ml-2 px-2 py-1 text-xs rounded-full ${
                      activeTab === tab.key
                        ? 'bg-teal-100 text-teal-600'
                        : 'bg-gray-100 text-gray-600'
                    }`}>
                      {tab.count}
                    </span>
                  )}
                </button>
              ))}
            </nav>
          </div>

          {/* Bookings List */}
          <div className="divide-y divide-gray-200">
            {bookings.length > 0 ? (
              bookings.map((booking) => (
                <div key={booking._id} className="p-6 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-gradient-to-r from-teal-400 to-blue-400 rounded-full flex items-center justify-center text-white font-bold">
                        {booking.guideId.userId.profile.firstName[0]}
                        {booking.guideId.userId.profile.lastName[0]}
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">
                          {booking.serviceDetails.serviceName}
                        </h3>
                        <p className="text-sm text-gray-600">
                          with {booking.guideId.userId.profile.firstName} {booking.guideId.userId.profile.lastName}
                        </p>
                      </div>
                    </div>
                    <div className={`inline-flex items-center space-x-1 px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(booking.status)}`}>
                      {getStatusIcon(booking.status)}
                      <span className="capitalize">{booking.status}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <Calendar className="h-4 w-4" />
                      <span>{new Date(booking.serviceDetails.startDateTime).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <Clock className="h-4 w-4" />
                      <span>{new Date(booking.serviceDetails.startDateTime).toLocaleTimeString()}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <MapPin className="h-4 w-4" />
                      <span>{booking.serviceDetails.meetingPoint}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <DollarSign className="h-4 w-4 text-green-500" />
                      <span className="font-semibold text-gray-900">
                        ₹{booking.pricing.totalAmount.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <Link
                        to={`/itinerary/${booking.tripId._id}`}
                        className="flex items-center space-x-1 text-teal-600 hover:text-teal-700 transition-colors"
                      >
                        <Eye className="h-4 w-4" />
                        <span>View Trip</span>
                      </Link>
                      <Link
                        to={`/guides/${booking.guideId._id}`}
                        className="flex items-center space-x-1 text-blue-600 hover:text-blue-700 transition-colors"
                      >
                        <Users className="h-4 w-4" />
                        <span>Guide Profile</span>
                      </Link>
                      <button className="flex items-center space-x-1 text-purple-600 hover:text-purple-700 transition-colors">
                        <MessageCircle className="h-4 w-4" />
                        <span>Message</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-12 text-center">
                <Calendar className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-medium text-gray-900 mb-2">No bookings found</h3>
                <p className="text-gray-600 mb-6">
                  {activeTab === 'all' 
                    ? "You haven't made any bookings yet. Start by planning a trip!"
                    : `No ${activeTab} bookings found.`
                  }
                </p>
                <Link
                  to="/trip-planning"
                  className="inline-block bg-teal-600 text-white px-6 py-3 rounded-lg hover:bg-teal-700 transition-colors"
                >
                  Plan a Trip
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingManagement;