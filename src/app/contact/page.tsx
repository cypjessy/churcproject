
import Image from "next/image";
import { ContactForm } from "@/components/contact-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Mail, MapPin, Phone, Clock } from "lucide-react";
import { PlaceHolderImages } from "@/lib/placeholder-images";

export default function ContactPage() {
    const mapImage = PlaceHolderImages.find(img => img.id === 'contact-map');
  return (
    <div className="max-w-7xl mx-auto px-4">
      <section className="bg-secondary py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h1 className="font-headline text-4xl md:text-6xl font-bold">Get In Touch</h1>
          <p className="mt-4 max-w-3xl mx-auto text-lg text-muted-foreground">
            We'd love to hear from you. Whether you have a question, a prayer request, or just want to say hello, feel free to reach out.
          </p>
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid md:grid-cols-5 gap-12">
            <div className="md:col-span-2">
                <h2 className="font-headline text-3xl font-bold mb-6">Contact Information</h2>
                <div className="space-y-6">
                    <div className="flex items-start gap-4">
                        <MapPin className="h-6 w-6 text-accent mt-1 shrink-0" />
                        <div>
                            <h3 className="font-semibold">Our Location</h3>
                            <p className="text-muted-foreground">P458+6MQ, Old Nairobi Rd, Nakuru</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-4">
                        <Clock className="h-6 w-6 text-accent mt-1 shrink-0" />
                        <div>
                            <h3 className="font-semibold">Service Times</h3>
                            <p className="text-muted-foreground">Sundays: 9:00 AM & 11:00 AM</p>
                            <p className="text-muted-foreground">Wednesdays: 7:00 PM (Online)</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-4">
                        <Mail className="h-6 w-6 text-accent mt-1 shrink-0" />
                        <div>
                            <h3 className="font-semibold">Email Us</h3>
                            <a href="mailto:contact@mountainofdeliverance.online" className="text-muted-foreground hover:text-primary transition-colors">contact@mountainofdeliverance.online</a>
                        </div>
                    </div>
                     <div className="flex items-start gap-4">
                        <Phone className="h-6 w-6 text-accent mt-1 shrink-0" />
                        <div>
                            <h3 className="font-semibold">Call Us</h3>
                            <p className="text-muted-foreground">(123) 456-7890</p>
                        </div>
                    </div>
                </div>
            </div>
            <div className="md:col-span-3">
              <Card className="p-4 sm:p-8 bg-card/60 dark:bg-card/30 backdrop-blur-lg border">
                <CardHeader>
                  <CardTitle className="font-headline text-2xl">Send us a Message</CardTitle>
                </CardHeader>
                <CardContent>
                  <ContactForm />
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>
      {mapImage && (
        <section className="w-full h-[400px]">
             <Image
                src={mapImage.imageUrl}
                alt={mapImage.description}
                width={1200}
                height={400}
                className="w-full h-full object-cover"
                data-ai-hint={mapImage.imageHint}
             />
        </section>
      )}
    </div>
  );
}
