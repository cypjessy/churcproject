
import Link from "next/link";
import { Facebook, Instagram, Youtube } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-gray-800 text-white py-12">
        <div className="container mx-auto px-6 text-center">
            <p className="text-xl font-bold mb-2">Grace Fellowship Chapel</p>
            <p className="text-gray-400 mb-4">123 Temple Road, Nakuru, Kenya</p>
            <div className="flex justify-center space-x-6 mb-8">
                <Link href="#" className="text-gray-400 hover:text-white"><Facebook className="w-6 h-6" /></Link>
                <Link href="#" className="text-gray-400 hover:text-white"><Instagram className="w-6 h-6" /></Link>
                <Link href="#" className="text-gray-400 hover:text-white"><Youtube className="w-6 h-6" /></Link>
            </div>
            <p className="text-gray-500 text-sm">&copy; {new Date().getFullYear()} Grace Fellowship Chapel. All Rights Reserved.</p>
        </div>
    </footer>
  );
}
