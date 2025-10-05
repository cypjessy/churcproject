
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Heart, Eye, Users, Clock, MapPin, PlayCircle } from "lucide-react";
import { ContactForm } from "@/components/contact-form";

export default function Home() {
  return (
    <>
      {/* Hero Section */}
      <section id="home" className="relative h-screen flex items-center justify-center text-white text-center pt-16">
         <Image
          src="https://picsum.photos/seed/church-community/1920/1080"
          alt="Church Community"
          fill
          className="object-cover"
          data-ai-hint="church community"
          priority
        />
        <div className="absolute inset-0 bg-black/50" />
        <div className="relative z-1 container mx-auto px-6">
            <h1 className="text-4xl md:text-6xl font-bold mb-4 leading-tight">Welcome Home: Faith, Hope & Community</h1>
            <p className="text-lg md:text-xl mb-8 max-w-3xl mx-auto">Join us this Sunday to experience uplifting worship and an inspiring message. We can't wait to meet you!</p>
            <div className="flex flex-col sm:flex-row justify-center items-center space-y-4 sm:space-y-0 sm:space-x-4">
                 <Button asChild size="lg" className="bg-white text-indigo-600 hover:bg-gray-200">
                    <Link href="#contact">Plan Your Visit</Link>
                 </Button>
                 <Button asChild size="lg" variant="outline" className="border-2 border-white text-white hover:bg-white hover:text-indigo-600">
                    <Link href="#sermons">Watch Online</Link>
                 </Button>
            </div>
        </div>
      </section>

      <main>
          {/* About Us Section */}
          <section id="about" className="py-20 bg-white">
              <div className="container mx-auto px-6 text-center">
                  <h2 className="text-3xl font-bold mb-2">A Place to Belong</h2>
                  <p className="text-indigo-500 mb-8">Loving God, Loving People, Making a Difference.</p>
                  <div className="grid md:grid-cols-3 gap-12 text-left">
                      <div className="bg-gray-50 p-8 rounded-lg shadow-sm">
                          <div className="flex items-center justify-center bg-indigo-100 rounded-full w-16 h-16 mx-auto mb-6">
                              <Heart className="w-8 h-8 text-indigo-600" />
                          </div>
                          <h3 className="text-xl font-bold mb-4 text-center">Our Mission</h3>
                          <p className="text-gray-600">To create a welcoming community where people can experience God's love, grow in their faith, and be equipped to share that love with the world.</p>
                      </div>
                      <div className="bg-gray-50 p-8 rounded-lg shadow-sm">
                          <div className="flex items-center justify-center bg-indigo-100 rounded-full w-16 h-16 mx-auto mb-6">
                              <Eye className="w-8 h-8 text-indigo-600" />
                          </div>
                          <h3 className="text-xl font-bold mb-4 text-center">Our Vision</h3>
                          <p className="text-gray-600">To be a beacon of hope and a center for spiritual growth in Nakuru, impacting our community and beyond with the message of Jesus Christ.</p>
                      </div>
                      <div className="bg-gray-50 p-8 rounded-lg shadow-sm">
                          <div className="flex items-center justify-center bg-indigo-100 rounded-full w-16 h-16 mx-auto mb-6">
                               <Users className="w-8 h-8 text-indigo-600" />
                          </div>
                          <h3 className="text-xl font-bold mb-4 text-center">What to Expect</h3>
                          <p className="text-gray-600">Expect a warm welcome, contemporary worship music, practical biblical teaching, and a friendly atmosphere for you and your family.</p>
                      </div>
                  </div>
              </div>
          </section>

          {/* Upcoming Events Section */}
          <section id="events" className="py-20">
              <div className="container mx-auto px-6">
                  <h2 className="text-3xl font-bold text-center mb-12">Upcoming Events</h2>
                  <div className="space-y-8 max-w-4xl mx-auto">
                      {/* Event Item */}
                      <div className="md:flex bg-white rounded-lg shadow-md overflow-hidden">
                          <div className="md:w-1/3 relative">
                              <Image src="https://picsum.photos/seed/youth-night/600/400" alt="Youth Night" fill className="object-cover" data-ai-hint="youth event" />
                          </div>
                          <div className="p-6 md:w-2/3">
                              <p className="text-sm text-indigo-600 font-semibold">October 10, 2025 @ 6:30 PM</p>
                              <h3 className="text-2xl font-bold mt-2 mb-3">Youth Night</h3>
                              <p className="text-gray-600 mb-4">A fun night for teens with games, worship, and a relevant message. Dinner is provided!</p>
                              <Link href="#" className="text-indigo-600 font-semibold hover:underline">Learn More &rarr;</Link>
                          </div>
                      </div>
                      {/* Event Item */}
                      <div className="md:flex bg-white rounded-lg shadow-md overflow-hidden">
                           <div className="md:w-1/3 relative">
                              <Image src="https://picsum.photos/seed/community-service/600/400" alt="Community Service" fill className="object-cover" data-ai-hint="volunteers working" />
                          </div>
                          <div className="p-6 md:w-2/3">
                              <p className="text-sm text-indigo-600 font-semibold">October 18, 2025 @ 9:00 AM</p>
                              <h3 className="text-2xl font-bold mt-2 mb-3">Community Service Day</h3>
                              <p className="text-gray-600 mb-4">Join us as we serve our local community in Nakuru. We will be partnering with local organizations to make a difference.</p>
                              <Link href="#" className="text-indigo-600 font-semibold hover:underline">Sign Up to Volunteer &rarr;</Link>
                          </div>
                      </div>
                       {/* Event Item */}
                      <div className="md:flex bg-white rounded-lg shadow-md overflow-hidden">
                           <div className="md:w-1/3 relative">
                              <Image src="https://picsum.photos/seed/worship-night/600/400" alt="Worship Night" fill className="object-cover" data-ai-hint="worship concert" />
                          </div>
                          <div className="p-6 md:w-2/3">
                              <p className="text-sm text-indigo-600 font-semibold">October 24, 2025 @ 7:00 PM</p>
                              <h3 className="text-2xl font-bold mt-2 mb-3">Night of Worship</h3>
                              <p className="text-gray-600 mb-4">An extended evening of worship, prayer, and reflection. All are welcome to join us for this special time in God's presence.</p>
                              <Link href="#" className="text-indigo-600 font-semibold hover:underline">Get Details &rarr;</Link>
                          </div>
                      </div>
                  </div>
              </div>
          </section>

          {/* Sermons Section */}
          <section id="sermons" className="py-20 bg-white">
              <div className="container mx-auto px-6">
                  <h2 className="text-3xl font-bold text-center mb-12">Recent Sermons</h2>
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                      {/* Sermon Card */}
                      <div className="bg-gray-50 rounded-lg overflow-hidden shadow-sm">
                          <div className="w-full h-48 relative">
                            <Image src="https://picsum.photos/seed/sermon1/600/400" className="object-cover" fill alt="Sermon thumbnail" data-ai-hint="abstract cross" />
                          </div>
                          <div className="p-6">
                              <p className="text-sm text-gray-500 mb-1">October 5, 2025</p>
                              <h3 className="text-xl font-bold mb-2">The Power of Forgiveness</h3>
                              <p className="text-gray-600 mb-4">Pastor John Doe</p>
                              <Link href="#" className="inline-flex items-center text-indigo-600 font-semibold hover:underline">
                                  <PlayCircle className="w-5 h-5 mr-2" />
                                  Watch Now
                              </Link>
                          </div>
                      </div>
                      {/* Sermon Card */}
                      <div className="bg-gray-50 rounded-lg overflow-hidden shadow-sm">
                           <div className="w-full h-48 relative">
                             <Image src="https://picsum.photos/seed/sermon2/600/400" className="object-cover" fill alt="Sermon thumbnail" data-ai-hint="open bible" />
                           </div>
                          <div className="p-6">
                               <p className="text-sm text-gray-500 mb-1">September 28, 2025</p>
                              <h3 className="text-xl font-bold mb-2">Living a Life of Purpose</h3>
                              <p className="text-gray-600 mb-4">Pastor Jane Smith</p>
                               <Link href="#" className="inline-flex items-center text-indigo-600 font-semibold hover:underline">
                                  <PlayCircle className="w-5 h-5 mr-2" />
                                  Watch Now
                              </Link>
                          </div>
                      </div>
                      {/* Sermon Card */}
                      <div className="bg-gray-50 rounded-lg overflow-hidden shadow-sm">
                          <div className="w-full h-48 relative">
                            <Image src="https://picsum.photos/seed/sermon3/600/400" className="object-cover" fill alt="Sermon thumbnail" data-ai-hint="stormy sky" />
                          </div>
                          <div className="p-6">
                              <p className="text-sm text-gray-500 mb-1">September 21, 2025</p>
                              <h3 className="text-xl font-bold mb-2">Faith Over Fear</h3>
                              <p className="text-gray-600 mb-4">Pastor John Doe</p>
                              <Link href="#" className="inline-flex items-center text-indigo-600 font-semibold hover:underline">
                                  <PlayCircle className="w-5 h-5 mr-2" />
                                  Watch Now
                              </Link>
                          </div>
                      </div>
                  </div>
                  <div className="text-center mt-12">
                       <Button asChild>
                        <Link href="#">View All Sermons</Link>
                       </Button>
                  </div>
              </div>
          </section>

          {/* Giving Section */}
          <section id="giving" className="py-20 bg-indigo-700 text-white">
              <div className="container mx-auto px-6 text-center">
                   <h2 className="text-3xl font-bold mb-4">Partner With Us</h2>
                   <p className="text-indigo-200 max-w-2xl mx-auto mb-8">Your generosity helps us continue our mission of reaching people with the love of Christ. Thank you for your faithful support.</p>
                    <Button asChild size="lg" className="bg-white text-indigo-700 hover:bg-gray-200">
                        <Link href="#">Give Online</Link>
                    </Button>
              </div>
          </section>


          {/* Contact & Visit Section */}
          <section id="contact" className="py-20 bg-gray-100">
              <div className="container mx-auto px-6">
                  <h2 className="text-3xl font-bold text-center mb-12">Come and Worship With Us</h2>
                  <div className="grid lg:grid-cols-2 gap-12 items-start">
                      {/* Info */}
                      <div className="bg-white p-8 rounded-lg shadow-md">
                          <h3 className="text-2xl font-bold mb-6">Service Times & Location</h3>
                          <div className="flex items-start mb-6">
                              <Clock className="w-6 h-6 text-indigo-600 mr-4 mt-1 shrink-0" />
                              <div>
                                  <h4 className="font-bold">Sunday Service</h4>
                                  <p className="text-gray-600">10:00 AM</p>
                              </div>
                          </div>
                          <div className="flex items-start mb-6">
                              <MapPin className="w-6 h-6 text-indigo-600 mr-4 mt-1 shrink-0" />
                              <div>
                                  <h4 className="font-bold">Our Address</h4>
                                  <p className="text-gray-600">123 Temple Road</p>
                                  <p className="text-gray-600">Nakuru, Kenya</p>
                              </div>
                          </div>
                          <div className="mt-6 relative h-64">
                              <Image src="https://picsum.photos/seed/map/600/400" alt="Map to church" className="rounded-lg object-cover" fill data-ai-hint="map Nakuru" />
                          </div>
                      </div>

                      {/* Contact Form */}
                      <div className="bg-white p-8 rounded-lg shadow-md">
                          <h3 className="text-2xl font-bold mb-6">Get In Touch</h3>
                          <ContactForm />
                      </div>
                  </div>
              </div>
          </section>
      </main>
    </>
  );
}
