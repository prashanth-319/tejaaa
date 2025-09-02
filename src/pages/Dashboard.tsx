import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { apiClient } from '../services/api';
import { 
  MapPin, 
  Calendar, 
  Users, 
  TrendingUp, 
  Plus,
  Clock,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import LoadingSpinner from '../components/common/LoadingSpinner';

interface Trip {
  _id: string;
  tripDetails: {
    destination: string;
    duration: {
      days: number;
      startDate: string;
    };
    budget: {
      amount: number;
      currency: string;
    };
  };
  bookingDetails: {
    status: string;
  };
  assignedGuide?: {
    status: string;
  };
}

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalTrips: 0,
    upcomingTrips: 0,
    completedTrips: 0,
    totalSpent: 0
  });

  useEffect(() => {
    fetchUserTrips();
  }, []);

  const fetchUserTrips = async () => {
    try {
      const response = await apiClient.getTrips({ limit: 10 });
      setTrips(response.data.trips);
      
      // Calculate stats
      const total = response.data.trips.length;
      const upcoming = response.data.trips.filter((trip: Trip) => 
        new Date(trip.tripDetails.duration.startDate) > new Date() && 
        trip.bookingDetails.status !== 'cancelled'
      ).length;
      const completed = response.data.trips.filter((trip: Trip) => 
        trip.bookingDetails.status === 'confirmed' && 
        new Date(trip.tripDetails.duration.startDate) < new Date()
      ).length;
      const totalSpent = response.data.trips
        .filter((trip: Trip) => trip.bookingDetails.status === 'confirmed')
        .reduce((sum: number, trip: Trip) => sum + trip.tripDetails.budget.amount, 0);

      setStats({
        totalTrips: total,
        upcomingTrips: upcoming,
        completedTrips: completed,
        totalSpent
      });
    } catch (error) {
      console.error('Failed to fetch trips:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'confirmed':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'pending':
        return <Clock className="h-4 w-4 text-yellow-500" />;
      case 'cancelled':
        return <AlertCircle className="h-4 w-4 text-red-500" />;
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
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading your dashboard..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Welcome Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Welcome back, {user?.profile.firstName}!
          </h1>
          <p className="text-gray-600">
            Ready for your next adventure? Plan a new trip or check on your existing bookings.
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-teal-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Trips</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalTrips}</p>
              </div>
              <div className="bg-teal-100 p-3 rounded-lg">
                <MapPin className="h-6 w-6 text-teal-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-blue-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Upcoming</p>
                <p className="text-2xl font-bold text-gray-900">{stats.upcomingTrips}</p>
              </div>
              <div className="bg-blue-100 p-3 rounded-lg">
                <Calendar className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-green-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Completed</p>
                <p className="text-2xl font-bold text-gray-900">{stats.completedTrips}</p>
              </div>
              <div className="bg-green-100 p-3 rounded-lg">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-purple-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Spent</p>
                <p className="text-2xl font-bold text-gray-900">₹{stats.totalSpent.toLocaleString()}</p>
              </div>
              <div className="bg-purple-100 p-3 rounded-lg">
                <TrendingUp className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <Link
            to="/trip-planning"
            className="bg-gradient-to-r from-teal-500 to-blue-500 text-white p-6 rounded-xl hover:shadow-lg transition-all duration-300 transform hover:scale-105 group"
          >
            <div className="flex items-center space-x-4">
              <div className="bg-white bg-opacity-20 p-3 rounded-lg group-hover:bg-opacity-30 transition-all">
                <Plus className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-lg font-semibold">Plan New Trip</h3>
                <p className="text-sm opacity-90">Use voice input to plan your journey</p>
              </div>
            </div>
          </Link>

          <Link
            to="/guides"
            className="bg-gradient-to-r from-orange-500 to-red-500 text-white p-6 rounded-xl hover:shadow-lg transition-all duration-300 transform hover:scale-105 group"
          >
            <div className="flex items-center space-x-4">
              <div className="bg-white bg-opacity-20 p-3 rounded-lg group-hover:bg-opacity-30 transition-all">
                <Users className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-lg font-semibold">Find Local Guides</h3>
                <p className="text-sm opacity-90">Connect with verified local experts</p>
              </div>
            </div>
          </Link>

          <Link
            to="/bookings"
            className="bg-gradient-to-r from-purple-500 to-pink-500 text-white p-6 rounded-xl hover:shadow-lg transition-all duration-300 transform hover:scale-105 group"
          >
            <div className="flex items-center space-x-4">
              <div className="bg-white bg-opacity-20 p-3 rounded-lg group-hover:bg-opacity-30 transition-all">
                <Calendar className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-lg font-semibold">Manage Bookings</h3>
                <p className="text-sm opacity-90">View and manage your reservations</p>
              </div>
            </div>
          </Link>
        </div>

        {/* Recent Trips */}
        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-900">Recent Trips</h2>
              <Link
                to="/bookings"
                className="text-teal-600 hover:text-teal-700 font-medium transition-colors"
              >
                View All
              </Link>
            </div>
          </div>

          {trips.length > 0 ? (
            <div className="divide-y divide-gray-200">
              {trips.slice(0, 5).map((trip) => (
                <div key={trip._id} className="px-6 py-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="bg-teal-100 p-2 rounded-lg">
                        <MapPin className="h-5 w-5 text-teal-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">
                          {trip.tripDetails.destination}
                        </h3>
                        <p className="text-sm text-gray-600">
                          {trip.tripDetails.duration.days} days • 
                          {new Date(trip.tripDetails.duration.startDate).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <div className="text-right">
                        <p className="font-semibold text-gray-900">
                          ₹{trip.tripDetails.budget.amount.toLocaleString()}
                        </p>
                        <div className={`inline-flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(trip.bookingDetails.status)}`}>
                          {getStatusIcon(trip.bookingDetails.status)}
                          <span className="capitalize">{trip.bookingDetails.status}</span>
                        </div>
                      </div>
                      <Link
                        to={`/itinerary/${trip._id}`}
                        className="text-teal-600 hover:text-teal-700 transition-colors"
                      >
                        <Calendar className="h-5 w-5" />
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="px-6 py-12 text-center">
              <MapPin className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No trips yet</h3>
              <p className="text-gray-600 mb-6">
                Start your journey by planning your first trip with us!
              </p>
              <Link
                to="/trip-planning"
                className="inline-flex items-center space-x-2 bg-teal-600 text-white px-6 py-3 rounded-lg hover:bg-teal-700 transition-colors"
              >
                <Plus className="h-5 w-5" />
                <span>Plan Your First Trip</span>
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;