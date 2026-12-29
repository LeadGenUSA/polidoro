import { Link } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { MembershipEnrollment } from '@/components/MembershipEnrollment';
import { PaymentTestModeBanner } from '@/components/PaymentTestModeBanner';
import SEO from '@/components/SEO';
import { Button } from '@/components/ui/button';
import { Phone, Droplets, Search, Wrench, CalendarClock, BadgePercent, Bell, BadgeCheck, CreditCard, Smartphone, ShieldCheck } from 'lucide-react';
import navienUnit from '@/assets/NFB-C-2021-small.png';

export const MEMBERSHIP_PRICING = { regular: 325, intro: 275, savings: 50 };

const EnrollingBadge = ({ className = '' }: { className?: string }) => (
  <span
    className={`inline-block rounded-full border border-secondary/40 bg-secondary/20 px-4 py-1 text-xs font-bold uppercase tracking-wide text-secondary ${className}`}
  >
    Now Enrolling
  </span>
);

const benefits = [
  { icon: Droplets, text: 'One annual professional descaling, where applicable' },
  { icon: Search, text: 'A comprehensive system diagnostic inspection' },
  { icon: Wrench, text: 'Preventive maintenance and applicable filter cleaning' },
  { icon: CalendarClock, text: 'Priority service scheduling' },
  { icon: BadgePercent, text: 'Discounts on eligible repairs and services' },
  { icon: Bell, text: 'Annual maintenance reminders' },
];

const schema = {
  '@context': 'https://schema.org',
  '@type': 'Service',
  name: 'Big City Navien Care Membership',
  provider: { '@type': 'LocalBusiness', name: 'Big City Plumbing and Heating', telephone: '+1-631-361-9500', url: 'https://www.bigcityplumbing.com' },
  description: 'Annual Navien maintenance membership with descaling, diagnostics, priority scheduling and member discounts.',
  offers: { '@type': 'Offer', price: String(MEMBERSHIP_PRICING.intro), priceCurrency: 'USD', description: 'Introductory first-year membership' },
};

