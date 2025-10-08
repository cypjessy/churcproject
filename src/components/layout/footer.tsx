'use client';
import Link from 'next/link';
import { FaMapMarkerAlt, FaPhone, FaEnvelope, FaFacebookSquare, FaInstagramSquare, FaYoutubeSquare, FaTwitterSquare } from 'react-icons/fa';
import { NAV_LINKS } from '@/lib/placeholder-data';
import { useEffect, useState } from 'react';
import { useFirestore, useDoc } from '@/firebase';
import { doc } from 'firebase/firestore';

interface AppSettings {
  location?: string;
  phoneNumber?: string;
  email?: string;
}

export function Footer() {
  const [year, setYear] = useState(new Date().getFullYear());
  const firestore = useFirestore();
  const settingsRef = firestore ? doc(firestore, 'settings', 'appDetails') : null;
  const { data: settings } = useDoc<AppSettings>(settingsRef);

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="container mx-auto px-6 py-12">
        <div className="grid md:grid-cols-3 gap-8">
          {/* Church Info */}
          <div className="mb-6 md:mb-0">
            <h3 className="text-2xl font-bold text-white mb-4">Mountain of Deliverance Church</h3>
            <p className="mb-2 flex items-center">
              <FaMapMarkerAlt className="fa-fw mr-2 text-yellow-500" />
              {settings?.location || 'Nakuru Nairobi Highway opposite Blankets Free Area'}
            </p>
            <p className="mb-2 flex items-center">
              <FaPhone className="fa-fw mr-2 text-yellow-500" />
              {settings?.phoneNumber || '+254 700 123 456'}
            </p>
            <p className="flex items-center">
              <FaEnvelope className="fa-fw mr-2 text-yellow-500" />
              {settings?.email || 'hello@modchurch.org'}
            </p>
          </div>

          {/* Quick Links */}
          <div className="mb-6 md:mb-0">
            <h3 className="text-xl font-semibold text-white mb-4">Quick Links</h3>
            <ul>
              {NAV_LINKS.map(link => (
                <li key={link.href} className="mb-2">
                  <Link href={link.href} className="hover:text-yellow-400">
                    {link.label}
                  </Link>
                </li>
              ))}
               <li className="mb-2"><a href="#giving" className="hover:text-yellow-400">Give</a></li>
            </ul>
          </div>

          {/* Social Media */}
          <div>
            <h3 className="text-xl font-semibold text-white mb-4">Connect With Us</h3>
            <div className="flex space-x-4">
              <a href="#" className="text-gray-300 hover:text-yellow-400 text-3xl"><FaFacebookSquare /></a>
              <a href="#" className="text-gray-300 hover:text-yellow-400 text-3xl"><FaInstagramSquare /></a>
              <a href="#" className="text-gray-300 hover:text-yellow-400 text-3xl"><FaYoutubeSquare /></a>
              <a href="#" className="text-gray-300 hover:text-yellow-400 text-3xl"><FaTwitterSquare /></a>
            </div>
          </div>
        </div>
        <div className="mt-10 border-t border-gray-700 pt-6 text-center text-gray-500">
          <p>&copy; {year} Mountain of Deliverance Church Nakuru. All Rights Reserved.</p>
        </div>
      </div>
    </footer>
  );
}
