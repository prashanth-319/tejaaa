import React from 'react';
import { MapPin, Heart, Mail, Phone, Globe } from 'lucide-react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-1 lg:col-span-2">
            <div className="flex items-center space-x-2 mb-4">
              <MapPin className="h-8 w-8 text-teal-400" />
              <span className="text-2xl font-bold">TourismConnect</span>
            </div>
            <p className="text-gray-300 mb-4 max-w-md">
              Empowering local communities and connecting travelers with authentic experiences. 
              Discover Jharkhand's rich culture, heritage, and natural beauty through local guides.
            </p>
            <div className="flex items-center space-x-2 text-sm text-gray-400">
              <Heart className="h-4 w-4 text-red-400" />
              <span>Made with love for sustainable tourism</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li>
                <a href="/guides" className="text-gray-300 hover:text-teal-400 transition-colors">
                  Find Local Guides
                </a>
              </li>
              <li>
                <a href="/trip-planning" className="text-gray-300 hover:text-teal-400 transition-colors">
                  Plan Your Trip
                </a>
              </li>
              <li>
                <a href="/register" className="text-gray-300 hover:text-teal-400 transition-colors">
                  Become a Guide
                </a>
              </li>
              <li>
                <a href="/about" className="text-gray-300 hover:text-teal-400 transition-colors">
                  About Us
                </a>
              </li>
              <li>
                <a href="/sustainability" className="text-gray-300 hover:text-teal-400 transition-colors">
                  Sustainable Tourism
                </a>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Contact</h3>
            <ul className="space-y-3">
              <li className="flex items-center space-x-2">
                <Mail className="h-4 w-4 text-teal-400" />
                <span className="text-gray-300">support@tourismconnect.com</span>
              </li>
              <li className="flex items-center space-x-2">
                <Phone className="h-4 w-4 text-teal-400" />
                <span className="text-gray-300">+91 123 456 7890</span>
              </li>
              <li className="flex items-center space-x-2">
                <Globe className="h-4 w-4 text-teal-400" />
                <span className="text-gray-300">Jharkhand, India</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-800 mt-8 pt-8 flex flex-col md:flex-row justify-between items-center">
          <div className="text-gray-400 text-sm">
            © 2025 TourismConnect. All rights reserved.
          </div>
          <div className="flex space-x-6 mt-4 md:mt-0">
            <a href="/privacy" className="text-gray-400 hover:text-teal-400 text-sm transition-colors">
              Privacy Policy
            </a>
            <a href="/terms" className="text-gray-400 hover:text-teal-400 text-sm transition-colors">
              Terms of Service
            </a>
            <a href="/help" className="text-gray-400 hover:text-teal-400 text-sm transition-colors">
              Help Center
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;