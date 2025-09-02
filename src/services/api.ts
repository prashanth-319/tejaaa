interface ApiResponse<T = any> {
  data: T;
  message?: string;
}

class ApiClient {
  private baseURL: string;
  private authToken: string | null = null;

  constructor() {
    this.baseURL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
  }

  setAuthToken(token: string | null) {
    this.authToken = token;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseURL}${endpoint}`;
    
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...(this.authToken && { Authorization: `Bearer ${this.authToken}` }),
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Request failed');
      }

      return { data, message: data.message };
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Network error occurred');
    }
  }

  async get<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'GET' });
  }

  async post<T>(endpoint: string, data?: any): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async put<T>(endpoint: string, data?: any): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async delete<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }

  // Specific API methods
  async auth(action: 'login' | 'register', data: any) {
    return this.post(`/auth/${action}`, data);
  }

  async getTrips(params?: any) {
    const queryString = params ? `?${new URLSearchParams(params).toString()}` : '';
    return this.get(`/trips${queryString}`);
  }

  async createTrip(tripData: any) {
    return this.post('/trips', tripData);
  }

  async getGuides(params?: any) {
    const queryString = params ? `?${new URLSearchParams(params).toString()}` : '';
    return this.get(`/guides${queryString}`);
  }

  async processVAPIInput(vapiData: any) {
    return this.post('/vapi/process-input', vapiData);
  }

  async sendToBookingAgent(tripId: string) {
    return this.post('/vapi/send-to-booking-agent', { tripId });
  }

  async createBooking(bookingData: any) {
    return this.post('/bookings', bookingData);
  }

  async updateGuideLocation(coordinates: number[], accuracy?: number) {
    return this.put('/guides/location', { coordinates, accuracy });
  }
}

export const apiClient = new ApiClient();