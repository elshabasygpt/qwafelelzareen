import { Card, CardContent } from "@/components/ui/card";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import { Quote, Star, Loader2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

export function TestimonialsSection() {
  const { data: testimonials, isLoading } = useQuery({
    queryKey: ['testimonials'],
    queryFn: api.testimonials.getAll,
  });

  if (isLoading) {
    return (
      <section className="py-20 bg-primary text-white relative overflow-hidden">
        <div className="container mx-auto px-4 flex justify-center items-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-secondary" />
        </div>
      </section>
    );
  }

  if (!testimonials || testimonials.length === 0) {
    return null;
  }

  const sortedTestimonials = [...testimonials].sort((a, b) => a.order - b.order);

  return (
    <section className="py-20 bg-primary text-white relative overflow-hidden">
      {/* Decorative patterns */}
      <div className="absolute top-0 left-0 w-64 h-64 bg-secondary/10 rounded-full -translate-x-1/2 -translate-y-1/2 blur-3xl" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-secondary/10 rounded-full translate-x-1/3 translate-y-1/3 blur-3xl" />

      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold font-serif mb-4 text-secondary">قالوا عنا</h2>
          <p className="text-primary-foreground/80 text-lg">شهادات نعتز بها من ضيوف الرحمن</p>
        </div>

        <Carousel className="w-full max-w-5xl mx-auto" opts={{ align: "center", loop: true }} dir="rtl">
          <CarouselContent>
            {sortedTestimonials.map((testimonial) => (
              <CarouselItem key={testimonial.id} className="md:basis-1/2 lg:basis-1/3 pl-4">
                <div className="h-full p-2">
                  <Card className="bg-white/5 border-none text-white h-full hover:bg-white/10 transition-colors">
                    <CardContent className="p-8 flex flex-col h-full relative">
                      <Quote className="w-10 h-10 text-secondary/40 absolute top-6 left-6 rotate-180" />
                      
                      <div className="flex items-center gap-1 mb-6">
                        {[...Array(5)].map((_, i) => (
                          <Star 
                            key={i} 
                            className={`w-4 h-4 ${i < testimonial.rating ? "text-secondary fill-secondary" : "text-gray-500"}`} 
                          />
                        ))}
                      </div>
                      
                      <p className="text-lg leading-relaxed mb-8 flex-grow font-light">
                        "{testimonial.content}"
                      </p>
                      
                      <div className="flex items-center gap-4 mt-auto">
                        <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-secondary/50">
                          <img 
                            src={testimonial.image} 
                            alt={testimonial.name} 
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div>
                          <h4 className="font-bold text-secondary">{testimonial.name}</h4>
                          <p className="text-sm text-primary-foreground/60">{testimonial.role}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
          <div className="flex justify-center gap-4 mt-10">
            <CarouselPrevious className="static translate-y-0 bg-transparent border-white/20 text-white hover:bg-white hover:text-primary" />
            <CarouselNext className="static translate-y-0 bg-transparent border-white/20 text-white hover:bg-white hover:text-primary" />
          </div>
        </Carousel>
      </div>
    </section>
  );
}
