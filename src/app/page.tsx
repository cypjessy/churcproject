
import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { PlaceHolderImages, getImage } from '@/lib/placeholder-images';
import { LATEST_SERMONS, MINISTRIES, EVENTS, NAV_LINKS, ABOUT_US, SERVICE_TIMES } from '@/lib/placeholder-data';
import { FaCross, FaMapMarkerAlt, FaPhone, FaEnvelope, FaFacebookSquare, FaInstagramSquare, FaYoutubeSquare, FaTwitterSquare } from 'react-icons/fa';
import { FaArrowRight } from 'react-icons/fa6';
import { FiClock } from 'react-icons/fi';
import { Card, CardContent } from '@/components/ui/card';

export default function Home() {
  const pastorImage = getImage('pastor');

  return (
    <>
      {/* Hero Section */}
      <section id="home" className="relative h-screen flex items-center justify-center text-white overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
          {/* Desktop Video */}
          <iframe
            className="absolute top-1/2 left-1/2 w-full h-full min-w-full min-h-full -translate-x-1/2 -translate-y-1/2 object-cover hidden md:block"
            src="https://www.youtube.com/embed/ays-HlUxAs8?autoplay=1&loop=1&playlist=ays-HlUxAs8&controls=0&showinfo=0&mute=1&iv_load_policy=3&modestbranding=1"
            title="YouTube video player"
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          ></iframe>
          {/* Mobile Video */}
          <iframe
            className="absolute top-1/2 left-1/2 w-full h-full min-w-full min-h-full -translate-x-1/2 -translate-y-1/2 object-cover block md:hidden"
            src="https://www.youtube.com/embed/doEBv-wgSQs?autoplay=1&loop=1&playlist=doEBv-wgSQs&controls=0&showinfo=0&mute=1&iv_load_policy=3&modestbranding=1"
            title="YouTube video player"
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          ></iframe>
        </div>
        <div className="absolute inset-0 bg-black/60" />
        <div className="relative z-10 text-center px-4">
          <h1
            className="text-5xl md:text-7xl font-extrabold leading-tight mb-4 tracking-wide"
            style={{ textShadow: '2px 2px 8px rgba(0,0,0,0.7)' }}
          >
            Welcome Home
          </h1>
          <p
            className="text-xl md:text-2xl mb-8 font-light max-w-3xl mx-auto"
            style={{ textShadow: '1px 1px 4px rgba(0,0,0,0.7)' }}
          >
            Experience God&apos;s love, find your purpose, and connect with a vibrant community of believers.
          </p>
          <div className="space-y-4 sm:space-y-0 sm:space-x-6">
            <Button asChild size="lg" className="px-10 py-4 h-auto text-lg rounded-full bg-primary text-primary-foreground hover:bg-primary/90 transition-transform hover:scale-105">
              <Link href="#services">Plan Your Visit</Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="px-10 py-4 h-auto text-lg rounded-full border-2 border-primary text-primary bg-transparent hover:bg-primary hover:text-primary-foreground transition-transform hover:scale-105">
               <Link href="https://www.youtube.com/channel/UClJC1T28ehRu4iEOfspIIvQ" target="_blank">Watch Online</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* About Us Section */}
      <section id="about" className="py-20 md:py-28 bg-white">
        <div className="container mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-12 md:gap-16 items-center">
            <div className="order-2 md:order-1">
              <h2 className="text-4xl font-extrabold text-gray-900 mb-4">{ABOUT_US.title}</h2>
              <p className="text-lg text-gray-700 mb-6">{ABOUT_US.subtitle}</p>
              <p className="text-gray-600 mb-4 leading-relaxed">{ABOUT_US.description}</p>
              <div className="mt-8">
                <h3 className="text-2xl font-bold text-gray-900">{ABOUT_US.pastorName}</h3>
                <p className="text-gray-500">{ABOUT_US.pastorTitle}</p>
              </div>
            </div>
            <div className="order-1 md:order-2">
              <div className="rounded-xl shadow-2xl overflow-hidden aspect-[3/4] relative">
                <Image
                  src={pastorImage.imageUrl}
                  alt={pastorImage.description}
                  fill
                  className="object-cover object-top"
                  data-ai-hint={pastorImage.imageHint}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Service Times & Location */}
      <section id="services" className="py-20 md:py-28 bg-gray-100">
        <div className="container mx-auto px-6 text-center">
          <h2 className="text-4xl font-extrabold text-gray-900 mb-4">Join Us This Sunday</h2>
          <p className="text-lg text-gray-700 max-w-3xl mx-auto mb-12">
            We can&apos;t wait to meet you. Our services are filled with passionate worship, inspiring messages, and a welcoming atmosphere for the whole family.
          </p>
          <div className="grid md:grid-cols-2 gap-10 items-center">
            <div className="text-left bg-white p-8 rounded-xl shadow-lg">
              <h3 className="text-3xl font-bold mb-6 text-gray-900">Service Times</h3>
              <div className="divide-y divide-gray-200">
                {SERVICE_TIMES.map((service) => (
                  <div key={service.name} className="py-4">
                    <p className="text-xl font-semibold text-yellow-700">{service.name}</p>
                    <p className="text-gray-600 text-lg">{service.time}</p>
                  </div>
                ))}
              </div>
              <div className="mt-6">
                <h3 className="text-2xl font-bold mb-2 text-gray-900">Location</h3>
                <a href="https://www.google.com/maps/place/Mountain+of+Deliverance+Church/@-0.2917997,36.1641031,17z/data=!4m6!3m5!1s0x18298dc3a704e6c7:0x39a3e36e4f3c7136!8m2!3d-0.2918051!4d36.166678!16s%2Fg%2F11vsn71q42?entry=ttu" target="_blank" rel="noopener noreferrer" className="text-gray-600 text-lg flex items-center hover:text-yellow-600 transition">
                  <FaMapMarkerAlt className="mr-2 text-yellow-600" />
                  P458+6MQ, Old Nairobi Rd, Nakuru
                </a>
              </div>
            </div>
            <div className="h-96 md:h-full rounded-xl shadow-lg overflow-hidden">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3989.824248849972!2d36.16410311539263!3d-0.2917997000000017!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x18298dc3a704e6c7%3A0x39a3e36e4f3c7136!2sMountain%20of%20Deliverance%20Church!5e0!3m2!1sen!2ske!4v1628263443372!5m2!1sen!2ske"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              ></iframe>
            </div>
          </div>
        </div>
      </section>

      {/* Ministries Section */}
      <section id="ministries" className="py-20 md:py-28 bg-white">
        <div className="container mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-extrabold text-gray-900">Find Your Place</h2>
            <p className="text-lg text-gray-700 max-w-3xl mx-auto">
              We have vibrant ministries for every age and stage of life. Find a community where you can connect, grow, and serve.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {MINISTRIES.map((ministry) => {
              const image = getImage(ministry.imageId);
              return (
                <div key={ministry.id} className="bg-gray-50 rounded-xl shadow-lg overflow-hidden transform hover:-translate-y-2 transition-transform duration-300">
                  <div className="relative w-full h-48">
                    <Image
                      src={image.imageUrl}
                      alt={image.description}
                      fill
                      className="object-cover"
                      data-ai-hint={image.imageHint}
                    />
                  </div>
                  <div className="p-6">
                    <h3 className="text-2xl font-bold mb-2 text-gray-900">{ministry.title}</h3>
                    <p className="text-gray-600 mb-4">{ministry.description}</p>
                    <Link href="#" className="font-semibold text-yellow-600 hover:text-yellow-700 flex items-center">
                      Learn More <FaArrowRight className="ml-1" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Events Section */}
      <section id="events" className="py-20 md:py-28 bg-gray-100">
        <div className="container mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-extrabold text-gray-900">Upcoming Events</h2>
            <p className="text-lg text-gray-700 max-w-3xl mx-auto">
              There&apos;s always something happening at Mountain of Deliverance. Check out our upcoming events and get involved.
            </p>
          </div>
          <div className="max-w-4xl mx-auto">
            {EVENTS.map((event) => (
              <Card key={event.id} className="mb-6 flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-6">
                <CardContent className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-6 p-6 w-full">
                  <div className="text-center w-24">
                    <p className="text-yellow-600 text-2xl font-bold">{event.month}</p>
                    <p className="text-gray-900 text-5xl font-extrabold">{event.day}</p>
                  </div>
                  <div className="text-center sm:text-left flex-grow">
                    <h3 className="text-2xl font-bold text-gray-900">{event.title}</h3>
                    <p className="text-gray-600 flex items-center justify-center sm:justify-start">
                      <FiClock className="mr-2" />
                      {event.time}
                    </p>
                    <p className="text-gray-600 flex items-center justify-center sm:justify-start">
                      <FaMapMarkerAlt className="mr-2" />
                      {event.location}
                    </p>
                  </div>
                  <div>
                    <Button asChild className="rounded-full font-semibold bg-primary text-primary-foreground hover:bg-primary/90">
                      <Link href="#">Details</Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Sermons Section */}
      <section id="sermons" className="py-20 md:py-28 bg-white">
        <div className="container mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-extrabold text-gray-900">Recent Messages</h2>
            <p className="text-lg text-gray-700 max-w-3xl mx-auto">
              Catch up on our latest sermons. Be encouraged and challenged by God&apos;s word anytime, anywhere.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {LATEST_SERMONS.map((sermon) => (
              <div key={sermon.id} className="rounded-xl shadow-lg overflow-hidden">
                <div className="aspect-w-16 aspect-h-9">
                  <iframe
                    src={sermon.videoUrl}
                    title={sermon.title}
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="w-full h-full"
                  ></iframe>
                </div>
                <div className="p-6 bg-gray-50">
                  <h3 className="text-xl font-bold mb-1 text-gray-900">{sermon.title}</h3>
                  <p className="text-gray-500">{sermon.speaker} | {sermon.date}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="text-center mt-12">
             <Button asChild size="lg" className="px-10 py-4 h-auto text-lg rounded-full bg-primary text-primary-foreground hover:bg-primary/90">
                <Link href="#">View All Sermons</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Giving Section */}
      <section id="giving" className="py-20 md:py-28 bg-gray-800 text-white">
        <div className="container mx-auto px-6 text-center">
          <h2 className="text-4xl font-extrabold mb-4">Partner With Us</h2>
          <p className="text-lg text-gray-300 max-w-3xl mx-auto mb-10">
            Your generosity enables us to fulfill our mission of reaching our city and beyond with the love of Christ. Thank you for your faithful giving.
          </p>
          <Button asChild size="lg" className="px-12 py-5 h-auto text-xl font-bold rounded-full bg-primary text-primary-foreground hover:bg-primary/90 transition-transform hover:scale-105">
            <Link href="#">Give Securely Online</Link>
          </Button>
        </div>
      </section>
    </>
  );
}
