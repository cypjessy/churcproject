
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import type { FeaturedItem as FeaturedItemType } from "@/lib/types";
import { FEATURED_CONTENT } from "@/lib/placeholder-data";

const FeaturedItem = ({ item, large = false }: { item: FeaturedItemType, large?: boolean }) => {
    const image = PlaceHolderImages.find(img => img.id === item.imageId);
    return (
        <div className={`relative rounded-lg overflow-hidden group h-48 ${large ? 'md:col-span-2 md:row-span-2 md:h-full' : 'md:h-auto'}`}>
            <Link href={item.href} className="absolute inset-0 z-10">
                <span className="sr-only">Read more about {item.title}</span>
            </Link>
            {image && (
                <Image
                    src={image.imageUrl}
                    alt={image.description}
                    fill
                    className="object-cover w-full h-full transition-transform duration-300 ease-in-out group-hover:scale-105"
                    data-ai-hint={image.imageHint}
                />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent"></div>
            <div className="absolute bottom-0 left-0 p-6">
                <h3 className={`font-headline text-white ${large ? 'text-3xl' : 'text-xl'}`}>{item.title}</h3>
                {large && (
                    <Button variant="outline" className="mt-4 bg-transparent text-white border-white hover:bg-white hover:text-black">
                        Read Now
                    </Button>
                )}
            </div>
        </div>
    );
};

export function FeaturedContent() {
    if (!FEATURED_CONTENT || FEATURED_CONTENT.length < 5) {
        return null;
    }

    const [largeItem, ...smallItems] = FEATURED_CONTENT;

    return (
        <section className="py-16 md:py-24 bg-background">
            <div className="max-w-7xl mx-auto px-4">
                <div className="text-center mb-12">
                    <h2 className="font-headline text-4xl md:text-5xl font-bold">Still figuring it out? These may help:</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-4 md:grid-rows-2 gap-6 md:h-[600px]">
                    <FeaturedItem item={largeItem} large={true} />
                    {smallItems.slice(0, 4).map(item => (
                        <FeaturedItem key={item.id} item={item} />
                    ))}
                </div>
                <div className="text-center mt-12">
                    <Button asChild>
                        <Link href="/sermons">
                            Read Now
                        </Link>
                    </Button>
                </div>
            </div>
        </section>
    );
}
