
'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { getImage } from '@/lib/placeholder-images';
import { LATEST_SERMONS, MINISTRIES, ABOUT_US, SERVICE_TIMES } from '@/lib/placeholder-data';
import { FaCross, FaMapMarkerAlt } from 'react-icons/fa';
import { FaArrowRight } from 'react-icons/fa6';
import { FiClock } from 'react-icons/fi';
import { Card, CardContent } from '@/components/ui/card';
import { SermonPlayer } from '@/components/sermon-player';
import { motion } from 'framer-motion';
import { TopicCarousel } from '@/components/topic-carousel';
import { useState, useMemo } from 'react';
import { GivingModal } from '@/components/giving-modal';
import { VolumeX, Volume2 } from 'lucide-react';
import { useMediaQuery } from '@/hooks/use-media-query';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';

type GivingDetails = {
  title: string;
  description: string;
  paybill: string;
  account: string;
};

interface Event {
    id: string;
    title: string;
    date: string;
    time: string;
    location: string;
}

export default function Home() {
  const pastorImage = getImage('pastor');
  const aboutBgImage = getImage('about-bg');
  const aboutBgMobileImage = getImage('about-bg-mobile');
  const churchBuildingImage = getImage('church-building');
  const ministriesBgImage = getImage('ministries-bg-desktop');
  const ministriesBgMobileImage = getImage('ministries-bg-mobile');
  const oracleTvImage = getImage('oracle-tv');
  const topicsBgDesktopImage = getImage('topics-bg-desktop');
  const topicsBgMobileImage = getImage('topics-bg-mobile');
  
  const isDesktop = useMediaQuery('(min-width: 768px)');

  const [givingDetails, setGivingDetails] = useState<GivingDetails | null>(null);
  const [isMuted, setIsMuted] = useState(true);
  
  const firestore = useFirestore();
  const eventsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'events'), orderBy('date', 'asc'));
  }, [firestore]);
  const { data: events, isLoading: isLoadingEvents, error: eventsError } = useCollection<Event>(eventsQuery);

  const generalGiving: GivingDetails = {
    title: 'Partner With Us',
    description: 'Your generous gift helps us continue our mission. Here’s how you can give via M-Pesa.',
    paybill: '843586',
    account: 'MOD',
  };
  
  const oracleTvGiving: GivingDetails = {
    title: 'Support Oracle TV',
    description: 'Your support helps us produce high-quality content and expand our reach. Here’s how you can give via M-Pesa.',
    paybill: '171133',
    account: 'ORACLE TV',
  };

  const fadeIn = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.8,
        ease: 'easeOut',
      },
    },
  };

  const bounce = {
    hidden: { opacity: 0, scale: 0.8, y: 50 },
    visible: {
      opacity: 1,
      scale: 1,
      y: 0,
      transition: {
        type: 'spring',
        damping: 15,
        stiffness: 100,
        duration: 0.5,
      },
    },
  };

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
      },
    },
  };
  
  const videoUrl = useMemo(() => {
    const desktopVideo = `https://www.youtube.com/embed/ays-HlUxAs8?autoplay=1&mute=${isMuted ? 1 : 0}&loop=1&playlist=ays-HlUxAs8&controls=0&showinfo=0&modestbranding=1`;
    const mobileVideo = `https://www.youtube.com/embed/ZrQ-Blqloac?autoplay=1&mute=${isMuted ? 1 : 0}&loop=1&playlist=ZrQ-Blqloac&controls=0&showinfo=0&modestbranding=1`;
    return isDesktop ? desktopVideo : mobileVideo;
  }, [isMuted, isDesktop]);

  const getMonthAbbreviation = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleString('default', { month: 'short' }).toUpperCase();
    } catch (e) {
      return 'N/A';
    }
  };
  
  const getDay = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.getDate();
    } catch (e) {
      return 'N/A';
    }
  }

  return (
    <>
      <GivingModal 
        open={!!givingDetails} 
        onOpenChange={() => setGivingDetails(null)}
        title={givingDetails?.title || ''}
        description={givingDetails?.description || ''}
        paybill={givingDetails?.paybill || ''}
        account={givingDetails?.account || ''}
      />
      {/* Hero Section */}
      <section id="home" className="hero">
        <div className="video-background">
          <iframe
            key={videoUrl}
            className={isDesktop ? "hidden md:block" : "block md:hidden"}
            src={videoUrl}
            frameBorder="0"
            allow="autoplay; fullscreen; encrypted-media"
            title={`Church Welcome Video ${isDesktop ? 'Desktop' : 'Mobile'}`}
            loading="eager"
          ></iframe>
        </div>
        <div className="content relative z-10 flex flex-col items-center justify-center text-center px-4 text-white h-full">
          <div className="absolute inset-0 bg-black/60" />
          <motion.div
            className="relative z-10"
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
          >
            <motion.h1
              className="text-5xl md:text-7xl font-extrabold leading-tight mb-4 tracking-wide"
              style={{ textShadow: '2px 2px 8px rgba(0,0,0,0.7)' }}
              variants={fadeIn}
            >
              Welcome Home
            </motion.h1>
            <motion.p
              className="text-xl md:text-2xl mb-8 font-light max-w-3xl mx-auto"
              style={{ textShadow: '1px 1px 4px rgba(0,0,0,0.7)' }}
              variants={fadeIn}
            >
              Experience God&apos;s love, find your purpose, and connect with a vibrant community of believers.
            </motion.p>
            <motion.div variants={fadeIn} className="space-y-4 sm:space-y-0 sm:space-x-6">
              <Button asChild size="lg" className="px-10 py-4 h-auto text-lg rounded-full bg-primary text-primary-foreground hover:bg-primary/90 transition-transform hover:scale-105">
                <Link href="#services">Plan Your Visit</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="px-10 py-4 h-auto text-lg rounded-full border-2 border-primary text-primary bg-transparent hover:bg-primary hover:text-primary-foreground transition-transform hover:scale-105">
                 <Link href="https://www.youtube.com/channel/UClJC1T28ehRu4iEOfspIIvQ" target="_blank">Watch Online</Link>
              </Button>
            </motion.div>
          </motion.div>
        </div>
         <button 
            onClick={() => setIsMuted(!isMuted)} 
            className="absolute bottom-6 right-6 z-20 bg-black/30 text-white rounded-full p-2 hover:bg-black/50 transition-colors"
            aria-label={isMuted ? 'Unmute video' : 'Mute video'}
          >
            {isMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
          </button>
      </section>

      {/* About Us Section */}
      <motion.section 
        id="about" 
        className="py-20 md:py-28 relative"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.3 }}
        variants={staggerContainer}
      >
        <Image
          src={aboutBgImage.imageUrl}
          alt={aboutBgImage.description}
          fill
          className="hidden md:block object-cover object-center"
          data-ai-hint={aboutBgImage.imageHint}
          priority
        />
        <Image
          src={aboutBgMobileImage.imageUrl}
          alt={aboutBgMobileImage.description}
          fill
          className="block md:hidden object-cover object-center"
          data-ai-hint={aboutBgMobileImage.imageHint}
          priority
        />
        <div className="absolute inset-0 bg-black/70 z-0" />
        <div
          className="container mx-auto px-6 relative z-10"
        >
          <div className="grid md:grid-cols-2 gap-12 md:gap-16 items-center">
            <motion.div className="order-2 md:order-1 text-white" variants={fadeIn}>
              <h2 className="text-4xl font-extrabold mb-4">{ABOUT_US.title}</h2>
              <p className="text-lg text-gray-200 mb-6">{ABOUT_US.subtitle}</p>
              <p className="text-gray-300 mb-4 leading-relaxed">{ABOUT_US.description}</p>
              <div className="mt-8">
                <h3 className="text-2xl font-bold">{ABOUT_US.pastorName}</h3>
                <p className="text-gray-400">{ABOUT_US.pastorTitle}</p>
              </div>
            </motion.div>
            <motion.div className="order-1 md:order-2" variants={bounce}>
              <div className="rounded-xl shadow-2xl overflow-hidden aspect-[3/4] relative">
                <Image
                  src={pastorImage.imageUrl}
                  alt={pastorImage.description}
                  fill
                  className="object-cover object-top"
                  data-ai-hint={pastorImage.imageHint}
                  sizes="(max-width: 768px) 100vw, 50vw"
                  loading="lazy"
                />
              </div>
            </motion.div>
          </div>
        </div>
      </motion.section>

      {/* Service Times & Location */}
      <motion.section 
        id="services" 
        className="py-20 md:py-28 bg-white text-gray-800"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.3 }}
        variants={staggerContainer}
      >
        <div
          className="container mx-auto px-6 text-center relative z-10"
        >
          <motion.h2 variants={fadeIn} className="text-4xl font-extrabold text-gray-900 mb-4">Join Us This Sunday</motion.h2>
          <motion.p variants={fadeIn} className="text-lg text-gray-600 max-w-3xl mx-auto mb-12">
            We can&apos;t wait to meet you. Our services are filled with passionate worship, inspiring messages, and a welcoming atmosphere for the whole family.
          </motion.p>
          <div className="grid md:grid-cols-2 gap-10 items-center">
            <motion.div variants={bounce} className="text-left bg-gray-100 p-8 rounded-xl shadow-lg">
              <h3 className="text-3xl font-bold mb-6 text-gray-900">Service Times</h3>
              <div className="divide-y divide-gray-300">
                {SERVICE_TIMES.map((service) => (
                  <div key={service.name} className="py-4">
                    <p className="text-xl font-semibold text-primary">{service.name}</p>
                    <p className="text-gray-700 text-lg">{service.time}</p>
                  </div>
                ))}
              </div>
              <div className="mt-6">
                <h3 className="text-2xl font-bold mb-2 text-gray-900">Location</h3>
                <a href="https://www.google.com/maps/place/Mountain+of+Deliverance+Church/@-0.2917997,36.1641031,17z/data=!4m6!3m5!1s0x18298dc3a704e6c7:0x39a3e36e4f3c7136!8m2!3d-0.2918051!4d36.166678!16s%2Fg%2F11vsn71q42?entry=ttu" target="_blank" rel="noopener noreferrer" className="text-gray-700 text-lg flex items-center hover:text-primary transition">
                  <FaMapMarkerAlt className="mr-2 text-yellow-500" />
                  Nakuru Nairobi Highway opposite Blankets Free Area
                </a>
              </div>
            </motion.div>
            <motion.div variants={bounce} className="h-96 md:h-full rounded-xl shadow-lg overflow-hidden relative">
                <Image
                  src={churchBuildingImage.imageUrl}
                  alt={churchBuildingImage.description}
                  fill
                  className="object-cover"
                  data-ai-hint={churchBuildingImage.imageHint}
                  sizes="(max-width: 768px) 100vw, 50vw"
                  loading="lazy"
                />
            </motion.div>
          </div>
        </div>
      </motion.section>

      {/* Ministries Section */}
      <motion.section 
        id="ministries" 
        className="py-20 md:py-28 relative"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        variants={staggerContainer}
      >
        <Image
          src={ministriesBgImage.imageUrl}
          alt={ministriesBgImage.description}
          fill
          className="hidden md:block object-cover object-center"
          data-ai-hint={ministriesBgImage.imageHint}
          loading="lazy"
        />
        <Image
          src={ministriesBgMobileImage.imageUrl}
          alt={ministriesBgMobileImage.description}
          fill
          className="block md:hidden object-cover object-center"
          data-ai-hint={ministriesBgMobileImage.imageHint}
          loading="lazy"
        />
        <div className="absolute inset-0 bg-black/80 z-0" />
        <div className="container mx-auto px-6 relative z-10">
          <motion.div
            className="text-center mb-12"
            variants={fadeIn}
          >
            <h2 className="text-4xl font-extrabold text-white">Find Your Place</h2>
            <p className="text-lg text-gray-200 max-w-3xl mx-auto">
              We have vibrant ministries for every age and stage of life. Find a community where you can connect, grow, and serve.
            </p>
          </motion.div>
          <motion.div
            className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8"
            variants={staggerContainer}
          >
            {MINISTRIES.map((ministry) => {
              const image = getImage(ministry.imageId);
              return (
                <motion.div key={ministry.id} variants={bounce} className="bg-card/40 dark:bg-card/20 backdrop-blur-sm rounded-xl shadow-lg overflow-hidden transform hover:-translate-y-2 transition-transform duration-300">
                  <div className="relative w-full h-48">
                    <Image
                      src={image.imageUrl}
                      alt={image.description}
                      fill
                      className="object-cover"
                      data-ai-hint={image.imageHint}
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      loading="lazy"
                    />
                  </div>
                  <div className="p-6">
                    <h3 className="text-2xl font-bold mb-2 text-white">{ministry.title}</h3>
                    <p className="text-gray-200 mb-4">{ministry.description}</p>
                    <Link href="#" className="font-semibold text-yellow-400 hover:text-yellow-500 flex items-center">
                      Learn More <FaArrowRight className="ml-1" />
                    </Link>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </motion.section>

      {/* Events Section */}
      <motion.section 
        id="events" 
        className="py-20 md:py-28 bg-white text-gray-800"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        variants={staggerContainer}
      >
        <div className="container mx-auto px-6 relative z-10">
          <motion.div
            className="text-center mb-12"
            variants={fadeIn}
          >
            <h2 className="text-4xl font-extrabold text-gray-900">Upcoming Events</h2>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto">
              There&apos;s always something happening at Mountain of Deliverance. Check out our upcoming events and get involved.
            </p>
          </motion.div>
          <motion.div
            className="max-w-4xl mx-auto"
            variants={staggerContainer}
          >
            {isLoadingEvents && (
              <div className="space-y-6">
                <Skeleton className="h-32 w-full" />
                <Skeleton className="h-32 w-full" />
              </div>
            )}
            {eventsError && (
              <Alert variant="destructive">
                <AlertDescription>{eventsError.message}</AlertDescription>
              </Alert>
            )}
            {events && events.map((event) => (
              <motion.div variants={bounce} key={event.id}>
                <Card className="mb-6 flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-6 bg-gray-50 border-gray-200">
                  <CardContent className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-6 p-6 w-full">
                    <div className="text-center w-24">
                      <p className="text-primary text-2xl font-bold">{getMonthAbbreviation(event.date)}</p>
                      <p className="text-gray-900 text-5xl font-extrabold">{getDay(event.date)}</p>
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
              </motion.div>
            ))}
            {events && events.length === 0 && !isLoadingEvents && (
                 <div className="text-center py-10 border-2 border-dashed rounded-lg">
                    <p className="text-gray-500">No upcoming events at this time. Please check back soon!</p>
                </div>
            )}
          </motion.div>
        </div>
      </motion.section>

      {/* Sermons Section */}
      <motion.section 
        id="sermons" 
        className="py-20 md:py-28 bg-white text-gray-800"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        variants={staggerContainer}
      >
        <div className="container mx-auto px-6 relative z-10">
          <motion.div
            className="text-center mb-12"
            variants={fadeIn}
          >
            <h2 className="text-4xl font-extrabold text-gray-900">Recent Messages</h2>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto">
              Catch up on our latest sermons. Be encouraged and challenged by God&apos;s word anytime, anywhere.
            </p>
          </motion.div>
          <motion.div
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-8"
            variants={staggerContainer}
          >
            {LATEST_SERMONS.map((sermon) => (
              <motion.div key={sermon.id} variants={bounce} className="rounded-xl shadow-lg overflow-hidden bg-gray-50 border border-gray-200">
                <SermonPlayer videoUrl={sermon.videoUrl} title={sermon.title} />
                <div className="p-6">
                  <h3 className="text-xl font-bold mb-1 text-gray-900">{sermon.title}</h3>
                  <p className="text-gray-500">{sermon.speaker} | {sermon.date}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
          <motion.div
            className="text-center mt-12"
            variants={fadeIn}
          >
             <Button asChild size="lg" className="px-10 py-4 h-auto text-lg rounded-full bg-primary text-primary-foreground hover:bg-primary/90">
                <Link href="https://www.youtube.com/channel/UClJC1T28ehRu4iEOfspIIvQ" target="_blank">View All Sermons</Link>
            </Button>
          </motion.div>
        </div>
      </motion.section>

      {/* Content by Topic Section */}
      <motion.section 
        id="topics" 
        className="py-20 md:py-28 relative"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        variants={staggerContainer}
      >
        <Image
          src={topicsBgDesktopImage.imageUrl}
          alt={topicsBgDesktopImage.description}
          fill
          className="hidden md:block object-cover object-center"
          data-ai-hint={topicsBgDesktopImage.imageHint}
          loading="lazy"
        />
        <Image
          src={topicsBgMobileImage.imageUrl}
          alt={topicsBgMobileImage.description}
          fill
          className="block md:hidden object-cover object-center"
          data-ai-hint={topicsBgMobileImage.imageHint}
          loading="lazy"
        />
        <div className="absolute inset-0 bg-black/80 z-0" />
        <div className="container mx-auto px-6 relative z-10">
          <motion.div
            className="text-center mb-12"
            variants={fadeIn}
          >
            <h2 className="text-4xl font-extrabold text-white">Content By Topic</h2>
            <p className="text-lg text-gray-200 max-w-3xl mx-auto">
              Find biblical wisdom and practical guidance on topics that matter to you.
            </p>
          </motion.div>
          <TopicCarousel />
        </div>
      </motion.section>

       {/* Oracle TV Section */}
       <motion.section 
        id="oracle-tv" 
        className="py-20 md:py-28 bg-white text-gray-800"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.3 }}
        variants={staggerContainer}
      >
        <div
          className="container mx-auto px-6"
        >
          <div className="grid md:grid-cols-2 gap-12 md:gap-16 items-center">
            <motion.div variants={bounce} className="h-96 md:h-[500px] rounded-xl shadow-lg overflow-hidden relative">
              <Image
                src={oracleTvImage.imageUrl}
                alt={oracleTvImage.description}
                fill
                className="object-cover"
                data-ai-hint={oracleTvImage.imageHint}
                sizes="(max-width: 768px) 100vw, 50vw"
                loading="lazy"
              />
            </motion.div>
            <motion.div variants={fadeIn} className="text-left">
              <h2 className="text-4xl font-extrabold text-gray-900 mb-4">Broadcasting Hope: Oracle TV</h2>
              <p className="text-lg text-gray-600 mb-6 leading-relaxed">
                Oracle TV is our media ministry dedicated to spreading the gospel beyond our church walls. Through television broadcasts and online streaming, we are reaching thousands of homes across the nation with powerful messages of hope, faith, and deliverance. It's a vital tool for discipleship and evangelism in the digital age.
              </p>
              <p className="text-lg text-gray-600 mb-8 leading-relaxed">
                Your support can help us continue this vital work. By giving to Oracle TV, you partner with us to produce high-quality content, cover airtime costs, and expand our reach to touch even more lives with the love of Christ.
              </p>
              <Button size="lg" className="px-10 py-4 h-auto text-lg rounded-full bg-primary text-primary-foreground hover:bg-primary/90 transition-transform hover:scale-105" onClick={() => setGivingDetails(oracleTvGiving)}>
                Support Oracle TV
              </Button>
            </motion.div>
          </div>
        </div>
      </motion.section>

      {/* Giving Section */}
      <motion.section 
        id="giving" 
        className="py-20 md:py-28 bg-white text-gray-800"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.3 }}
        variants={staggerContainer}
      >
        <div
          className="container mx-auto px-6 text-center"
        >
          <motion.h2 variants={fadeIn} className="text-4xl font-extrabold text-gray-900 mb-4">Partner With Us</motion.h2>
          <motion.p variants={fadeIn} className="text-lg text-gray-600 max-w-3xl mx-auto mb-10">
            Your generosity enables us to fulfill our mission of reaching our city and beyond with the love of Christ. Thank you for your faithful giving.
          </motion.p>
          <motion.div variants={fadeIn}>
            <Button size="lg" className="px-12 py-5 h-auto text-xl font-bold rounded-full bg-primary text-primary-foreground hover:bg-primary/90 transition-transform hover:scale-105" onClick={() => setGivingDetails(generalGiving)}>
              Give Securely Online
            </Button>
          </motion.div>
        </div>
      </motion.section>
    </>
  );
}

    