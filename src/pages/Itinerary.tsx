import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { apiClient } from '../services/api';
import { 
  MapPin, 
  Calendar, 
  Clock, 
  DollarSign, 
  Users, 
  ArrowLeft,
  Star,
  Navigation,
  Camera,
  Utensils,
  Bed,
  Car
} from 'lucide-react';
import LoadingSpinner from '../components/common/LoadingSpinner';

interface Trip {
  _id: string;
  tripDetails: {
    destination: string;
    budget: {
      amount: number;
      currency: string;
    };
    duration: {
      days: number;
      startDate: string;
      endDate: string;
    };
    groupSize: {
      adults: number;
      children: number;
    };
    preferences: {
      interests: string[];
    };
  };
  itinerary: Array<{
    day: number;
    date: string;
    activities: Array<{
      name: string;
      description: string;
      timeSlot: {
        start: string;
        end: string;
      };
      location: {
        name: string;
        address: string;
      };
      cost: {
        amount: number;
        currency: string;
      };
      category: string;
    }>;
    accommodation: {
      name: string;
      address: string;
      checkIn: string;
      checkOut: string;
      cost: number;
    };
    totalDayCost: number;
  }>;
  assignedGuide?: {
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
    status: string;
    totalCost: number;
  };
  bookingDetails: {
    status: string;
    totalCost: number;
  };
}

