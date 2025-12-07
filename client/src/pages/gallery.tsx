import Layout from "@/components/layout";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Dialog, DialogContent, DialogTrigger, DialogTitle, DialogDescription, DialogClose } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PlayCircle, Image as ImageIcon, X, Calendar, MapPin, Loader2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type GalleryItem = {
  id: number;
  title: string;
  type: 'image' | 'video';
  url: string;
  thumbnail: string | null;
  tripName: string | null;
  date: string | null;
  createdAt: string | null;
};

export default function Gallery() {
  const { data: galleryItems = [], isLoading } = useQuery({
    queryKey: ['gallery'],
    queryFn: api.gallery.getAll,
  });

  const photos = galleryItems.filter((item: GalleryItem) => item.type === 'image');
  const videos = galleryItems.filter((item: GalleryItem) => item.type === 'video');

  return (
    <Layout>
      {/* Hero Section */}
      <div className="relative h-[40vh] bg-primary flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-[url('@assets/stock_images/group_of_pilgrims_in_6553b1b6.jpg')] bg-cover bg-center opacity-30"></div>
        <div className="relative z-10 text-center text-white px-4">
          <h1 className="text-4xl md:text-6xl font-bold font-serif mb-4">معرض الصور والفيديو</h1>
          <p className="text-xl md:text-2xl font-light opacity-90 max-w-2xl mx-auto">
            توثيق لحظاتكم الروحانية وذكرياتكم الجميلة معنا في رحاب الحرمين
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-16">
        <Tabs defaultValue="all" className="w-full">
          <div className="flex justify-center mb-12">
            <TabsList className="grid w-full max-w-xl grid-cols-3 h-16 bg-white shadow-md rounded-full p-2">
              <TabsTrigger value="all" className="rounded-full data-[state=active]:bg-primary data-[state=active]:text-white h-full text-lg font-serif">
                الكل
              </TabsTrigger>
              <TabsTrigger value="photos" className="rounded-full data-[state=active]:bg-primary data-[state=active]:text-white h-full text-lg font-serif">
                <ImageIcon className="w-5 h-5 ml-2" />
                الصور
              </TabsTrigger>
              <TabsTrigger value="videos" className="rounded-full data-[state=active]:bg-primary data-[state=active]:text-white h-full text-lg font-serif">
                <PlayCircle className="w-5 h-5 ml-2" />
                الفيديو
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="all" className="space-y-8" data-testid="tab-content-all">
            {isLoading ? (
              <div className="flex justify-center items-center py-20" data-testid="loading-spinner">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </div>
            ) : galleryItems.length === 0 ? (
              <div className="text-center py-20 text-muted-foreground" data-testid="empty-state-all">
                <ImageIcon className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <p className="text-xl">لا توجد صور أو فيديوهات بعد</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="gallery-grid-all">
                {galleryItems.map((item: GalleryItem) => (
                  <GalleryItemCard key={item.id} item={item} />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="photos" className="space-y-8" data-testid="tab-content-photos">
            {isLoading ? (
              <div className="flex justify-center items-center py-20">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </div>
            ) : photos.length === 0 ? (
              <div className="text-center py-20 text-muted-foreground" data-testid="empty-state-photos">
                <ImageIcon className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <p className="text-xl">لا توجد صور بعد</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="gallery-grid-photos">
                {photos.map((item: GalleryItem) => (
                  <GalleryItemCard key={item.id} item={item} />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="videos" className="space-y-8" data-testid="tab-content-videos">
            {isLoading ? (
              <div className="flex justify-center items-center py-20">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </div>
            ) : videos.length === 0 ? (
              <div className="text-center py-20 text-muted-foreground" data-testid="empty-state-videos">
                <PlayCircle className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <p className="text-xl">لا توجد فيديوهات بعد</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="gallery-grid-videos">
                {videos.map((item: GalleryItem) => (
                  <GalleryItemCard key={item.id} item={item} />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}

function GalleryItemCard({ item }: { item: GalleryItem }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Card className="overflow-hidden border-none shadow-md hover:shadow-xl transition-all duration-300 group cursor-pointer bg-white" data-testid={`card-gallery-${item.id}`}>
          <div className="relative aspect-[4/3] overflow-hidden">
            <img 
              src={item.type === 'video' ? (item.thumbnail || item.url) : item.url} 
              alt={item.title} 
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors duration-300 flex items-center justify-center">
              {item.type === 'video' ? (
                <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                  <PlayCircle className="w-8 h-8 text-white" />
                </div>
              ) : (
                <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <ImageIcon className="w-8 h-8 text-white" />
                </div>
              )}
            </div>
            <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent">
              <p className="text-white font-medium truncate">{item.title}</p>
            </div>
          </div>
          <CardContent className="p-4 bg-white">
            <div className="flex justify-between items-center text-sm text-muted-foreground">
              {item.tripName && (
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  <span>{item.tripName}</span>
                </div>
              )}
              {item.date && (
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  <span>{item.date}</span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </DialogTrigger>
      
      <DialogContent className={`p-0 bg-black border-none overflow-hidden ${item.type === 'video' ? 'sm:max-w-[900px]' : 'sm:max-w-[90vh] max-h-[90vh]'}`}>
        <div className="relative w-full h-full flex flex-col">
          <div className="absolute top-4 right-4 z-50">
             <DialogClose asChild>
              <Button variant="secondary" size="icon" className="rounded-full bg-black/50 hover:bg-black/80 text-white border-none">
                <X className="w-5 h-5" />
              </Button>
            </DialogClose>
          </div>

          <DialogTitle className="sr-only">{item.title}</DialogTitle>
          <DialogDescription className="sr-only">معرض الصور - {item.title}</DialogDescription>

          {item.type === 'video' ? (
            <div className="aspect-video w-full bg-black">
              <iframe 
                width="100%" 
                height="100%" 
                src={item.url} 
                title={item.title} 
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                allowFullScreen
                className="border-none"
              />
            </div>
          ) : (
            <div className="flex items-center justify-center bg-black h-full max-h-[85vh]">
              <img 
                src={item.url} 
                alt={item.title} 
                className="max-w-full max-h-full object-contain"
              />
            </div>
          )}
          
          <div className="bg-black/90 text-white p-4">
            <h3 className="text-xl font-bold font-serif mb-1">{item.title}</h3>
            {(item.tripName || item.date) && (
              <div className="flex gap-4 text-sm text-white/70">
                {item.tripName && <span>{item.tripName}</span>}
                {item.tripName && item.date && <span>•</span>}
                {item.date && <span>{item.date}</span>}
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