const NavienCareMembership = () => (
  <>
    <SEO
      title="Navien Care Membership | Big City Plumbing and Heating"
      description="Protect your Navien system with annual descaling, diagnostics and priority service. Join for $275 the first year, then $325 annually. Verified new installations receive their first year free."
      canonical="/navien-care-membership"
      schemaJson={schema}
    />
    <Navbar />

    <section className="hero-gradient pt-32 pb-20 lg:pt-40 lg:pb-28">
      <div className="container mx-auto px-4 lg:px-8 text-primary-foreground text-center max-w-3xl">
        <EnrollingBadge className="mb-6" />
        <h1 className="text-4xl lg:text-5xl font-bold mb-4">Big City Navien Care Membership</h1>
        <p className="text-xl lg:text-2xl">
          Protect Your Investment. <span className="text-secondary font-semibold">Save ${MEMBERSHIP_PRICING.savings} When You Join!</span>
        </p>
        <p className="mt-3 text-primary-foreground/90">Professional maintenance from Navien-certified technicians</p>
        <p className="mt-4 text-sm text-primary-foreground/80">
          Enrollment is open below. Call (631) 361-9500 for assistance.
        </p>
      </div>
    </section>

    <PaymentTestModeBanner />
    <section className="py-16 bg-background">
      <div className="container mx-auto px-4 lg:px-8 max-w-3xl text-center">
        <p className="text-lg text-foreground leading-relaxed">
          At Big City Plumbing and Heating, we want to help you keep your Navien heating system running smoothly all year.
          As the team that installs and services these systems, we know how important regular maintenance can be.
        </p>
        <div className="mt-8 inline-flex items-center gap-3 rounded-full border border-secondary/40 bg-secondary/10 px-5 py-2">
          <BadgeCheck className="w-5 h-5 text-secondary shrink-0" />
          <span className="text-sm font-semibold text-foreground">
            Our team is certified by Navien and boiler manufacturers
          </span>
        </div>
      </div>
    </section>

    <section className="py-16 subtle-gradient">
      <div className="container mx-auto px-4 lg:px-8 max-w-4xl">
        <div className="rounded-2xl border-2 border-secondary bg-card p-8 shadow-card">
          <div className="flex flex-col sm:flex-row gap-5 items-start">
            <ShieldCheck className="w-10 h-10 text-secondary shrink-0" />
            <div>
              <h2 className="text-2xl font-bold text-foreground mb-3">Keep your Navien manufacturer&apos;s warranty valid</h2>
              <p className="text-foreground leading-relaxed">
                Navien provides a strong manufacturer&apos;s warranty on parts (typically 5 years) and heat exchangers (10 to 15 years),
                but they only cover 1 year of labor. Crucially, they can void the warranty if the homeowner cannot prove the unit
                received professional annual maintenance.
              </p>
              <p className="mt-4 font-semibold text-primary">
                Your Navien Care Membership helps you keep up with professional annual maintenance and retain service records
                to support a warranty claim. Coverage and maintenance requirements depend on your model and Navien&apos;s warranty terms; membership is not an insurance policy or a guarantee of warranty approval.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section className="py-20 bg-background">
      <div className="container mx-auto px-4 lg:px-8 grid lg:grid-cols-2 gap-12 items-center">
        <div className="text-center">
          <img src={navienUnit} alt="Navien unit (illustrative image)" className="mx-auto max-h-96 w-auto" loading="lazy" />
          <p className="text-xs text-muted-foreground mt-2">Illustrative equipment image.</p>
        </div>
        <div className="rounded-2xl border-2 border-secondary bg-card p-8 shadow-card text-center">
          <span className="inline-block bg-secondary text-secondary-foreground text-sm font-bold px-4 py-1 rounded-full mb-4">
            Save ${MEMBERSHIP_PRICING.savings}
          </span>
          <p className="text-muted-foreground">
            Regular annual membership: <span className="line-through">${MEMBERSHIP_PRICING.regular}</span>
          </p>
          <p className="text-6xl font-bold text-primary my-3">${MEMBERSHIP_PRICING.intro}</p>
          <p className="text-muted-foreground mb-6">First year; then $325 automatically each year until cancellation. Applicable tax is additional.</p>
          <p className="text-foreground mb-6">
            Join now for our introductory first-year price of ${MEMBERSHIP_PRICING.intro} — that&apos;s ${MEMBERSHIP_PRICING.savings} off the
            regular annual price of ${MEMBERSHIP_PRICING.regular}.
          </p>
          <p className="text-sm mb-6">New installations retain a free first year after staff verifies eligibility. Call for your private invitation.</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button asChild size="lg" variant="secondary">
              <a href="#enroll">Start Your Membership</a>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/contact-us">Request Info</Link>
            </Button>
          </div>
          <p className="mt-6 inline-flex items-center gap-2 text-sm text-muted-foreground">
            <CreditCard className="w-4 h-4 text-secondary shrink-0" />
            We accept credit cards and checks.
          </p>
        </div>
      </div>
    </section>

    <section className="py-20 subtle-gradient">
      <div className="container mx-auto px-4 lg:px-8 max-w-4xl">
        <h2 className="text-3xl font-bold text-center text-foreground mb-4">Join our Navien Care Membership and enjoy:</h2>
        <ul className="grid sm:grid-cols-2 gap-4 mt-10">
          {benefits.map(({ icon: Icon, text }) => (
            <li key={text} className="flex gap-4 items-start bg-card rounded-xl p-5 shadow-card">
              <Icon className="w-6 h-6 text-secondary shrink-0 mt-0.5" />
              <span className="text-foreground">{text}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>

    <section className="py-16 bg-background">
      <div className="container mx-auto px-4 lg:px-8 max-w-3xl">
        <div className="rounded-2xl border-2 border-secondary/40 bg-card p-8 shadow-card flex flex-col sm:flex-row gap-6 items-center text-center sm:text-left">
          <Smartphone className="w-14 h-14 text-secondary shrink-0" />
          <div>
            <span className="inline-block bg-secondary text-secondary-foreground text-xs font-bold px-3 py-1 rounded-full mb-2">NEW!</span>
            <h2 className="text-2xl font-bold text-foreground mb-2">Download Our Free App</h2>
            <p className="text-muted-foreground">
              Get access to helpful how-to videos, fun games, plumbing and heating tips, and a host of other exciting features, right from your phone!
            </p>
            <p className="mt-2 text-sm font-semibold text-secondary">App download links coming soon.</p>
          </div>
        </div>
      </div>
    </section>

    <section className="hero-gradient py-16">
      <div className="container mx-auto px-4 lg:px-8 text-center text-primary-foreground">
        <EnrollingBadge className="mb-4" />
        <h2 className="text-3xl font-bold mb-3">Ready to join?</h2>
        <p className="mb-6">
          Call (631) 361-9500 or visit bigcityplumbing.com. We&apos;d be happy to help you get started.
        </p>
        <Button asChild size="lg" variant="secondary">
          <a href="tel:6313619500"><Phone className="w-4 h-4 mr-2" />Call (631) 361-9500</a>
        </Button>
        <p className="mt-8 text-primary-foreground/90 max-w-2xl mx-auto">
          Thank you for choosing Big City Plumbing and Heating. We appreciate your business and look forward to taking care of your system.
        </p>
        <p className="text-xs text-primary-foreground/70 mt-6 max-w-2xl mx-auto">
          Service procedures vary by system model and condition; repairs and replacement parts are additional.
          Member discounts on eligible repairs and services are quoted with estimates; there is no fixed repair price list.
          Introductory pricing applies to the first year; annual renewals are $325 until cancellation. New installations receive their first year free after staff verification.
        </p>
      </div>
    </section>
    <MembershipEnrollment />
    <Footer />
  </>
);

export default NavienCareMembership;
