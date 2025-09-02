import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { apiClient } from '../services/api';
import { 
  Star, 
  MapPin, 
  Calendar, 
  DollarSign,
  Languages,
  Award,
  Shield,
  Clock,
  Users,
  ArrowLeft,
  Navigation,
  Phone,
  Mail
} from 'lucide-react';
import LoadingSpinner from '../components/common/LoadingSpinner';

interface Guide {
  _id: string;
  userId: {
    profile: {
      firstName: string;
      lastName: string;
      phone?: string;
    };
    email: string;
  };
  expertise: {
    regions: string[];
    specializations: string[];
    languages: string[];
  };
  profile: {
    bio: string;
    experience: number;
    photos: Array<{ url: string; caption: string }>;
    communityAffiliation?: string;
  };
  services: Array<{
    _id: string;
    name: string;
    description: string;
    pricing: {
      basePrice: number;
      currency: string;
      pricingType: string;
    };
    duration: {
      min: number;
      max: number;
      unit: string;
    };
  }>;
  ratings: {
    average: number;
    totalReviews: number;
  };
  location: {
    current: {
      coordinates: number[];
      timestamp: string;
    };
  };
  verification: {
    isVerified: boolean;
    verifiedDate?: string;
  };
}

const GuideProfile: React.FC = () => {
  const { guideId } = useParams<{ guideId: string }>();
  const navigate = useNavigate();
  const [guide, setGuide] = useState<Guide | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedService, setSelectedService] = useState<string>('');
  const [bookingDetails, setBookingDetails] = useState({
    startDate: '',
    startTime: '',
    meetingPoint: '',
    specialRequests: ''
  });
  const [bookingLoading, setBookingLoading] = useState(false);

  useEffect(() => {
    if (guideId) {
      fetchGuideProfile();
    }
  }, [guideId]);

  const fetchGuideProfile = async () => {
    try {
      const response = await apiClient.get(`/guides/${guideId}`);
      setGuide(response.data.guide);
      if (response.data.guide.services.length > 0) {
        setSelectedService(response.data.guide.services[0]._id);
      }
    } catch (error) {
      console.error('Failed to fetch guide profile:', error);
      navigate('/guides');
    } finally {
      setLoading(false);
    }
  };

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!guide || !selectedService) return;

    setBookingLoading(true);

    try {
      const service = guide.services.find(s => s._id === selectedService);
      if (!service) throw new Error('Service not found');

      const startDateTime = new Date(`${bookingDetails.startDate}T${bookingDetails.startTime}`);
      const endDateTime = new Date(startDateTime.getTime() + service.duration.min * 24 * 60 * 60 * 1000);

      const bookingData = {
        guideId: guide._id,
        bookingType: 'guide-service',
        serviceDetails: {
          serviceName: service.name,
          meetingPoint: bookingDetails.meetingPoint
        },
        startDateTime: startDateTime.toISOString(),
        endDateTime: endDateTime.toISOString()
      };

      const response = await apiClient.createBooking(bookingData);
      navigate('/bookings');
    } catch (error: any) {
      console.error('Booking failed:', error);
      alert(error.message || 'Booking failed');
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading guide profile..." />
      </div>
    );
  }

  if (!guide) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Guide not found</h1>
          <button
            onClick={() => navigate('/guides')}
            className="text-teal-600 hover:text-teal-700 transition-colors"
          >
            Back to Guides
          </button>
        </div>
      </div>
    );
  }

  const selectedServiceData = guide.services.find(s => s._id === selectedService);

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back Button */}
        <button
          onClick={() => navigate('/guides')}
          className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 mb-6 transition-colors"
        >
          <ArrowLeft className="h-5 w-5" />
          <span>Back to Guides</span>
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Guide Information */}
          <div className="lg:col-span-2 space-y-6">
            {/* Profile Header */}
            <div className="bg-white rounded-xl shadow-md p-8">
              <div className="flex items-start space-x-6">
                <div className="w-24 h-24 bg-gradient-to-r from-teal-400 to-blue-400 rounded-full flex items-center justify-center text-white font-bold text-2xl">
                  {guide.userId.profile.firstName[0]}{guide.userId.profile.lastName[0]}
                </div>
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h1 className="text-2xl font-bold text-gray-900">
                      {guide.userId.profile.firstName} {guide.userId.profile.lastName}
                    </h1>
                    {guide.verification.isVerified && (
                      <div className="flex items-center space-x-1 bg-green-100 text-green-700 px-2 py-1 rounded-full text-sm">
                        <Shield className="h-4 w-4" />
                        <span>Verified</span>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex items-center space-x-4 text-sm text-gray-600 mb-3">
                    <div className="flex items-center space-x-1">
                      <Star className="h-4 w-4 text-yellow-400 fill-current" />
                      <span>{guide.ratings.average.toFixed(1)}</span>
                      <span>({guide.ratings.totalReviews} reviews)</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Award className="h-4 w-4 text-orange-500" />
                      <span>{guide.profile.experience} years experience</span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-4 text-sm text-gray-600">
                    <div className="flex items-center space-x-1">
                      <MapPin className="h-4 w-4 text-teal-500" />
                      <span>{guide.expertise.regions.join(', ')}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Languages className="h-4 w-4 text-blue-500" />
                      <span>{guide.expertise.languages.join(', ')}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* About */}
            <div className="bg-white rounded-xl shadow-md p-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">About</h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                {guide.profile.bio}
              </p>
              
              {guide.profile.communityAffiliation && (
                <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                  <h3 className="font-medium text-orange-900 mb-2">Community Affiliation</h3>
                  <p className="text-orange-800">{guide.profile.communityAffiliation}</p>
                </div>
              )}
            </div>

            {/* Specializations */}
            <div className="bg-white rounded-xl shadow-md p-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Specializations</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {guide.expertise.specializations.map((spec) => (
                  <div key={spec} className="bg-gray-50 p-3 rounded-lg text-center">
                    <span className="text-sm font-medium text-gray-700 capitalize">
                      {spec.replace('-', ' ')}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Services */}
            <div className="bg-white rounded-xl shadow-md p-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Services Offered</h2>
              <div className="space-y-4">
                {guide.services.map((service) => (
                  <div 
                    key={service._id}
                    className={`border-2 rounded-lg p-4 cursor-pointer transition-all duration-200 ${
                      selectedService === service._id
                        ? 'border-teal-500 bg-teal-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => setSelectedService(service._id)}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-semibold text-gray-900">{service.name}</h3>
                      <div className="text-right">
                        <div className="text-lg font-bold text-teal-600">
                          ₹{service.pricing.basePrice.toLocaleString()}
                        </div>
                        <div className="text-sm text-gray-600">
                          {service.pricing.pricingType}
                        </div>
                      </div>
                    </div>
                    <p className="text-gray-600 text-sm mb-2">{service.description}</p>
                    <div className="flex items-center space-x-4 text-sm text-gray-500">
                      <div className="flex items-center space-x-1">
                        <Clock className="h-4 w-4" />
                        <span>{service.duration.min}-{service.duration.max} {service.duration.unit}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Booking Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-8 space-y-6">
              {/* Quick Info */}
              <div className="bg-white rounded-xl shadow-md p-6">
                <h3 className="font-semibold text-gray-900 mb-4">Quick Info</h3>
                <div className="space-y-3 text-sm">
                  <div className="flex items-center space-x-2">
                    <Mail className="h-4 w-4 text-gray-500" />
                    <span className="text-gray-700">{guide.userId.email}</span>
                  </div>
                  {guide.userId.profile.phone && (
                    <div className="flex items-center space-x-2">
                      <Phone className="h-4 w-4 text-gray-500" />
                      <span className="text-gray-700">{guide.userId.profile.phone}</span>
                    </div>
                  )}
                  <div className="flex items-center space-x-2">
                    <Navigation className="h-4 w-4 text-gray-500" />
                    <span className="text-gray-700">Live location available</span>
                  </div>
                </div>
              </div>

              {/* Booking Form */}
              <div className="bg-white rounded-xl shadow-md p-6">
                <h3 className="font-semibold text-gray-900 mb-4">Book This Guide</h3>
                
                {selectedServiceData && (
                  <div className="bg-teal-50 p-4 rounded-lg mb-4">
                    <h4 className="font-medium text-teal-900">{selectedServiceData.name}</h4>
                    <p className="text-teal-700 text-sm">{selectedServiceData.description}</p>
                    <div className="mt-2 text-lg font-bold text-teal-600">
                      ₹{selectedServiceData.pricing.basePrice.toLocaleString()} 
                      <span className="text-sm font-normal"> / {selectedServiceData.pricing.pricingType}</span>
                    </div>
                  </div>
                )}

                <form onSubmit={handleBooking} className="space-y-4">
                  <div>
                    <label htmlFor="startDate" className="block text-sm font-medium text-gray-700 mb-1">
                      Start Date
                    </label>
                    <input
                      id="startDate"
                      type="date"
                      required
                      value={bookingDetails.startDate}
                      onChange={(e) => setBookingDetails({ ...bookingDetails, startDate: e.target.value })}
                      min={new Date().toISOString().split('T')[0]}
                      className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>

                  <div>
                    <label htmlFor="startTime" className="block text-sm font-medium text-gray-700 mb-1">
                      Start Time
                    </label>
                    <input
                      id="startTime"
                      type="time"
                      required
                      value={bookingDetails.startTime}
                      onChange={(e) => setBookingDetails({ ...bookingDetails, startTime: e.target.value })}
                      className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>

                  <div>
                    <label htmlFor="meetingPoint" className="block text-sm font-medium text-gray-700 mb-1">
                      Meeting Point
                    </label>
                    <input
                      id="meetingPoint"
                      type="text"
                      required
                      value={bookingDetails.meetingPoint}
                      onChange={(e) => setBookingDetails({ ...bookingDetails, meetingPoint: e.target.value })}
                      className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                      placeholder="Hotel lobby, station, etc."
                    />
                  </div>

                  <div>
                    <label htmlFor="specialRequests" className="block text-sm font-medium text-gray-700 mb-1">
                      Special Requests (Optional)
                    </label>
                    <textarea
                      id="specialRequests"
                      rows={3}
                      value={bookingDetails.specialRequests}
                      onChange={(e) => setBookingDetails({ ...bookingDetails, specialRequests: e.target.value })}
                      className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                      placeholder="Any specific requests or preferences..."
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={bookingLoading}
                    className="w-full bg-teal-600 text-white py-3 px-4 rounded-lg hover:bg-teal-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                  >
                    {bookingLoading ? (
                      <LoadingSpinner size="sm" text="" />
                    ) : (
                      <>
                        <Calendar className="h-5 w-5" />
                        <span>Book Now</span>
                      </>
                    )}
                  </button>
                </form>
              </div>

              {/* Live Location */}
              <div className="bg-white rounded-xl shadow-md p-6">
                <h3 className="font-semibold text-gray-900 mb-4">Live Location</h3>
                <div className="bg-gray-100 h-32 rounded-lg flex items-center justify-center mb-3">
                  <div className="text-center text-gray-600">
                    <Navigation className="h-8 w-8 mx-auto mb-2" />
                    <p className="text-sm">Interactive map integration</p>
                    <p className="text-xs">Lat: {guide.location.current.coordinates[1]?.toFixed(4)}</p>
                    <p className="text-xs">Lng: {guide.location.current.coordinates[0]?.toFixed(4)}</p>
                  </div>
                </div>
                <p className="text-sm text-gray-600">
                  Last updated: {new Date(guide.location.current.timestamp).toLocaleString()}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GuideProfile;