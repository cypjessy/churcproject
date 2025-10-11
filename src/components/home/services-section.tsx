'use client';

import Image from 'next/image';
import Link from 'next/link';
import { FaMapMarkerAlt } from 'react-icons/fa';
import { SERVICE_TIMES } from '@/lib/placeholder-data';
import { getImage } from '@/lib/placeholder-images';
import { Calendar, Clock, Sparkles, Tv, Wind } from 'lucide-react';
import { Button } from '../ui/button';

export function ServicesSection() {
    const churchBuildingImage = getImage('church-building');

    const getIconForDay = (day: string) => {
        switch (day.toLowerCase()) {
            case 'sunday':
                return <Calendar className="h-6 w-6 text-primary" />;
            case 'monday':
                return <Sparkles className="h-6 w-6 text-primary" />;
            case 'tuesday':
                return <Wind className="h-6 w-6 text-primary" />;
            case 'wednesday':
                return <Clock className="h-6 w-6 text-primary" />;
            case 'shows':
                 return <Tv className="h-6 w-6 text-primary" />;
            default:
                return <Calendar className="h-6 w-6 text-primary" />;
        }
    };
    
    // Group services by day
    const groupedServices = SERVICE_TIMES.reduce((acc, service) => {
        const day = service.name.split(' ')[0];
        if (!acc[day]) {
            acc[day] = [];
        }
        acc[day].push(service);
        return acc;
    }, {} as Record<string, typeof SERVICE_TIMES>);


    return (
        <section 
            id="services" 
            className="py-20 md:py-28 relative text-white overflow-hidden"
        >
            <Image
                src={churchBuildingImage.imageUrl}
                alt={churchBuildingImage.description}
                fill
                className="object-cover"
                data-ai-hint={churchBuildingImage.imageHint}
                sizes="100vw"
                placeholder="blur"
                blurDataURL="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAQAAAACCAYAAAB/8+uOAAAACXBIWXMAAAsTAAALEwEAmpwYAAAAIklEQVR4nGO49/v3////z4ADgASb+/v3gUhiY2PjPz8/AABA8gQyDB02kwAAAABJRU5ErkJggg=="
            />
            <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm z-0" />
            
            <div
                className="container mx-auto px-6 text-center relative z-10"
            >
                <h2 className="text-4xl md:text-5xl font-extrabold text-white mb-4">Join Us This Sunday</h2>
                <p className="text-lg text-gray-300 max-w-3xl mx-auto mb-12">
                    We can&apos;t wait to meet you. Our services are filled with passionate worship, inspiring messages, and a welcoming atmosphere for the whole family.
                </p>

                <div className="max-w-4xl mx-auto bg-slate-900/50 border border-white/10 p-6 md:p-10 rounded-2xl shadow-2xl backdrop-blur-lg">
                    <div className="grid md:grid-cols-2 gap-8">
                       {Object.entries(groupedServices).map(([day, services]) => (
                            <div key={day} className="flex items-start space-x-4 text-left">
                                <div className="mt-1">
                                    {getIconForDay(day)}
                                </div>
                                <div>
                                    <h4 className="text-xl font-bold text-white mb-2">{day}</h4>
                                    <div className="space-y-2">
                                    {services.map((service, index) => (
                                        <div key={index}>
                                            <p className="font-semibold text-gray-200">{service.name.substring(day.length).trim()}</p>
                                            <p className="text-primary font-medium">{service.time}</p>
                                        </div>
                                    ))}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                    
                    <div className="mt-8 pt-8 border-t border-white/10 text-center">
                        <h3 className="text-2xl font-bold mb-4 text-white">Our Location</h3>
                        <Button asChild variant="link" className="text-gray-300 text-lg hover:text-primary transition px-0 h-auto">
                          <Link href="https://www.google.com/maps/place/Mountain+of+Deliverance+Church/@-0.2917997,36.1641031,17z/data=!4m6!3m5!1s0x18298dc3a704e6c7:0x39a3e36e4f3c7136!8m2!3d-0.2918051!4d36.166678!16s%2Fg%2F11vsn71q42?entry=ttu" target="_blank" rel="noopener noreferrer" className="flex items-center">
                            <FaMapMarkerAlt className="mr-2 text-yellow-500 flex-shrink-0" />
                            <span className="break-words whitespace-normal">Nakuru Nairobi Highway opposite Blankets Free Area</span>
                          </Link>
                        </Button>
                    </div>
                </div>
            </div>
      </section>
    );
}
