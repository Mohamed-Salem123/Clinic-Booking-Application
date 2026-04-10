import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-secondary-800 text-white py-8">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="text-xl font-bold mb-4">MedClinic</h3>
            <p className="text-gray-300">
              Find the best doctors and book appointments online. Easy and fast.
            </p>
          </div>

          <div>
            <h4 className="text-lg font-medium mb-4">Quick Links</h4>
            <ul className="space-y-2">
              <li>
                <a href="/" className="text-gray-300 hover:text-white">
                  Home
                </a>
              </li>
              <li>
                <a href="/doctors" className="text-gray-300 hover:text-white">
                  Find Doctors
                </a>
              </li>
              <li>
                <a href="/login" className="text-gray-300 hover:text-white">
                  Login
                </a>
              </li>
              <li>
                <a href="/register" className="text-gray-300 hover:text-white">
                  Register
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-lg font-medium mb-4">Cities</h4>
            <ul className="space-y-2">
              <li>
                <a href="/doctors?city=Budapest" className="text-gray-300 hover:text-white">
                  Budapest
                </a>
              </li>
              <li>
                <a href="/doctors?city=Debrecen" className="text-gray-300 hover:text-white">
                  Debrecen
                </a>
              </li>
              <li>
                <a href="/doctors?city=Szeged" className="text-gray-300 hover:text-white">
                  Szeged
                </a>
              </li>
              <li>
                <a href="/doctors?city=Pécs" className="text-gray-300 hover:text-white">
                  Pécs
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-lg font-medium mb-4">Contact Us</h4>
            <ul className="space-y-2">
              <li className="text-gray-300">
                <span className="font-bold">Email:</span> info@medclinic.com
              </li>
              <li className="text-gray-300">
                <span className="font-bold">Phone:</span> +36 1 234 5678
              </li>
              <li className="text-gray-300">
                <span className="font-bold">Address:</span> 1052 Budapest, Deák Ferenc utca 10.
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-700 mt-8 pt-6 text-center">
          <p className="text-gray-400">
            &copy; {new Date().getFullYear()} MedClinic. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
