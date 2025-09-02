import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiClient } from '../services/api';
import { 
  Mic, 
  MicOff, 
  MapPin, 
  Calendar, 
  Users, 
  DollarSign,
  Play,
  Square,
  Upload
} from 'lucide-react';
import LoadingSpinner from '../components/common/LoadingSpinner';

const TripPlanning: React.FC = () => {
  const navigate = useNavigate();
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const [transcription, setTranscription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Manual input form
  const [manualForm, setManualForm] = useState({
    destination: '',
    budget: '',
    days: '',
    people: '',
    startDate: '',
    interests: [] as string[]
  });

  const interestOptions = [
    'culture', 'adventure', 'nature', 'food', 'history', 'spiritual', 'wildlife'
  ];

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks: Blob[] = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunks.push(event.data);
        }
      };

      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/wav' });
        setAudioBlob(blob);
        stream.getTracks().forEach(track => track.stop());
      };

      recorder.start();
      setMediaRecorder(recorder);
      setIsRecording(true);
    } catch (error) {
      setError('Microphone access denied. Please enable microphone permissions.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorder) {
      mediaRecorder.stop();
      setMediaRecorder(null);
      setIsRecording(false);
    }
  };

  const processVoiceInput = async () => {
    if (!audioBlob) return;

    setLoading(true);
    setError('');

    try {
      // Mock VAPI processing (in production, this would send audio to VAPI service)
      const mockVAPIResponse = {
        processedText: "I want to visit Jharkhand for 5 days with 3 people and a budget of 50000 rupees. I'm interested in cultural tours and tribal heritage.",
        extractedData: {
          destination: 'Jharkhand',
          budget: 50000,
          people: 3,
          days: 5,
          preferences: ['culture', 'tribal-heritage'],
          confidence: 0.85
        }
      };

      setTranscription(mockVAPIResponse.processedText);

      // Send processed data to backend
      const response = await apiClient.processVAPIInput({
        audioUrl: URL.createObjectURL(audioBlob),
        processedText: mockVAPIResponse.processedText,
        extractedData: mockVAPIResponse.extractedData
      });

      // Navigate to trip details
      navigate(`/itinerary/${response.data.trip.id}`);

    } catch (error: any) {
      setError(error.message || 'Failed to process voice input');
    } finally {
      setLoading(false);
    }
  };

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const tripData = {
        tripDetails: {
          destination: manualForm.destination,
          budget: {
            amount: parseInt(manualForm.budget),
            currency: 'INR'
          },
          duration: {
            days: parseInt(manualForm.days),
            startDate: new Date(manualForm.startDate),
            endDate: new Date(new Date(manualForm.startDate).getTime() + parseInt(manualForm.days) * 24 * 60 * 60 * 1000)
          },
          groupSize: {
            adults: parseInt(manualForm.people),
            children: 0
          },
          preferences: {
            interests: manualForm.interests
          }
        }
      };

      const response = await apiClient.createTrip(tripData);
      navigate(`/itinerary/${response.data.trip._id}`);

    } catch (error: any) {
      setError(error.message || 'Failed to create trip');
    } finally {
      setLoading(false);
    }
  };

  const handleInterestToggle = (interest: string) => {
    setManualForm({
      ...manualForm,
      interests: manualForm.interests.includes(interest)
        ? manualForm.interests.filter(i => i !== interest)
        : [...manualForm.interests, interest]
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Plan Your Perfect Trip
          </h1>
          <p className="text-xl text-gray-600">
            Use voice input for quick planning or fill in the details manually
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Voice Input Section */}
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-semibold text-gray-900 mb-2">
                Voice Trip Planning
              </h2>
              <p className="text-gray-600">
                Tell us about your travel plans in your own words
              </p>
            </div>

            <div className="flex flex-col items-center space-y-6">
              <button
                onClick={isRecording ? stopRecording : startRecording}
                disabled={loading}
                className={`w-24 h-24 rounded-full flex items-center justify-center transition-all duration-300 transform hover:scale-110 ${
                  isRecording
                    ? 'bg-red-500 hover:bg-red-600 animate-pulse'
                    : 'bg-teal-500 hover:bg-teal-600'
                } text-white shadow-lg disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                {isRecording ? (
                  <Square className="h-8 w-8" />
                ) : (
                  <Mic className="h-8 w-8" />
                )}
              </button>

              <p className="text-sm text-gray-600 text-center">
                {isRecording 
                  ? 'Recording... Click to stop' 
                  : 'Click to start recording your travel plans'
                }
              </p>

              {audioBlob && !isRecording && (
                <div className="w-full space-y-4">
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-600 mb-2">Recording ready:</p>
                    <audio controls className="w-full">
                      <source src={URL.createObjectURL(audioBlob)} type="audio/wav" />
                    </audio>
                  </div>
                  
                  <button
                    onClick={processVoiceInput}
                    disabled={loading}
                    className="w-full bg-teal-600 text-white py-3 px-6 rounded-lg hover:bg-teal-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                  >
                    {loading ? (
                      <LoadingSpinner size="sm" text="" />
                    ) : (
                      <>
                        <Upload className="h-5 w-5" />
                        <span>Process Voice Input</span>
                      </>
                    )}
                  </button>
                </div>
              )}

              {transcription && (
                <div className="w-full bg-blue-50 p-4 rounded-lg">
                  <h4 className="font-medium text-blue-900 mb-2">Transcription:</h4>
                  <p className="text-blue-800 text-sm">{transcription}</p>
                </div>
              )}
            </div>
          </div>

          {/* Manual Input Section */}
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-semibold text-gray-900 mb-2">
                Manual Planning
              </h2>
              <p className="text-gray-600">
                Fill in your travel details step by step
              </p>
            </div>

            <form onSubmit={handleManualSubmit} className="space-y-6">
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                  {error}
                </div>
              )}

              <div>
                <label htmlFor="destination" className="block text-sm font-medium text-gray-700 mb-2">
                  Destination
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <MapPin className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    id="destination"
                    name="destination"
                    type="text"
                    required
                    value={manualForm.destination}
                    onChange={(e) => setManualForm({ ...manualForm, destination: e.target.value })}
                    className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all duration-200"
                    placeholder="Where do you want to go?"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="budget" className="block text-sm font-medium text-gray-700 mb-2">
                    Budget (₹)
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <DollarSign className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      id="budget"
                      name="budget"
                      type="number"
                      required
                      value={manualForm.budget}
                      onChange={(e) => setManualForm({ ...manualForm, budget: e.target.value })}
                      className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all duration-200"
                      placeholder="Total budget"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="people" className="block text-sm font-medium text-gray-700 mb-2">
                    Number of People
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Users className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      id="people"
                      name="people"
                      type="number"
                      min="1"
                      required
                      value={manualForm.people}
                      onChange={(e) => setManualForm({ ...manualForm, people: e.target.value })}
                      className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all duration-200"
                      placeholder="Adults"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="days" className="block text-sm font-medium text-gray-700 mb-2">
                    Trip Duration (Days)
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Calendar className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      id="days"
                      name="days"
                      type="number"
                      min="1"
                      required
                      value={manualForm.days}
                      onChange={(e) => setManualForm({ ...manualForm, days: e.target.value })}
                      className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all duration-200"
                      placeholder="Number of days"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="startDate" className="block text-sm font-medium text-gray-700 mb-2">
                    Start Date
                  </label>
                  <input
                    id="startDate"
                    name="startDate"
                    type="date"
                    required
                    value={manualForm.startDate}
                    onChange={(e) => setManualForm({ ...manualForm, startDate: e.target.value })}
                    min={new Date().toISOString().split('T')[0]}
                    className="block w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all duration-200"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Interests (Select all that apply)
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {interestOptions.map((interest) => (
                    <label key={interest} className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={manualForm.interests.includes(interest)}
                        onChange={() => handleInterestToggle(interest)}
                        className="rounded border-gray-300 text-teal-600 focus:ring-teal-500"
                      />
                      <span className="text-sm capitalize">{interest}</span>
                    </label>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-teal-600 text-white py-3 px-6 rounded-lg hover:bg-teal-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
              >
                {loading ? (
                  <LoadingSpinner size="sm" text="" />
                ) : (
                  <>
                    <MapPin className="h-5 w-5" />
                    <span>Create Trip Plan</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Planning Tips */}
        <div className="mt-12 bg-gradient-to-r from-teal-50 to-blue-50 rounded-2xl p-8">
          <h3 className="text-xl font-semibold text-gray-900 mb-4 text-center">
            Trip Planning Tips
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="bg-teal-100 w-12 h-12 rounded-lg flex items-center justify-center mx-auto mb-3">
                <Mic className="h-6 w-6 text-teal-600" />
              </div>
              <h4 className="font-medium text-gray-900 mb-2">Voice Planning</h4>
              <p className="text-sm text-gray-600">
                Simply speak your travel plans naturally. Our AI will extract key details.
              </p>
            </div>

            <div className="text-center">
              <div className="bg-blue-100 w-12 h-12 rounded-lg flex items-center justify-center mx-auto mb-3">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
              <h4 className="font-medium text-gray-900 mb-2">Local Connections</h4>
              <p className="text-sm text-gray-600">
                We'll match you with verified local guides based on your interests.
              </p>
            </div>

            <div className="text-center">
              <div className="bg-purple-100 w-12 h-12 rounded-lg flex items-center justify-center mx-auto mb-3">
                <MapPin className="h-6 w-6 text-purple-600" />
              </div>
              <h4 className="font-medium text-gray-900 mb-2">Custom Itinerary</h4>
              <p className="text-sm text-gray-600">
                Get personalized day-by-day plans tailored to your preferences.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TripPlanning;