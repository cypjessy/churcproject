
'use client';
import Link from 'next/link';
import { FaMapMarkerAlt, FaPhone, FaEnvelope, FaFacebookSquare, FaInstagramSquare, FaYoutubeSquare, FaTiktok } from 'react-icons/fa';
import { NAV_LINKS } from '@/lib/placeholder-data';
import { useEffect, useState } from 'react';

export function Footer() {
  const [year, setYear] = useState(new Date().getFullYear());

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
            <p className="mb-2 flex items-start">
              <FaMapMarkerAlt className="fa-fw mr-2 mt-1 text-yellow-500 flex-shrink-0" />
              <Link href="https://maps.app.goo.gl/SSU2DoJTNGSM4qfJA" target="_blank" rel="noopener noreferrer" className="break-words hover:text-yellow-400 underline">
                Nakuru Nairobi Highway opposite Blankets Free Area
              </Link>
            </p>
            <p className="mb-2 flex items-center">
              <FaPhone className="fa-fw mr-2 text-yellow-500" />
              +254 722 656906
            </p>
            <p className="flex items-center">
              <FaEnvelope className="fa-fw mr-2 text-yellow-500" />
              modnakuru@gmail.com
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
              <a href="https://www.facebook.com/profile.php?id=61558612450956" className="text-gray-300 hover:text-yellow-400 text-4xl"><FaFacebookSquare /></a>
              <a href="https://www.instagram.com/dr_markkeitany?igsh=NWxiY21sc25leWp2" className="text-gray-300 hover:text-yellow-400 text-4xl"><FaInstagramSquare /></a>
              <a href="https://youtube.com/@rev.markkeitany?si=rmNeYasVnd-sklcp" className="text-gray-300 hover:text-yellow-400 text-4xl"><FaYoutubeSquare /></a>
              <a href="https://vm.tiktok.com/ZMH7SM1om7eL5-0wh3c/" className="text-gray-300 hover:text-yellow-400 text-4xl"><FaTiktok /></a>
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
