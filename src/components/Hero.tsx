import { Button } from '@/components/ui/button';
import { ArrowRight, Shield, Clock, Award, ChevronLeft, ChevronRight, DollarSign } from 'lucide-react';
import navienNSS from '@/assets/navien-nss-boilers.png';
import { Link } from 'react-router-dom';
import { Carousel, CarouselContent, CarouselItem } from '@/components/ui/carousel';
import Autoplay from 'embla-carousel-autoplay';
import { useCallback, useEffect, useState, useRef, useMemo } from 'react';
import type { CarouselApi } from '@/components/ui/carousel';
import { supabase } from '@/integrations/supabase/client';
import heroImage from '@/assets/hero-plumbing.jpg';
import nycSkyline from '@/assets/nyc-skyline.png.asset.json';
import heroVideo from '@/assets/big-city-plumbing-and-heating.mp4';

import couponBadge from '@/assets/coupons-badge.png';


interface SlideItem {
  type: 'video' | 'image';
  src: string;
  alt?: string;
  duration_seconds: number;
  overlay_title?: string | null;
  overlay_text?: string | null;
  link_url?: string | null;
  show_volume_controls?: boolean;
}
const defaultSlides: SlideItem[] = [{
  type: 'video',
  src: heroVideo,
  duration_seconds: 15
}, {
  type: 'image',
  src: heroImage,
  alt: 'Plumbing technician assembling equipment beside wall-mounted boilers and exposed heating pipes',
  duration_seconds: 15
}];
const Hero = () => {
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);
  const [count, setCount] = useState(0);
  const [slides, setSlides] = useState<SlideItem[]>(defaultSlides);
  const autoplayRef = useRef<ReturnType<typeof Autoplay> | null>(null);
  const videoRefs = useRef<Map<number, HTMLVideoElement>>(new Map());

  // Track slides in a ref so the autoplay delay function always reads current slides
  const slidesRef = useRef<SlideItem[]>(slides);
  useEffect(() => {
    slidesRef.current = slides;
  }, [slides]);

  // Create autoplay plugin with dynamic delay per slide
  const autoplayPlugin = useMemo(() => {
    const plugin = Autoplay({
      delay: (_scrollSnaps, emblaApi) => {
        return _scrollSnaps.map((_, index) => {
          const slide = slidesRef.current[index];
          return (slide?.duration_seconds || 15) * 1000;
        });
      },
      stopOnInteraction: false,
      stopOnMouseEnter: true
    });
    autoplayRef.current = plugin;
    return plugin;
  }, []);

  // Fetch slides from database
  useEffect(() => {
    const fetchSlides = async () => {
      const {
        data,
        error
      } = await supabase.from('slideshow_items').select('*').eq('is_active', true).order('display_order', {
        ascending: true
      });
      if (!error && data && data.length > 0) {
        // Sort so default first slide always appears at index 0
        const sortedData = [...data].sort((a, b) => {
          if (a.is_default_first) return -1;
          if (b.is_default_first) return 1;
          return a.display_order - b.display_order;
        });
        const dbSlides: SlideItem[] = sortedData.map((item) => ({
          type: item.type as 'video' | 'image',
          src: item.file_url,
          alt: item.alt_text || undefined,
          duration_seconds: item.duration_seconds || 15,
          overlay_title: item.overlay_title,
          overlay_text: item.overlay_text,
          link_url: item.link_url,
          show_volume_controls: item.show_volume_controls || false,
        }));
        setSlides(dbSlides);
      }
    };
    fetchSlides();
  }, []);

  // Update carousel state on slide changes
  useEffect(() => {
    if (!api) return;

    const onSelect = () => {
      setCurrent(api.selectedScrollSnap());
    };

    setCount(api.scrollSnapList().length);
    setCurrent(api.selectedScrollSnap());

    api.on('select', onSelect);
    return () => {
      api.off('select', onSelect);
    };
  }, [api]);

  // Coordinate video playback: only the active slide's video plays
  const playActiveVideo = useCallback(() => {
    videoRefs.current.forEach((video, index) => {
      if (index === current) {
        video.currentTime = 0;
        video.play().catch(() => {});
      } else {
        video.pause();
        video.currentTime = 0;
      }
    });
  }, [current]);

  useEffect(() => {
    playActiveVideo();
  }, [playActiveVideo, slides]);
  const scrollPrev = useCallback(() => {
    api?.scrollPrev();
  }, [api]);
  const scrollNext = useCallback(() => {
    api?.scrollNext();
  }, [api]);
  const scrollTo = useCallback((index: number) => {
    api?.scrollTo(index);
  }, [api]);
  return <section className="relative min-h-screen flex items-center hero-gradient overflow-hidden">
      {/* NYC Skyline Background */}
      <div className="absolute inset-0">
        <img src={nycSkyline.url} alt="New York City skyline and waterfront viewed from Dock NYC" className="w-full h-full object-cover object-center" />
        {/* Overlay to blend with hero gradient */}
        <div className="absolute inset-0 bg-gradient-to-r from-primary/70 via-primary/60 to-primary/50" />
        <div className="absolute inset-0 bg-gradient-to-t from-primary/80 via-transparent to-primary/40" />
      </div>
      
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-20 left-10 w-72 h-72 bg-secondary rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-secondary rounded-full blur-3xl" />
      </div>
      
      <div className="container mx-auto px-4 lg:px-8 pt-24 pb-16 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <div className="text-primary-foreground animate-slide-up">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/20 backdrop-blur-sm border border-secondary/30 mb-6">
              <Shield className="w-4 h-4 text-secondary" />
              <span className="text-sm font-medium">Licensed & Insured Since 1988</span>
            </div>
            
            <h1 className="font-heading text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6">
              Expert Plumbing
              <span className="text-gradient block py-[7px]">Heating Solutions</span>
            </h1>
            
            <ul className="space-y-2 mb-6">
              <li className="flex items-center gap-3 text-lg md:text-xl font-heading font-semibold text-primary-foreground/90">
                <span className="w-2 h-2 rounded-full bg-secondary flex-shrink-0" />
                Installations and Design
              </li>
              <li className="flex items-center gap-3 text-lg md:text-xl font-heading font-semibold text-primary-foreground/90">
                <span className="w-2 h-2 rounded-full bg-secondary flex-shrink-0" />
                Residential & Commercial Gas Boiler Installation
              </li>
              <li className="flex items-center gap-3 text-lg md:text-xl font-heading font-medium text-secondary">
                <span className="w-2 h-2 rounded-full bg-secondary flex-shrink-0" />
                NSS Certified Navien Specialists
              </li>
            </ul>
            
            <p className="text-lg md:text-xl opacity-90 mb-8 max-w-xl">
              Serving Nassau, Suffolk & NYC with professional plumbing repair, installation, and heating services. 
            
          </p>
            
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <Button variant="hero" size="xl" className="group" asChild>
                <a href="#contact">
                  Get Free Estimate
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </a>
              </Button>
              <Button variant="heroOutline" size="xl" asChild>
                <Link to="/services">View Our Services</Link>
              </Button>
            </div>

            <div className="rounded-2xl border border-secondary/60 bg-primary/80 p-5 mb-8 max-w-xl shadow-lg">
              <div className="flex items-center justify-between gap-3 mb-2">
                <span className="text-sm font-bold tracking-wide text-secondary">NAVIEN CARE MEMBERSHIP</span>
                <span className="rounded-full bg-secondary text-secondary-foreground px-3 py-1 text-xs font-bold whitespace-nowrap">Save $50</span>
              </div>
              <h2 className="font-heading text-2xl font-bold mb-2">Care for your Navien. Join for only $275.</h2>
              <p className="text-sm text-primary-foreground/90 mb-4">Annual maintenance, diagnostics and priority service — plus the proof of professional maintenance your Navien manufacturer warranty requires.</p>
              <Button variant="hero" className="group w-full sm:w-auto" asChild>
                <Link to="/navien-care-membership">
                  Join Navien Care Membership
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </Button>
              <p className="text-xs text-primary-foreground/80 mt-3">$275 first year; then $325 automatically each year until cancellation. Applicable tax is additional.</p>
            </div>
            
            {/* Trust Badges */}
            <div className="flex flex-wrap gap-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-secondary/20 flex items-center justify-center">
                  <Clock className="w-6 h-6 text-secondary" />
                </div>
                <div>
                  <span className="font-bold text-lg">24-Hour Response Time </span>
                  
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-secondary/20 flex items-center justify-center">
                  <Award className="w-6 h-6 text-secondary" />
                </div>
                <div>
                  <span className="font-bold text-lg">35+ Years</span>
                  <p className="text-sm opacity-80">Experience</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-white/90 flex items-center justify-center p-1">
                  <img src={navienNSS} alt="Navien Service Specialist certification badge" className="w-full h-full object-contain" />
                </div>
                <div>
                  <span className="font-bold text-lg">NSS Certified</span>
                  <p className="text-sm opacity-80">Navien Specialists</p>
                </div>
              </div>
            </div>
          </div>
          
          {/* Right Slideshow */}
          <div className="relative animate-slide-up animation-delay-200 lg:scale-105 origin-center">
            <div className="relative rounded-3xl overflow-hidden shadow-large border border-white/80">
              <Carousel setApi={setApi} opts={{
              loop: true
            }} plugins={[autoplayPlugin]} className="w-full">
                <CarouselContent>
                  {slides.map((slide, index) => <CarouselItem key={index}>
                      {slide.link_url ? <a href={slide.link_url} target="_blank" rel="noopener noreferrer" className="block relative cursor-pointer group">
{slide.type === 'video' ? <video ref={(el) => { if (el) { videoRefs.current.set(index, el); if (index === current) { el.currentTime = 0; el.play().catch(() => {}); } } else { videoRefs.current.delete(index); } }} src={slide.src} muted={!slide.show_volume_controls} playsInline controls={slide.show_volume_controls} onEnded={() => api?.scrollNext()} className="w-full h-auto object-contain aspect-video bg-primary/20" /> : <img src={slide.src} alt={slide.alt || "Contractors attending a Navien boiler training roundtable and presentation"} className="w-full h-auto object-contain aspect-video bg-primary/20" />}
                          {/* Overlay Text */}
                          {(slide.overlay_title || slide.overlay_text) && <div className="absolute inset-x-0 bottom-0 flex flex-col items-start justify-end bg-gradient-to-t from-primary/90 via-primary/70 to-transparent pb-6 px-6">
                              {slide.overlay_title && <h2 className="text-primary-foreground text-lg md:text-xl lg:text-2xl font-heading font-bold text-left drop-shadow-lg leading-tight">
                                  {slide.overlay_title}
                                </h2>}
                              {slide.overlay_text && <p className="text-primary-foreground text-xs md:text-sm lg:text-base font-heading font-medium text-left drop-shadow-lg leading-tight mt-0.5">
                                  {slide.overlay_text}
                                </p>}
                            </div>}
                          {/* Click indicator on hover */}
                          <div className="absolute inset-0 bg-primary/0 group-hover:bg-primary/10 transition-colors pointer-events-none" />
                        </a> : <div className="relative">
                          {slide.type === 'video' ? <video ref={(el) => { if (el) { videoRefs.current.set(index, el); if (index === current) { el.currentTime = 0; el.play().catch(() => {}); } } else { videoRefs.current.delete(index); } }} src={slide.src} muted={!slide.show_volume_controls} playsInline controls={slide.show_volume_controls} onEnded={() => api?.scrollNext()} className="w-full h-auto object-contain aspect-video bg-primary/20" /> : <img src={slide.src} alt={slide.alt || "Contractors attending a Navien boiler training roundtable and presentation"} className="w-full h-auto object-contain aspect-video bg-primary/20" />}
                          {/* Overlay Text */}
                          {(slide.overlay_title || slide.overlay_text) && <div className="absolute inset-x-0 bottom-0 flex flex-col items-start justify-end bg-gradient-to-t from-primary/90 via-primary/70 to-transparent pb-6 px-6">
                              {slide.overlay_title && <h2 className="text-primary-foreground text-lg md:text-xl lg:text-2xl font-heading font-bold text-left drop-shadow-lg leading-tight">
                                  {slide.overlay_title}
                                </h2>}
                              {slide.overlay_text && <p className="text-primary-foreground text-xs md:text-sm lg:text-base font-heading font-medium text-left drop-shadow-lg leading-tight mt-0.5">
                                  {slide.overlay_text}
                                </p>}
                            </div>}
                        </div>}
                    </CarouselItem>)}
                </CarouselContent>
              </Carousel>
              
              {/* Navigation Arrows */}
              <button onClick={scrollPrev} className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-background/80 backdrop-blur-sm flex items-center justify-center text-foreground hover:bg-background transition-colors" aria-label="Previous slide">
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button onClick={scrollNext} className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-background/80 backdrop-blur-sm flex items-center justify-center text-foreground hover:bg-background transition-colors" aria-label="Next slide">
                <ChevronRight className="w-5 h-5" />
              </button>
              
              {/* Dot Indicators */}
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                {Array.from({
                length: count
              }).map((_, index) => <button key={index} onClick={() => scrollTo(index)} className={`w-2.5 h-2.5 rounded-full transition-all ${index === current ? 'bg-secondary w-6' : 'bg-background/60 hover:bg-background/80'}`} aria-label={`Go to slide ${index + 1}`} />)}
              </div>
              
              {/* Gradient overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-primary/40 to-transparent pointer-events-none" />
            </div>
            
            {/* Floating Card - Below Slideshow */}
            <div className="mt-6 flex items-center gap-4 flex-wrap">
              <div className="bg-card p-4 rounded-2xl shadow-large animate-float inline-block">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl cta-gradient flex items-center justify-center">
                    <span className="text-secondary-foreground font-heading font-bold text-xl">5★</span>
                  </div>
                  <div>
                    <p className="font-heading font-bold text-foreground">Excellent Service</p>
                    <p className="text-sm text-muted-foreground">5000+ Happy Customers</p>
                  </div>
                </div>
              </div>
              <Link to="/tenpercent-coupon">
                <img src={couponBadge} alt="Big City Plumbing and Heating discount coupons badge" className="h-20 w-auto animate-float animation-delay-200 hover:scale-105 transition-transform drop-shadow-lg" />
              </Link>
              <Link to="/financing" className="bg-card px-4 py-3 rounded-2xl shadow-large animate-float animation-delay-400 hover:scale-105 transition-transform inline-flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-secondary flex-shrink-0" />
                <span className="text-sm font-semibold text-foreground whitespace-nowrap">Home Improvement Financing Available</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
      
      
      {/* Bottom Wave */}
      <div className="absolute -bottom-px left-0 right-0">
        <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full block" preserveAspectRatio="none">
          <path d="M0 120L60 105C120 90 240 60 360 45C480 30 600 30 720 37.5C840 45 960 60 1080 67.5C1200 75 1320 75 1380 75L1440 75V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z" className="fill-background" />
        </svg>
      </div>
    </section>;
};
export default Hero;