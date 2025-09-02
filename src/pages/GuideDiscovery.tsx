import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { apiClient } from '../services/api';
import { 
  MapPin, 
  Star, 
  Filter, 
  Search, 
  Users, 
  DollarSign,
  Languages,
  Award,
  Navigation
} from 'lucide-react';
import LoadingSpinner from '../components/common/LoadingSpinner';

interface Guide {
  _id: string;
  userId: {
    profile: {
      firstName: string;
      lastName: string;
      avatar?: string;
    };
  };
  expertise: {
    regions: string[];
    specializations: string[];
    languages: string[];
  };
  profile: {
    bio: string;
    experience: number;
  };
  services: Array<{
    name: string;
    pricing: {
      basePrice: number;
      currency: string;
      pricingType: string;
    };
  }>;
  ratings: {
    average: number;
    totalReviews: number;
  };
  location: {
    current: {
      coordinates: number[];
    };
  };
}

const GuideDiscovery: React.FC = () => {
  const [guides, setGuides] = useState<Guide[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    region: '',
    specialization: '',
    minRating: '',
    maxPrice: '',
    availability: true
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);

  const specializations = [
    'cultural-tours',
    'adventure',
    'wildlife',
    'spiritual',
    'eco-tourism',
    'tribal-heritage',
    'handicrafts'
  ];

  const regions = [
    'Ranchi',
    'Jamshedpur',
    'Dhanbad',
    'Bokaro',
    'Deoghar',
    'Hazaribagh',
    'Giridih',
    'Ramgarh'
  ];

  useEffect(() => {
    fetchGuides();
    getUserLocation();
  }, [filters]);

  const getUserLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        (error) => {
          console.error('Geolocation error:', error);
        }
      );
    }
  };

  const fetchGuides = async () => {
    try {
      const params: any = { ...filters };
      
      if (userLocation) {
        params.userLat = userLocation.lat;
        params.userLng = userLocation.lng;
        params.maxDistance = 50; // 50 km radius
      }

      const response = await apiClient.getGuides(params);
      setGuides(response.data.guides);
    } catch (error) {
      console.error('Failed to fetch guides:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredGuides = guides.filter(guide => {
    if (!searchTerm) return true;
    
    const searchLower = searchTerm.toLowerCase();
    const fullName = `${guide.userId.profile.firstName} ${guide.userId.profile.lastName}`.toLowerCase();
    const bio = guide.profile.bio.toLowerCase();
    const regions = guide.expertise.regions.join(' ').toLowerCase();
    const specializations = guide.expertise.specializations.join(' ').toLowerCase();
    
    return fullName.includes(searchLower) || 
           bio.includes(searchLower) || 
           regions.includes(searchLower) || 
           specializations.includes(searchLower);
  });

  const calculateDistance = (guideCoords: number[]) => {
    if (!userLocation || !guideCoords.length) return null;
    
    const [guideLng, guideLat] = guideCoords;
    const R = 6371; // Earth's radius in km
    const dLat = (guideLat - userLocation.lat) * Math.PI / 180;
    const dLng = (guideLng - userLocation.lng) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(userLocation.lat * Math.PI / 180) * Math.cos(guideLat * Math.PI / 180) *
              Math.sin(dLng/2) * Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" text="Finding local guides..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Discover Local Guides
          </h1>
          <p className="text-xl text-gray-600">
            Connect with verified local experts who know the authentic stories of their regions
          </p>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-8">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <div className="flex-1">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all duration-200"
                  placeholder="Search guides by name, location, or expertise..."
                />
              </div>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-3">
              <select
                value={filters.region}
                onChange={(e) => setFilters({ ...filters, region: e.target.value })}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                <option value="">All Regions</option>
                {regions.map(region => (
                  <option key={region} value={region}>{region}</option>
                ))}
              </select>

              <select
                value={filters.specialization}
                onChange={(e) => setFilters({ ...filters, specialization: e.target.value })}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                <option value="">All Specializations</option>
                {specializations.map(spec => (
                  <option key={spec} value={spec}>
                    {spec.charAt(0).toUpperCase() + spec.slice(1).replace('-', ' ')}
                  </option>
                ))}
              </select>

              <select
                value={filters.minRating}
                onChange={(e) => setFilters({ ...filters, minRating: e.target.value })}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                <option value="">Any Rating</option>
                <option value="4">4+ Stars</option>
                <option value="4.5">4.5+ Stars</option>
              </select>
            </div>
          </div>
        </div>

        {/* Guides Grid */}
        {filteredGuides.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredGuides.map((guide) => {
              const distance = calculateDistance(guide.location.current.coordinates);
              const minPrice = Math.min(...guide.services.map(s => s.pricing.basePrice));
              
              return (
                <div key={guide._id} className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1">
                  {/* Guide Header */}
                  <div className="p-6">
                    <div className="flex items-center space-x-4 mb-4">
                      <div className="w-16 h-16 bg-gradient-to-r from-teal-400 to-blue-400 rounded-full flex items-center justify-center text-white font-bold text-xl">
                        {guide.userId.profile.firstName[0]}{guide.userId.profile.lastName[0]}
                      </div>
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-900">
                          {guide.userId.profile.firstName} {guide.userId.profile.lastName}
                        </h3>
                        <div className="flex items-center space-x-3 text-sm text-gray-600">
                          <div className="flex items-center space-x-1">
                            <Star className="h-4 w-4 text-yellow-400 fill-current" />
                            <span>{guide.ratings.average.toFixed(1)}</span>
                            <span>({guide.ratings.totalReviews})</span>
                          </div>
                          {distance && (
                            <div className="flex items-center space-x-1">
                              <Navigation className="h-4 w-4 text-gray-400" />
                              <span>{distance.toFixed(1)} km away</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Experience */}
                    <div className="mb-4">
                      <div className="flex items-center space-x-2 mb-2">
                        <Award className="h-4 w-4 text-orange-500" />
                        <span className="text-sm font-medium text-gray-700">
                          {guide.profile.experience} years experience
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 line-clamp-2">
                        {guide.profile.bio}
                      </p>
                    </div>

                    {/* Specializations */}
                    <div className="mb-4">
                      <div className="flex flex-wrap gap-2">
                        {guide.expertise.specializations.slice(0, 3).map((spec) => (
                          <span
                            key={spec}
                            className="px-2 py-1 bg-teal-100 text-teal-700 text-xs rounded-full capitalize"
                          >
                            {spec.replace('-', ' ')}
                          </span>
                        ))}
                        {guide.expertise.specializations.length > 3 && (
                          <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                            +{guide.expertise.specializations.length - 3} more
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Languages */}
                    <div className="mb-4">
                      <div className="flex items-center space-x-2">
                        <Languages className="h-4 w-4 text-gray-500" />
                        <span className="text-sm text-gray-600">
                          {guide.expertise.languages.slice(0, 3).join(', ')}
                          {guide.expertise.languages.length > 3 && ` +${guide.expertise.languages.length - 3}`}
                        </span>
                      </div>
                    </div>

                    {/* Pricing */}
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-2">
                        <DollarSign className="h-4 w-4 text-green-500" />
                        <span className="text-lg font-semibold text-gray-900">
                          ₹{minPrice.toLocaleString()}
                        </span>
                        <span className="text-sm text-gray-600">per day</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                        <span className="text-sm text-green-600">Available</span>
                      </div>
                    </div>

                    {/* Action Button */}
                    <Link
                      to={`/guides/${guide._id}`}
                      className="block w-full bg-teal-600 text-white text-center py-3 px-4 rounded-lg hover:bg-teal-700 transition-colors font-medium"
                    >
                      View Profile & Book
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-12">
            <Users className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-medium text-gray-900 mb-2">No guides found</h3>
            <p className="text-gray-600">
              Try adjusting your filters or search terms to find more guides.
            </p>
          </div>
        )}

        {/* Call to Action for Guides */}
        <div className="mt-16 bg-gradient-to-r from-orange-500 to-red-500 rounded-2xl p-8 text-white text-center">
          <h3 className="text-2xl font-bold mb-4">
            Are you a local expert?
          </h3>
          <p className="text-lg mb-6 opacity-90">
            Join our platform and share your knowledge while earning from sustainable tourism.
          </p>
          <Link
            to="/register?role=guide"
            className="inline-block bg-white text-orange-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
          >
            Become a Guide
          </Link>
        </div>
      </div>
    </div>
  );
};

export default GuideDiscovery;