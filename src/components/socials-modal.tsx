
'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { FaFacebook, FaYoutube, FaTiktok } from 'react-icons/fa6';
import Link from 'next/link';

interface SocialsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const socialLinks = [
  {
    name: 'Facebook',
    href: 'https://www.facebook.com/profile.php?id=61558612450956',
    icon: FaFacebook,
    color: 'bg-blue-600 hover:bg-blue-700',
    description: 'Join our community on Facebook for updates and live streams.'
  },
  {
    name: 'YouTube',
    href: 'https://youtube.com/@rev.markkeitany?si=rmNeYasVnd-sklcp',
    icon: FaYoutube,
    color: 'bg-red-600 hover:bg-red-700',
    description: 'Watch past sermons and special content on our YouTube channel.'
  },
  {
    name: 'TikTok',
    href: 'https://vm.tiktok.com/ZMH7SM1om7eL5-0wh3c/',
    icon: FaTiktok,
    color: 'bg-black hover:bg-gray-800',
    description: 'Follow us on TikTok for short, inspiring messages and clips.'
  },
];

export function SocialsModal({ open, onOpenChange }: SocialsModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md bg-slate-900/80 backdrop-blur-lg border-primary/50 text-white">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-center">Watch Live</DialogTitle>
          <DialogDescription className="text-center text-slate-300">
            Join our services live on your favorite platform.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          {socialLinks.map((social) => {
            const Icon = social.icon;
            return (
              <Link href={social.href} key={social.name} target="_blank" rel="noopener noreferrer" className="group">
                <div className={`flex items-center p-4 rounded-lg transition-all duration-300 ${social.color}`}>
                  <Icon className="h-8 w-8 mr-4" />
                  <div className="flex-grow">
                    <h4 className="font-semibold text-lg">{social.name}</h4>
                    <p className="text-sm text-slate-200 group-hover:text-white transition-colors">{social.description}</p>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
}
