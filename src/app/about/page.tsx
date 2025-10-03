
import Image from 'next/image';
import Link from 'next/link';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Button } from '@/components/ui/button';

export default function AboutPage() {
  const aboutImage = PlaceHolderImages.find(img => img.id === 'about-us');

  return (
    <div className="max-w-7xl mx-auto px-4">
      <section className="bg-secondary py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h1 className="font-headline text-4xl md:text-6xl font-bold">About MOUNTAIN OF DELIVERANCE</h1>
          <p className="mt-4 max-w-3xl mx-auto text-lg text-muted-foreground">
            Discover our story, our beliefs, and our commitment to serving God and our community.
          </p>
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              {aboutImage && (
                <Image
                  src={aboutImage.imageUrl}
                  alt={aboutImage.description}
                  width={1200}
                  height={800}
                  className="rounded-lg shadow-lg"
                  data-ai-hint={aboutImage.imageHint}
                />
              )}
            </div>
            <div className="space-y-6">
              <h2 className="font-headline text-3xl font-bold">Our Story</h2>
              <p className="text-muted-foreground">
                MOUNTAIN OF DELIVERANCE was founded by Rev. Francis Oracle with a vision to create a church without walls, a place where anyone, anywhere could experience God's love and find a welcoming community. From our humble beginnings as a small online group, we have grown into a vibrant global family, united by faith and a passion for making a difference.
              </p>
              <p className="text-muted-foreground">
                We believe in the power of technology to connect people and spread the message of the Gospel. Our services, groups, and events are all designed to be accessible and engaging, whether you're joining us from across the street or across the globe.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24 bg-secondary">
        <div className="max-w-7xl mx-auto px-4">
          <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-10">
            <div className="p-8 bg-background rounded-lg shadow-sm">
                <h3 className="font-headline text-2xl font-bold mb-4">Our Mission</h3>
                <p className="text-muted-foreground">
                    To connect people with God, grow in our faith together, and serve the world with love and compassion, creating a sanctuary for all.
                </p>
            </div>
            <div className="p-8 bg-background rounded-lg shadow-sm">
                <h3 className="font-headline text-2xl font-bold mb-4">Our Values</h3>
                 <ul className="list-disc list-inside text-muted-foreground space-y-2">
                    <li><strong>Faith-Centered:</strong> Grounding everything in the teachings of Jesus Christ.</li>
                    <li><strong>Authentic Community:</strong> Building genuine relationships and supporting one another.</li>
                    <li><strong>Generous Living:</strong> Serving others with our time, talents, and resources.</li>
                    <li><strong>Global Reach:</strong> Using technology to share God's love with the world.</li>
                </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24 text-center">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="font-headline text-3xl font-bold">Come as You Are</h2>
          <p className="mt-4 max-w-2xl mx-auto text-muted-foreground">
            We invite you to join one of our services and experience the MOUNTAIN OF DELIVERANCE community for yourself. There's a place for you here.
          </p>
          <Button asChild size="lg" className="mt-8">
            <Link href="https://youtube.com/channel/UC8b3_wPqUnFfyvKFmsm_z9w" target="_blank" rel="noopener noreferrer">
              Find a Service
            </Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