const Itinerary: React.FC = () => {
  const { tripId } = useParams<{ tripId: string }>();
  const [trip, setTrip] = useState<Trip | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedDay, setSelectedDay] = useState(1);

  useEffect(() => {
    if (tripId) {
      fetchTripDetails();
    }
  }, [tripId]);

  const fetchTripDetails = async () => {
    try {
      const response = await apiClient.get(`/trips/${tripId}`);
      const tripData = response.data.trip;
      
      // Generate sample itinerary if not exists
      if (!tripData.itinerary || tripData.itinerary.length === 0) {
        tripData.itinerary = generateSampleItinerary(tripData);
      }
      
      setTrip(tripData);
    } catch (error) {
      console.error('Failed to fetch trip details:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateSampleItinerary = (tripData: Trip) => {
    const itinerary = [];
    const startDate = new Date(tripData.tripDetails.duration.startDate);

    for (let day = 1; day <= tripData.tripDetails.duration.days; day++) {
      const currentDate = new Date(startDate);
      currentDate.setDate(startDate.getDate() + day - 1);

      const dayPlan = {
        day,
        date: currentDate.toISOString(),
        activities: [
          {
            name: `Morning Cultural Tour - Day ${day}`,
            description: 'Explore local heritage sites and interact with tribal communities',
            timeSlot: { start: '09:00', end: '12:00' },
            location: {
              name: `Cultural Center ${day}`,
              address: `${tripData.tripDetails.destination} Heritage District`
            },
            cost: { amount: 1500, currency: 'INR' },
            category: 'activity'
          },
          {
            name: 'Traditional Lunch',
            description: 'Authentic local cuisine prepared by community members',
            timeSlot: { start: '12:30', end: '14:00' },
            location: {
              name: 'Community Kitchen',
              address: `${tripData.tripDetails.destination} Village Center`
            },
            cost: { amount: 500, currency: 'INR' },
            category: 'meal'
          },
          {
            name: `Afternoon Adventure - Day ${day}`,
            description: 'Nature walk and handicraft workshop',
            timeSlot: { start: '15:00', end: '18:00' },
            location: {
              name: 'Artisan Workshop',
              address: `${tripData.tripDetails.destination} Craft Village`
            },
            cost: { amount: 2000, currency: 'INR' },
            category: 'activity'
          }
        ],
        accommodation: {
          name: `Eco Lodge ${tripData.tripDetails.destination}`,
          address: `${tripData.tripDetails.destination} Eco Resort`,
          checkIn: '14:00',
          checkOut: '11:00',
          cost: 3000
        },
        totalDayCost: 7000
      };

      itinerary.push(dayPlan);
    }

    return itinerary;
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'transport':
        return Car;
      case 'accommodation':
        return Bed;
      case 'meal':
        return Utensils;
      case 'activity':
        return Camera;
      default:
        return MapPin;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'transport':
        return 'bg-blue-100 text-blue-700';
      case 'accommodation':
        return 'bg-purple-100 text-purple-700';
      case 'meal':
        return 'bg-orange-100 text-orange-700';
      case 'activity':
        return 'bg-green-100 text-green-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading your itinerary..." />
      </div>
    );
  }

  if (!trip) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Trip not found</h1>
          <Link
            to="/dashboard"
            className="text-teal-600 hover:text-teal-700 transition-colors"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const currentDay = trip.itinerary.find(day => day.day === selectedDay);

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center space-x-4 mb-8">
          <Link
            to="/dashboard"
            className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
            <span>Back to Dashboard</span>
          </Link>
        </div>

        {/* Trip Overview */}
        <div className="bg-white rounded-xl shadow-md p-8 mb-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <h1 className="text-3xl font-bold text-gray-900 mb-4">
                {trip.tripDetails.destination} Adventure
              </h1>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div className="flex items-center space-x-2">
                  <Calendar className="h-4 w-4 text-teal-600" />
                  <span>{trip.tripDetails.duration.days} days</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Users className="h-4 w-4 text-blue-600" />
                  <span>{trip.tripDetails.groupSize.adults} adults</span>
                </div>
                <div className="flex items-center space-x-2">
                  <DollarSign className="h-4 w-4 text-green-600" />
                  <span>₹{trip.tripDetails.budget.amount.toLocaleString()}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <MapPin className="h-4 w-4 text-purple-600" />
                  <span>{new Date(trip.tripDetails.duration.startDate).toLocaleDateString()}</span>
                </div>
              </div>
            </div>

            {/* Assigned Guide */}
            {trip.assignedGuide && (
              <div className="bg-teal-50 rounded-lg p-4">
                <h3 className="font-semibold text-teal-900 mb-2">Your Guide</h3>
                <div className="flex items-center space-x-3 mb-3">
                  <div className="w-10 h-10 bg-teal-600 rounded-full flex items-center justify-center text-white font-bold">
                    {trip.assignedGuide.guideId.userId.profile.firstName[0]}
                  </div>
                  <div>
                    <div className="font-medium text-teal-900">
                      {trip.assignedGuide.guideId.userId.profile.firstName} {trip.assignedGuide.guideId.userId.profile.lastName}
                    </div>
                    <div className="flex items-center space-x-1 text-sm text-teal-700">
                      <Star className="h-3 w-3 text-yellow-400 fill-current" />
                      <span>{trip.assignedGuide.guideId.ratings.average.toFixed(1)}</span>
                    </div>
                  </div>
                </div>
                <Link
                  to={`/guides/${trip.assignedGuide.guideId._id}`}
                  className="block w-full bg-teal-600 text-white text-center py-2 px-4 rounded-lg hover:bg-teal-700 transition-colors text-sm"
                >
                  View Profile
                </Link>
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Day Navigation */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-md p-6 sticky top-8">
              <h3 className="font-semibold text-gray-900 mb-4">Trip Days</h3>
              <div className="space-y-2">
                {trip.itinerary.map((day) => (
                  <button
                    key={day.day}
                    onClick={() => setSelectedDay(day.day)}
                    className={`w-full text-left p-3 rounded-lg transition-all duration-200 ${
                      selectedDay === day.day
                        ? 'bg-teal-100 text-teal-700 border-2 border-teal-300'
                        : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <div className="font-medium">Day {day.day}</div>
                    <div className="text-sm opacity-75">
                      {new Date(day.date).toLocaleDateString()}
                    </div>
                    <div className="text-xs mt-1">
                      ₹{day.totalDayCost.toLocaleString()}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Day Details */}
          <div className="lg:col-span-3">
            {currentDay && (
              <div className="space-y-6">
                {/* Day Header */}
                <div className="bg-white rounded-xl shadow-md p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-2xl font-bold text-gray-900">
                      Day {currentDay.day}
                    </h2>
                    <div className="text-right">
                      <div className="text-sm text-gray-600">
                        {new Date(currentDay.date).toLocaleDateString('en-US', {
                          weekday: 'long',
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </div>
                      <div className="text-lg font-semibold text-green-600">
                        ₹{currentDay.totalDayCost.toLocaleString()}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Activities */}
                <div className="space-y-4">
                  {currentDay.activities.map((activity, index) => {
                    const IconComponent = getCategoryIcon(activity.category);
                    
                    return (
                      <div key={index} className="bg-white rounded-xl shadow-md p-6">
                        <div className="flex items-start space-x-4">
                          <div className={`p-3 rounded-lg ${getCategoryColor(activity.category)}`}>
                            <IconComponent className="h-6 w-6" />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-2">
                              <h3 className="text-lg font-semibold text-gray-900">
                                {activity.name}
                              </h3>
                              <div className="text-right">
                                <div className="text-lg font-semibold text-green-600">
                                  ₹{activity.cost.amount.toLocaleString()}
                                </div>
                                <div className="text-sm text-gray-600 capitalize">
                                  {activity.category}
                                </div>
                              </div>
                            </div>
                            
                            <p className="text-gray-600 mb-3">{activity.description}</p>
                            
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                              <div className="flex items-center space-x-2 text-gray-600">
                                <Clock className="h-4 w-4" />
                                <span>{activity.timeSlot.start} - {activity.timeSlot.end}</span>
                              </div>
                              <div className="flex items-center space-x-2 text-gray-600">
                                <MapPin className="h-4 w-4" />
                                <span>{activity.location.name}</span>
                              </div>
                              <div className="flex items-center space-x-2 text-gray-600">
                                <Navigation className="h-4 w-4" />
                                <span>{activity.location.address}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Accommodation */}
                {currentDay.accommodation && (
                  <div className="bg-white rounded-xl shadow-md p-6">
                    <div className="flex items-start space-x-4">
                      <div className="p-3 rounded-lg bg-purple-100 text-purple-700">
                        <Bed className="h-6 w-6" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="text-lg font-semibold text-gray-900">
                            {currentDay.accommodation.name}
                          </h3>
                          <div className="text-lg font-semibold text-green-600">
                            ₹{currentDay.accommodation.cost.toLocaleString()}
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600">
                          <div className="flex items-center space-x-2">
                            <MapPin className="h-4 w-4" />
                            <span>{currentDay.accommodation.address}</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Clock className="h-4 w-4" />
                            <span>Check-in: {currentDay.accommodation.checkIn}</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Clock className="h-4 w-4" />
                            <span>Check-out: {currentDay.accommodation.checkOut}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Trip Summary */}
        <div className="mt-8 bg-gradient-to-r from-teal-50 to-blue-50 rounded-xl p-8">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">Trip Summary</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-teal-600">
                {trip.tripDetails.duration.days}
              </div>
              <div className="text-gray-700">Days</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {trip.itinerary.reduce((total, day) => total + day.activities.length, 0)}
              </div>
              <div className="text-gray-700">Activities</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                ₹{trip.bookingDetails.totalCost.toLocaleString()}
              </div>
              <div className="text-gray-700">Total Cost</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Itinerary;