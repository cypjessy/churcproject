import { topicDiscussionGeneration } from "@/ai/flows/topic-discussion-generation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";

export default async function ProductivityPage() {
  const content = await topicDiscussionGeneration({ topic: 'The Idol of Productivity' });

  return (
    <div className="max-w-7xl mx-auto px-4">
      <section className="bg-secondary py-16 md:py-24">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h1 className="font-headline text-4xl md:text-6xl font-bold">{content.title}</h1>
          <p className="mt-4 text-lg text-muted-foreground">
            {content.introduction}
          </p>
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="max-w-4xl mx-auto px-4 space-y-12">
          {content.sections.map((section, index) => (
            <div key={index}>
              <h2 className="font-headline text-3xl font-bold mb-4">{section.title}</h2>
              <div className="prose prose-lg max-w-none text-muted-foreground" dangerouslySetInnerHTML={{ __html: section.content.replace(/\n/g, '<br />') }} />
            </div>
          ))}
        </div>
      </section>

      <section className="py-16 md:py-24 bg-secondary">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="font-headline text-3xl font-bold text-center mb-12">Practical Steps Forward</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {content.suggestions.map((suggestion, index) => (
               <Card key={index} className="bg-background">
                 <CardHeader>
                   <CardTitle className="font-headline text-xl">{suggestion.title}</CardTitle>
                 </CardHeader>
                 <CardContent>
                   <p className="text-muted-foreground">{suggestion.content}</p>
                 </CardContent>
               </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24 text-center">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="font-headline text-3xl font-bold">You Are Not Alone</h2>
          <p className="mt-4 max-w-2xl mx-auto text-muted-foreground">
            If you are struggling, please reach out. We have ministries and resources that can help.
          </p>
          <Button asChild size="lg" className="mt-8">
            <Link href="/contact">
              Get Help
            </Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
