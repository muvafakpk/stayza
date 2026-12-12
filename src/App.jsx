import { useEffect, useLayoutEffect, useState } from 'react'
import { BrowserRouter, Link, Route, Routes, useLocation, useParams, useSearchParams } from 'react-router-dom'
import {
  ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Bath, BedDouble, CalendarDays,
  Camera, Check, ChevronDown, Compass, Heart, House, LayoutDashboard, MapPin, Menu,
  MessageCircle, MoreHorizontal,
  Mountain, Search, ShieldCheck, Sparkles, Users, Waves, X,
} from 'lucide-react'
import AdminDashboard from './AdminDashboard.jsx'
import './App.css'

const Instagram = Camera
const phone = '+919778014612'
const whatsapp = `https://wa.me/${phone.slice(1)}`
const mapsUrl = 'https://maps.google.com/?q=834V%2B9VF%2C+Hosdurg%2C+Kanhangad%2C+Kerala+671315%2C+India'
const image = (id, width = 1100) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=85`
const photos = {
  hero: image('photo-1449158743715-0a90ebb6d2d8', 2200),
  resort: image('photo-1571896349842-33c89424de2d'),
  villa: image('photo-1613490493576-7fde63acd811'),
  homestay: image('photo-1449158743715-0a90ebb6d2d8'),
  cottage: image('photo-1448375240586-882707db888b'),
  nature: image('photo-1470770841072-f978cf4d019e'),
  budget: image('photo-1510798831971-661eb04b3739'),
}

const categories = [
  { title: 'Luxury Resorts', description: 'Unhurried days, thoughtful details.', image: photos.resort, icon: Sparkles },
  { title: 'Private Pool Villas', description: 'Your own little world, by the water.', image: photos.villa, icon: Waves },
  { title: 'Homestays', description: 'A warmer way to feel at home.', image: photos.homestay, icon: House },
  { title: 'Cottages', description: 'Slow mornings in a place of your own.', image: photos.cottage, icon: BedDouble },
  { title: 'Nature Retreats', description: 'Find your quiet, closer to nature.', image: photos.nature, icon: Mountain },
  { title: 'Budget Stays', description: 'Lovely places, at your pace.', image: photos.budget, icon: Compass },
]

const stays = [
  { id: 'misty-hillside-retreat', name: 'Family Nature Escapes', location: 'Wayanad, Kerala', type: 'Nature Retreat', description: 'Nature-led stay ideas for families planning a relaxed hill-country break.', image: photos.nature, guests: 4, amenities: ['Mountain views', 'Garden', 'Breakfast'] },
  { id: 'the-coconut-grove', name: 'Couples’ Pool Getaways', location: 'Munnar, Kerala', type: 'Private Pool Villas', description: 'A sample pool-villa stay idea for couples looking for a slower escape.', image: photos.villa, guests: 6, amenities: ['Private pool', 'Kitchen', 'Wi-Fi'] },
  { id: 'monsoon-house', name: 'Friends’ Cottage Breaks', location: 'Kakkadampoyil, Kerala', type: 'Homestays', description: 'Cottage-style stay ideas for friends planning a quiet trip together.', image: photos.homestay, guests: 3, amenities: ['Forest views', 'Local dining', 'Garden'] },
]

const stayDestinations = [
  {
    id: 'wayanad',
    name: 'Wayanad',
    image: photos.nature,
    description: 'Explore nature-led stay ideas around Wayanad, Kerala.',
    stayStyles: ['Nature stays', 'Homestays', 'Cottages'],
  },
  {
    id: 'munnar',
    name: 'Munnar',
    image: photos.cottage,
    description: 'Explore hillside stay ideas around Munnar, Kerala.',
    stayStyles: ['Hillside stays', 'Homestays', 'Cottages'],
  },
  {
    id: 'kakkadampoyil',
    name: 'Kakkadampoyil',
    image: photos.homestay,
    description: 'Explore quiet hill-country stay ideas around Kakkadampoyil, Kerala.',
    stayStyles: ['Hill stays', 'Homestays', 'Cottages'],
  },
]

function Brand({ className = '' }) {
  const [hasLogo, setHasLogo] = useState(true)
  return (
    <Link className={`brand ${className}`} to="/" aria-label="Stayza home">
      {hasLogo ? <img src="/orginallogo.png" alt="Stayza — Find Your Stay" onError={() => setHasLogo(false)} /> : (
        <span className="brand-wordmark"><span>stayza</span><small>FIND YOUR STAY</small></span>
      )}
    </Link>
  )
}

function IntroSplash() {
  const [visible, setVisible] = useState(true)
  const [leaving, setLeaving] = useState(false)
  useEffect(() => {
    const leaveTimer = window.setTimeout(() => setLeaving(true), 1750)
    const hideTimer = window.setTimeout(() => setVisible(false), 2200)
    return () => { window.clearTimeout(leaveTimer); window.clearTimeout(hideTimer) }
  }, [])
  if (!visible) return null
  return (
    <div className={`intro-splash${leaving ? ' intro-splash--leaving' : ''}`} aria-label="Welcome to Stayza" role="status">
      <Brand className="brand--splash" />
      <span className="intro-loader" aria-hidden="true"><i /></span>
    </div>
  )
}

function ScrollManager() {
  const { pathname, search } = useLocation()
  useLayoutEffect(() => {
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual'
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [pathname, search])
  return null
}

function Meta({ title, description }) {
  useEffect(() => {
    document.title = `${title} | Stayza – Find Your Stay`
    let meta = document.querySelector('meta[name="description"]')
    if (!meta) { meta = document.createElement('meta'); meta.name = 'description'; document.head.append(meta) }
    meta.content = description
  }, [title, description])
  return null
}

function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [moreOpen, setMoreOpen] = useState(false)
  const location = useLocation()
  const nav = [
    ['Home', '/'], ['Explore Stays', '/explore'], ['Categories', '/categories'],
    ['About Us', '/about'], ['Contact', '/contact'],
  ]
  return (
    <header className="site-header">
      <div className="header-inner">
        <Brand />
        <nav className={`main-nav${menuOpen ? ' main-nav--open' : ''}`} aria-label="Main navigation">
          {nav.map(([label, href]) => <Link key={href} to={href} className={location.pathname === href ? 'nav-active' : ''} onClick={() => setMenuOpen(false)}>{label}</Link>)}
          <Link className="mobile-admin-link" to="/admin" onClick={() => setMenuOpen(false)}><LayoutDashboard size={16} /> Admin login</Link>
          <Link className="nav-cta" to="/explore" onClick={() => setMenuOpen(false)}><Search size={16} /> Find Your Stay</Link>
        </nav>
        <div className="header-tools">
          <div className="header-more">
            <button className="header-more-button" type="button" aria-label="More options" aria-expanded={moreOpen} onClick={() => setMoreOpen(!moreOpen)}><MoreHorizontal size={22} /></button>
            {moreOpen && <div className="header-more-menu"><Link to="/admin" onClick={() => setMoreOpen(false)}><LayoutDashboard size={15} /> Admin login</Link></div>}
          </div>
          <button className="menu-toggle" aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  )
}

function SectionHeading({ eyebrow, title, description, light = false }) {
  return <div className={`section-heading${light ? ' section-heading--light' : ''}`}>
    {eyebrow && <span className="eyebrow">{eyebrow}</span>}
    <h2>{title}</h2>
    {description && <p>{description}</p>}
  </div>
}

function SearchPanel() {
  const [form, setForm] = useState({ destination: '', checkin: '', checkout: '', guests: '2', rooms: '1' })
  const submit = (event) => {
    event.preventDefault()
    const message = [
      'Hello Stayza, I would like to enquire about a stay.',
      `Destination: ${form.destination.trim()}`,
      `Check-in: ${form.checkin}`,
      `Check-out: ${form.checkout}`,
      `Guests: ${form.guests}`,
      `Rooms: ${form.rooms}`,
    ].join('\n')
    window.location.assign(`${whatsapp}?text=${encodeURIComponent(message)}`)
  }
  return <form className="search-panel" onSubmit={submit}>
    <label className="search-field"><MapPin size={18} /><span><b>Destination</b><select aria-label="Destination" value={form.destination} onChange={(e) => setForm({ ...form, destination: e.target.value })} required><option value="" disabled>Select a place</option><optgroup label="Main destinations"><option>Wayanad</option><option>Munnar</option><option>Kakkadampoyil</option></optgroup><optgroup label="More Kerala destinations"><option>Alappuzha (Alleppey)</option><option>Kochi</option><option>Thekkady</option><option>Kumarakom</option><option>Varkala</option><option>Kovalam</option><option>Athirappilly</option><option>Bekal</option><option>Vagamon</option></optgroup></select></span><ChevronDown className="select-chevron" size={15} /></label>
    <label className="search-field"><CalendarDays size={18} /><span><b>Check in</b><input aria-label="Check in date" type="date" value={form.checkin} onChange={(e) => setForm({ ...form, checkin: e.target.value })} required /></span></label>
    <label className="search-field"><CalendarDays size={18} /><span><b>Check out</b><input aria-label="Check out date" type="date" min={form.checkin || undefined} value={form.checkout} onChange={(e) => setForm({ ...form, checkout: e.target.value })} required /></span></label>
    <label className="search-field"><Users size={18} /><span><b>People</b><input aria-label="Number of people" type="number" min="1" max="30" value={form.guests} onChange={(e) => setForm({ ...form, guests: e.target.value })} required /></span></label>
    <label className="search-field"><BedDouble size={18} /><span><b>Rooms</b><input aria-label="Number of rooms" type="number" min="1" max="20" value={form.rooms} onChange={(e) => setForm({ ...form, rooms: e.target.value })} required /></span></label>
    <button className="search-submit"><MessageCircle size={18} /><span>Enquire on WhatsApp</span></button>
  </form>
}

function CategoryCard({ item }) {
  const Icon = item.icon
  return <Link className="category-card" to={`/explore?category=${encodeURIComponent(item.title)}`}>
    <img src={item.image} alt={item.title} loading="lazy" />
    <div className="category-overlay"><span className="category-icon"><Icon size={18} /></span><div><h3>{item.title}</h3><p>{item.description}</p></div><ArrowUpRight className="category-arrow" size={20} /></div>
  </Link>
}

function PropertyCard({ stay }) {
  return <article className="property-card">
    <Link className="property-image" to={`/property/${stay.id}`} aria-label={`View ${stay.name}`}><img src={stay.image} alt={`${stay.name}, ${stay.location}`} loading="lazy" /><span className="sample-badge">Sample stay</span><span className="image-arrow"><ArrowUpRight size={17} /></span></Link>
    <div className="property-content"><div className="property-meta"><span>{stay.type}</span><span><MapPin size={13} />{stay.location}</span></div><h3><Link to={`/property/${stay.id}`}>{stay.name}</Link></h3><p>{stay.description}</p><div className="property-bottom"><span className="sample-note">Illustrative listing · no live pricing</span><span className="property-links"><Link className="text-link" to={`/property/${stay.id}`}>View details <ArrowRight size={15} /></Link><Link className="text-link" to="/contact">Contact to book <ArrowRight size={15} /></Link></span></div></div>
  </article>
}

function HomePage() {
  return <>
    <Meta title="Home" description="Discover beautiful resorts, peaceful homestays and private pool villas with Stayza. Find your stay, your way." />
    <main>
      <section className="hero" style={{ '--hero-image': `url("${photos.hero}")` }}>
        <div className="hero-content"><span className="hero-kicker"><span /> A little closer to somewhere beautiful</span><h1>Find your<br /><em>perfect stay.</em></h1><p>Discover beautiful resorts, peaceful homestays, luxury villas and unforgettable holiday experiences with Stayza.</p><div className="hero-actions"><Link className="button button-gold" to="/explore">Explore stays <ArrowRight size={17} /></Link><a className="button button-glass" href="#our-way">Discover more <ArrowDown size={16} /></a></div></div>
        <div className="hero-caption"><span>01 / 04</span><span>Somewhere in the Western Ghats</span><span className="caption-line" /></div>
        <div className="hero-search-wrap"><SearchPanel /></div>
      </section>

      <section className="trust-strip" aria-label="The Stayza difference"><div className="trust-inner">
        {[[ShieldCheck, 'Handpicked stays', 'Thoughtful places worth finding'], [Heart, 'For every budget', 'A stay for every kind of trip'], [Compass, 'Beautiful places', 'From coastlines to hill country'], [MessageCircle, 'Here to help', 'Personal booking assistance']].map(([Icon, title, note]) => <div className="trust-item" key={title}><span className="trust-icon"><Icon size={20} /></span><span><b>{title}</b><small>{note}</small></span></div>)}
      </div></section>

      <section className="section categories-section" id="categories"><div className="section-top"><SectionHeading eyebrow="Find your kind of getaway" title="Find your perfect escape" description="Discover a stay that matches your travel style." /><Link className="text-link desktop-link" to="/categories">All stay types <ArrowRight size={15} /></Link></div><div className="category-grid">{categories.map((item) => <CategoryCard key={item.title} item={item} />)}</div><Link className="text-link mobile-link" to="/categories">Explore all stay types <ArrowRight size={15} /></Link></section>

      <section className="section featured-section"><div className="section-top"><SectionHeading eyebrow="A little inspiration" title="Explore our featured stays" description="A few sample ideas for the kind of places you could discover with Stayza." /><Link className="text-link desktop-link" to="/explore">Explore stays <ArrowRight size={15} /></Link></div><div className="property-grid">{stays.map((stay) => <PropertyCard key={stay.id} stay={stay} />)}</div><div className="sample-disclaimer"><Sparkles size={15} /><span>These are illustrative sample listings, not confirmed Stayza properties. Contact us for current options.</span></div></section>

      <section className="why-section" id="our-way"><div className="why-intro"><span className="eyebrow">The Stayza way</span><h2>Good trips begin<br />with a <em>good feeling.</em></h2><p>Your perfect getaway starts with the right stay. We make the first step feel simple.</p><Link className="button button-outline" to="/about">Get to know us <ArrowRight size={16} /></Link></div><div className="benefit-grid">{[[ShieldCheck, 'Thoughtfully selected', 'A considered starting point for finding somewhere you will love.'], [Heart, 'Options for every budget', 'Explore different kinds of stays for all kinds of plans.'], [Search, 'Simple to explore', 'Find a place that fits the way you like to travel.'], [MessageCircle, 'A human to help', 'Talk to us when you would like a little guidance.']].map(([Icon, title, text], i) => <article className="benefit" key={title}><span className="benefit-number">0{i + 1}</span><Icon size={22} strokeWidth={1.6} /><h3>{title}</h3><p>{text}</p></article>)}</div></section>

      <section className="destinations-section"><div className="section-top"><SectionHeading eyebrow="A place to begin" title="Explore beautiful destinations" description="Discover our main Kerala destinations: Wayanad, Munnar, and Kakkadampoyil." /><Link className="text-link desktop-link" to="/explore">Find your next place <ArrowRight size={15} /></Link></div><div className="destination-grid"><Link className="destination-card destination-large" to="/explore?destination=Wayanad" style={{ '--destination-image': `url("${photos.nature}")` }}><span>Hill country</span><h3>Wayanad</h3><ArrowUpRight /></Link><Link className="destination-card destination-small" to="/explore?destination=Munnar" style={{ '--destination-image': `url("${photos.cottage}")` }}><span>High ranges</span><h3>Munnar</h3><ArrowUpRight /></Link><Link className="destination-card destination-small" to="/explore?destination=Kakkadampoyil" style={{ '--destination-image': `url("${photos.homestay}")` }}><span>Forest escape</span><h3>Kakkadampoyil</h3><ArrowUpRight /></Link></div><p className="destination-note">Destination inspiration only. Stayza does not currently represent verified listings in these locations.</p></section>

      <section className="escape-banner" style={{ '--banner-image': `url("${photos.cottage}")` }}><div className="escape-inner"><span className="eyebrow">Make room for a little wonder</span><h2>Your next escape<br />is waiting.</h2><p>Whether it’s a peaceful weekend, a family vacation, or a memorable trip with friends, find the perfect place to stay with Stayza.</p><Link className="button button-gold" to="/explore">Explore stays <ArrowRight size={17} /></Link></div></section>

      <AboutSection compact />
      <ContactSection compact />
    </main>
  </>
}

function AboutSection({ compact = false }) {
  return <section className={`about-section${compact ? ' about-section--compact' : ''}`}><div className="about-photo"><img src={photos.resort} alt="A peaceful tropical resort framed by greenery" loading="lazy" /><span className="photo-note">A slower kind of somewhere</span></div><div className="about-copy"><span className="eyebrow">A warm welcome</span><h2>Welcome to<br /><em>Stayza.</em></h2><p>Welcome to Stayza – your trusted platform for discovering and booking the perfect getaway.</p><p>From peaceful homestays and luxury resorts to private pool villas, cottages, and nature retreats, we help you find the right stay for every occasion and budget.</p><p>Whether you're planning a family vacation, a trip with friends, or a relaxing weekend escape, Stayza makes finding your dream destination simple and convenient.</p><p className="about-signoff">Explore more. Travel better. Stay happier.</p><Link className="text-link" to="/about">More about Stayza <ArrowRight size={15} /></Link></div></section>
}

function ContactSection({ compact = false }) {
  return <section className={`contact-section${compact ? ' contact-section--compact' : ''}`}><div className="contact-copy"><span className="eyebrow">A little help goes a long way</span><h2>Let’s plan your<br /><em>perfect stay.</em></h2><p>Need help finding the right accommodation? Get in touch with Stayza and let us help you plan your next getaway.</p><div className="contact-actions"><a className="button button-green" href={`tel:${phone}`}><MessageCircle size={17} /> Call Stayza</a><a className="button button-whatsapp" href={whatsapp} target="_blank" rel="noreferrer"><MessageCircle size={17} /> WhatsApp us</a></div><div className="contact-details"><a href="mailto:Stayza360@gmail.com">Stayza360@gmail.com</a><a href="https://instagram.com/stayza.inn" target="_blank" rel="noreferrer"><Instagram size={15} /> @stayza.inn</a></div></div><div className="map-frame"><iframe title="Stayza location in Kanhangad, Kerala" src="https://maps.google.com/maps?q=834V%2B9VF%2C%20Hosdurg%2C%20Kanhangad%2C%20Kerala%20671315&t=&z=14&ie=UTF8&iwloc=&output=embed" loading="lazy" referrerPolicy="no-referrer-when-downgrade" /><a className="map-address" href={mapsUrl} target="_blank" rel="noreferrer"><MapPin size={16} /><span>834V+9VF, Hosdurg, Kanhangad,<br />Kerala 671315, India</span><ArrowUpRight size={16} /></a></div></section>
}

function Footer() {
  return <footer className="site-footer"><div className="footer-main"><div className="footer-brand"><Brand /><p>Discover. Explore. Book with Stayza.</p><span>Stayza – Your Stay, Your Way!</span><a className="instagram-link" href="https://instagram.com/stayza.inn" target="_blank" rel="noreferrer"><Instagram size={17} /> @stayza.inn</a></div><div className="footer-column"><h3>Explore</h3><Link to="/">Home</Link><Link to="/explore">Explore stays</Link><Link to="/categories">Categories</Link><Link to="/about">About us</Link></div><div className="footer-column"><h3>Stay types</h3>{categories.slice(0, 4).map((item) => <Link key={item.title} to={`/explore?category=${encodeURIComponent(item.title)}`}>{item.title}</Link>)}</div><div className="footer-column footer-contact"><h3>Say hello</h3><a href={`tel:${phone}`}>+91 97780 14612</a><a href="mailto:Stayza360@gmail.com">Stayza360@gmail.com</a><a href={whatsapp} target="_blank" rel="noreferrer">WhatsApp <ArrowUpRight size={13} /></a><a href={mapsUrl} target="_blank" rel="noreferrer">Kanhangad, Kerala <ArrowUpRight size={13} /></a></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} Stayza. All rights reserved.</span><span className="footer-credit">Website by Muvafak Pattillath <a href="https://wa.me/918129886664" target="_blank" rel="noreferrer">8129886664</a><a href="https://instagram.com/mofzzx" target="_blank" rel="noreferrer">@mofzzx</a></span><Link to="/contact">Get in touch <ArrowRight size={14} /></Link></div></footer>
}

function PageIntro({ eyebrow, title, description }) {
  return <div className="page-intro"><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{description}</p></div>
}

function ExplorePage() {
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState(params.get('destination') || '')
  const [expandedLocation, setExpandedLocation] = useState('')
  const [loading, setLoading] = useState(false)
  const destinationSearch = query.trim().toLowerCase()
  const visibleDestinations = stayDestinations.filter((destination) =>
    !destinationSearch || destination.name.toLowerCase() === destinationSearch,
  )
  const runSearch = (event) => {
    event.preventDefault()
    setLoading(true)
    window.setTimeout(() => {
      setParams(query ? { destination: query } : {})
      const exactMatch = stayDestinations.find((destination) => destination.name.toLowerCase() === destinationSearch)
      setExpandedLocation(exactMatch?.id || '')
      setLoading(false)
    }, 250)
  }
  return (
    <main className="inner-page explore-page">
      <Meta title="Explore Stays" description="Explore Stayza destination ideas in Wayanad, Munnar, and Kakkadampoyil." />
      <PageIntro eyebrow="Find your somewhere" title="Explore stays" description="Choose a destination to explore room ideas and stay styles." />
      <form className="destination-search-form" onSubmit={runSearch}>
        <label className="destination-select">
          <MapPin size={19} />
          <span>
            <b>Location</b>
            <select value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Choose a destination">
              <option value="">All destinations</option>
              {stayDestinations.map((destination) => <option key={destination.id} value={destination.name}>{destination.name}</option>)}
            </select>
          </span>
          <ChevronDown size={16} />
        </label>
        <button className="button button-green" disabled={loading}>
          {loading ? <span className="button-spinner" /> : <Search size={17} />}
          {loading ? 'Searching' : 'Search locations'}
        </button>
      </form>
      <div className="results-heading">
        <span>{visibleDestinations.length} {visibleDestinations.length === 1 ? 'destination' : 'destinations'}</span>
        <span>Room details shown are examples, not live availability</span>
      </div>
      {visibleDestinations.length ? (
        <div className="destination-results-grid">
          {visibleDestinations.map((destination) => (
            <article className={`place-card${expandedLocation === destination.id ? ' place-card--active' : ''}`} key={destination.id}>
              <img src={destination.image} alt={`${destination.name} destination inspiration`} loading="lazy" />
              <div className="place-card-copy">
                <span className="eyebrow">Kerala destination</span>
                <h2>{destination.name}</h2>
                <p>{destination.description}</p>
                <button className="text-link place-card-toggle" type="button" aria-expanded={expandedLocation === destination.id} onClick={() => setExpandedLocation(expandedLocation === destination.id ? '' : destination.id)}>
                  {expandedLocation === destination.id ? 'Hide details' : 'Explore room ideas'}
                  <ArrowRight size={15} />
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="empty-results">
          <MapPin size={28} />
          <h2>Choose one of our destinations</h2>
          <p>Explore Wayanad, Munnar, or Kakkadampoyil.</p>
          <button className="button button-outline" type="button" onClick={() => { setQuery(''); setParams({}); setExpandedLocation('') }}>Show all locations</button>
        </div>
      )}
      {stayDestinations.filter((destination) => destination.id === expandedLocation).map((destination) => (
        <section className="destination-detail" key={destination.id} aria-live="polite">
          <div className="destination-detail-heading">
            <span className="eyebrow">A closer look</span>
            <h2>{destination.name}</h2>
            <p>{destination.description} These are room-format ideas to help shape an enquiry.</p>
          </div>
          <div className="destination-detail-columns">
            <div className="destination-detail-group">
              <h3>Stay styles to explore</h3>
              <div className="stay-style-list">{destination.stayStyles.map((style) => <span key={style}>{style}</span>)}</div>
            </div>
            <div className="destination-detail-group">
              <h3>Sample room formats</h3>
              <ul className="room-idea-list">
                <li><span><BedDouble size={17} /><b>Couple room</b></span><small>Example setup for 1–2 guests</small></li>
                <li><span><Users size={17} /><b>Family room</b></span><small>Example setup for 3–4 guests</small></li>
                <li><span><House size={17} /><b>Entire cottage</b></span><small>Example setup for 2–5 guests</small></li>
              </ul>
            </div>
          </div>
          <div className="destination-detail-footer">
            <p>Room names, guest capacity, facilities, pricing, and availability depend on the actual stay and must be confirmed with Stayza.</p>
            <a className="button button-green" href={`${whatsapp}?text=${encodeURIComponent(`Hello Stayza, please share current stay options and room details for ${destination.name}.` )}`} target="_blank" rel="noreferrer">
              Ask about {destination.name} <MessageCircle size={16} />
            </a>
          </div>
        </section>
      ))}
      <div className="sample-disclaimer"><Sparkles size={15} /><span>Destination and room-format content is illustrative. No hotels, resorts, prices, or live availability are represented here.</span></div>
    </main>
  )
}

function CategoriesPage() {
  return <main className="inner-page"><Meta title="Categories" description="Explore accommodation styles, from private pool villas to cottages and nature retreats." /><PageIntro eyebrow="The right kind of somewhere" title="Find your kind of stay" description="Every trip has its own rhythm. Explore the stay styles that might suit yours." /><div className="category-grid category-page-grid">{categories.map((item) => <CategoryCard key={item.title} item={item} />)}</div><div className="category-note"><Sparkles size={17} /><span>Stay types are discovery categories. Specific properties, prices and availability will be added when confirmed listings are available.</span></div></main>
}

function PropertyPage() {
  const { propertyId } = useParams()
  const stay = stays.find((item) => item.id === propertyId)
  if (!stay) return <main className="inner-page"><Meta title="Stay not found" description="This sample stay could not be found." /><div className="not-found"><Compass size={34} /><h1>We can’t find that stay.</h1><p>It may have moved, or the link may be incomplete.</p><Link className="button button-green" to="/explore"><ArrowLeft size={16} /> Back to explore</Link></div></main>
  return <main className="inner-page property-detail-page"><Meta title={stay.name} description={`${stay.description} Illustrative sample listing.`} /><Link className="back-link" to="/explore"><ArrowLeft size={16} /> Explore stays</Link><div className="detail-title"><div><span className="sample-badge sample-badge--inline">Illustrative sample</span><h1>{stay.name}</h1><p><MapPin size={16} />{stay.location} <span>·</span> {stay.type}</p></div><button className="share-button" onClick={() => navigator.clipboard?.writeText(window.location.href)}><ArrowUpRight size={16} /> Copy link</button></div><div className="detail-gallery"><img src={stay.image} alt={stay.name} /><img src={photos.cottage} alt="A quiet nature stay" loading="lazy" /><img src={photos.resort} alt="A tropical getaway" loading="lazy" /></div><div className="detail-layout"><div className="detail-main"><span className="eyebrow">A place to imagine</span><h2>A little more about this stay</h2><p>{stay.description} This is illustrative content created to demonstrate how confirmed Stayza accommodation details will appear. It is not a verified or bookable property.</p><div className="detail-facts"><span><Users size={19} /><b>Up to {stay.guests} guests</b></span><span><BedDouble size={19} /><b>Accommodation details not yet confirmed</b></span><span><Bath size={19} /><b>Amenities subject to confirmation</b></span></div><h3>Inspired by</h3><div className="amenity-list">{stay.amenities.map((amenity) => <span key={amenity}><Check size={15} />{amenity} <small>sample</small></span>)}</div><p className="detail-disclaimer">The property name, description, location and amenities above are sample content only. Stayza has not confirmed this accommodation, its facilities, rates or availability.</p></div><aside className="enquiry-card"><span className="eyebrow">Interested in a stay?</span><h3>Let’s find out what’s right for you.</h3><p>Contact Stayza to ask about real accommodation options. No booking or availability is confirmed here.</p><Link className="button button-green" to="/contact">Make an enquiry <ArrowRight size={16} /></Link><a className="button button-whatsapp" href={`${whatsapp}?text=${encodeURIComponent(`Hello Stayza, I'd like to ask about ${stay.name}.`)}`} target="_blank" rel="noreferrer"><MessageCircle size={16} /> Ask on WhatsApp</a><small>No pricing or live availability shown.</small></aside></div></main>
}

function AboutPage() {
  return <main className="inner-page about-page"><Meta title="About Us" description="Learn about Stayza, your platform for discovering and booking getaways in your own way." /><PageIntro eyebrow="A little about us" title="Travel your way." description="Stayza – Your Stay, Your Way!" /><AboutSection /><section className="about-values"><SectionHeading eyebrow="What we believe" title="A better beginning to every getaway" description="Finding your next stay should feel as lovely as the trip itself." /><div className="values-grid"><article><Heart /><h3>Thoughtful discovery</h3><p>Helpful ways to explore the kind of places that make a trip memorable.</p></article><article><Compass /><h3>Your way, your pace</h3><p>Different stay styles for different travellers, plans and budgets.</p></article><article><MessageCircle /><h3>Real human help</h3><p>A friendly conversation when you need help finding the right fit.</p></article></div></section><ContactSection /></main>
}

/* eslint-disable no-unreachable */
function ContactPage() {
  const submitted = false
  const [form, setForm] = useState({ name: '', phone: '', email: '', destination: '', message: '' })
  const [error, setError] = useState('')
  const handleSubmit = (event) => {
    event.preventDefault(); setError('')
    if (!form.name.trim() || !form.phone.trim() || !form.email.trim() || !form.message.trim()) { setError('Please complete your name, phone, email and message.'); return }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) { setError('Please enter a valid email address.'); return }
    const message = [
      'Hello Stayza, I would like help planning a stay.',
      '',
      `Name: ${form.name.trim()}`,
      `Phone: ${form.phone.trim()}`,
      `Email: ${form.email.trim()}`,
      `Destination: ${form.destination.trim() || 'Not specified'}`,
      '',
      'Message:',
      form.message.trim(),
    ].join('\n')
    window.location.assign(`${whatsapp}?text=${encodeURIComponent(message)}`)
  }
  const update = (key) => (event) => setForm({ ...form, [key]: event.target.value })
  return <main className="inner-page contact-page"><Meta title="Contact Us" description="Contact Stayza for help finding accommodation and planning your next getaway." /><PageIntro eyebrow="We’re happy to help" title="Let’s plan your perfect stay" description="Tell us a little about your next getaway. We’ll help you explore the possibilities." /><div className="contact-page-grid"><div className="contact-info-panel"><h2>Say hello.</h2><p>Questions, a trip in mind, or not sure where to start? We’re just a message away.</p><a href={`tel:${phone}`}><span><MessageCircle size={19} /></span><div><small>Call us</small><b>+91 97780 14612</b></div></a><a href="mailto:Stayza360@gmail.com"><span><Compass size={19} /></span><div><small>Email us</small><b>Stayza360@gmail.com</b></div></a><a href="https://instagram.com/stayza.inn" target="_blank" rel="noreferrer"><span><Instagram size={19} /></span><div><small>Find us on Instagram</small><b>@stayza.inn</b></div></a><a href={mapsUrl} target="_blank" rel="noreferrer"><span><MapPin size={19} /></span><div><small>Our location</small><b>Hosdurg, Kanhangad, Kerala 671315</b></div></a></div><form className="contact-form" onSubmit={handleSubmit} noValidate>{submitted ? <div className="form-success"><span><Check size={24} /></span><h2>Thanks for reaching out.</h2><p>This website preview does not send or store enquiries. Please contact Stayza directly by phone, email, or WhatsApp to continue.</p><div className="contact-actions"><a className="button button-green" href={`tel:${phone}`}>Call Stayza</a><a className="button button-whatsapp" href={whatsapp} target="_blank" rel="noreferrer">WhatsApp</a></div></div> : <><h2>Send us a note</h2><p>Share a few details and we’ll help you get started.</p><div className="form-row"><label>Your name<input value={form.name} onChange={update('name')} placeholder="Name" autoComplete="name" required /></label><label>Phone number<input type="tel" value={form.phone} onChange={update('phone')} placeholder="+91" autoComplete="tel" required /></label></div><label>Email address<input type="email" value={form.email} onChange={update('email')} placeholder="you@example.com" autoComplete="email" required /></label><label>Where are you dreaming of going?<input value={form.destination} onChange={update('destination')} placeholder="A place, region or just a feeling" /></label><label>Your message<textarea value={form.message} onChange={update('message')} placeholder="Tell us about the stay you have in mind..." rows="4" required /></label>{error && <p className="form-error" role="alert">{error}</p>}<button className="button button-green" type="submit">Prepare enquiry <ArrowRight size={16} /></button><small className="form-privacy">This preview validates your details locally. It does not store or send them.</small></>}</form></div><div className="contact-map-wide"><iframe title="Stayza location in Kanhangad, Kerala" src="https://maps.google.com/maps?q=834V%2B9VF%2C%20Hosdurg%2C%20Kanhangad%2C%20Kerala%20671315&t=&z=14&ie=UTF8&iwloc=&output=embed" loading="lazy" /><a href={mapsUrl} target="_blank" rel="noreferrer"><MapPin size={17} />834V+9VF, Hosdurg, Kanhangad, Kerala 671315, India <ArrowUpRight size={15} /></a></div></main>
  return <main className="inner-page contact-page"><Meta title="Contact Us" description="Contact Stayza for help finding accommodation and planning your next getaway." /><PageIntro eyebrow="We’re happy to help" title="Let’s plan your perfect stay" description="Tell us a little about your next getaway. We’ll help you explore the possibilities." /><div className="contact-page-grid"><div className="contact-info-panel"><h2>Say hello.</h2><p>Questions, a trip in mind, or not sure where to start? We’re just a message away.</p><a href={`tel:${phone}`}><span><MessageCircle size={19} /></span><div><small>Call us</small><b>+91 97780 14612</b></div></a><a href="mailto:Stayza360@gmail.com"><span><Compass size={19} /></span><div><small>Email us</small><b>Stayza360@gmail.com</b></div></a><a href="https://instagram.com/stayza.inn" target="_blank" rel="noreferrer"><span><Camera size={19} /></span><div><small>Find us on Instagram</small><b>@stayza.inn</b></div></a><a href={mapsUrl} target="_blank" rel="noreferrer"><span><MapPin size={19} /></span><div><small>Our location</small><b>Hosdurg, Kanhangad, Kerala 671315</b></div></a></div><form className="contact-form" onSubmit={handleSubmit} noValidate>{submitted ? <div className="form-success"><span><Check size={24} /></span><h2>Thanks for reaching out.</h2><p>This website preview does not send or store enquiries. Please contact Stayza directly by phone, email, or WhatsApp to continue.</p><div className="contact-actions"><a className="button button-green" href={`tel:${phone}`}>Call Stayza</a><a className="button button-whatsapp" href={whatsapp} target="_blank" rel="noreferrer">WhatsApp</a></div></div> : <><h2>Send us a note</h2><p>Share a few details and we’ll help you get started.</p><div className="form-row"><label>Your name<input value={form.name} onChange={update('name')} placeholder="Name" autoComplete="name" required /></label><label>Phone number<input type="tel" value={form.phone} onChange={update('phone')} placeholder="+91" autoComplete="tel" required /></label></div><label>Email address<input type="email" value={form.email} onChange={update('email')} placeholder="you@example.com" autoComplete="email" required /></label><label>Where are you dreaming of going?<input value={form.destination} onChange={update('destination')} placeholder="A place, region or just a feeling" /></label><label>Your message<textarea value={form.message} onChange={update('message')} placeholder="Tell us about the stay you have in mind..." rows="4" required /></label>{error && <p className="form-error" role="alert">{error}</p>}<button className="button button-green" type="submit">Prepare enquiry <ArrowRight size={16} /></button><small className="form-privacy">This preview validates your details locally. It does not store or send them.</small></>}</form></div><div className="contact-map-wide"><iframe title="Stayza location in Kanhangad, Kerala" src="https://maps.google.com/maps?q=834V%2B9VF%2C%20Hosdurg%2C%20Kanhangad%2C%20Kerala%20671315&t=&z=14&ie=UTF8&iwloc=&output=embed" loading="lazy" /><a href={mapsUrl} target="_blank" rel="noreferrer"><MapPin size={17} />834V+9VF, Hosdurg, Kanhangad, Kerala 671315, India <ArrowUpRight size={15} /></a></div></main>
}
/* eslint-enable no-unreachable */

function NotFound() {
  return <main className="inner-page"><div className="not-found"><Compass size={34} /><span className="eyebrow">A little detour</span><h1>This page isn’t here.</h1><p>Let’s find your way back to somewhere lovely.</p><Link className="button button-green" to="/">Back to Stayza <ArrowRight size={16} /></Link></div></main>
}

function AppLayout() {
  const { pathname } = useLocation()
  const isAdminPage = pathname === '/admin'
  return <><ScrollManager />{!isAdminPage && <><IntroSplash /><Header /></>}<Routes><Route path="/" element={<HomePage />} /><Route path="/explore" element={<ExplorePage />} /><Route path="/categories" element={<CategoriesPage />} /><Route path="/property/:propertyId" element={<PropertyPage />} /><Route path="/about" element={<AboutPage />} /><Route path="/contact" element={<ContactPage />} /><Route path="/admin" element={<AdminDashboard />} /><Route path="*" element={<NotFound />} /></Routes>{!isAdminPage && <><Footer /><a className="floating-whatsapp" href={whatsapp} target="_blank" rel="noreferrer" aria-label="Contact Stayza on WhatsApp"><MessageCircle size={22} /><span>Chat with us</span></a></>}</>
}

function App() {
  return <BrowserRouter><AppLayout /></BrowserRouter>
}

export default App
