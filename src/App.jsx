import React, { useEffect, useMemo, useState } from "react";
import { Link, NavLink, Route, Routes, useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowRight, Check, ChevronDown, Clock3, Instagram, MapPin, Menu, MessageCircle,
  Package, ShieldCheck, Sparkles, Star, Truck, WashingMachine, X, Bell, LogOut,
  UserRound, Search, Footprints, CircleCheck, ClipboardList, Camera
} from "lucide-react";
import { isSupabaseConfigured, supabase } from "./supabase";

const WA = import.meta.env.VITE_WHATSAPP_NUMBER || "27649578490";
const stages = [
  ["booking_received", "Booking received", "Your booking has been received."],
  ["collection_in_progress", "Collection in progress", "NJ Tekkie Wash is on the way to collect your shoes."],
  ["shoes_received", "Shoes received", "Your shoes have arrived and are checked in."],
  ["washing_in_progress", "Washing in progress", "Your shoes are currently being cleaned."],
  ["quality_check", "Quality check", "Your shoes are being checked and finished."],
  ["ready_for_collection", "Ready for collection", "Your shoes are clean and ready to be collected."],
  ["out_for_delivery", "Out for delivery", "NJ Tekkie Wash is on the way to deliver your shoes."],
  ["completed", "Completed", "Your order is complete. Thank you for choosing us."]
];
const statusLabel = (s) => stages.find(x => x[0] === s)?.[1] || "Booking received";
const money = (n) => `R${Number(n || 0).toFixed(2)}`;
const waLink = (message="Hello NJ Tekkie Wash, I would like to make an enquiry.") =>
  `https://wa.me/${WA}?text=${encodeURIComponent(message)}`;

function Logo({ small=false }) {
  return <Link to="/" className={`brand ${small ? "brand-small" : ""}`} aria-label="NJ Tekkie Wash home">
    <span className="brand-mark">NJ</span>
    <span className="brand-copy"><b>Tekkie <i>Wash</i></b><small>REMEMBER DIRTY IS NOTHING TO US</small></span>
  </Link>;
}

function WelcomeSplash() {
  const [show, setShow] = useState(() => !sessionStorage.getItem("nj-welcome-seen"));
  useEffect(() => {
    if (!show) return;
    const t = setTimeout(() => {
      setShow(false);
      sessionStorage.setItem("nj-welcome-seen", "1");
    }, 2450);
    return () => clearTimeout(t);
  }, [show]);
  if (!show) return null;
  return <div className="welcome-splash" role="status">
    <div className="welcome-orbit"></div>
    <div className="welcome-content">
      <div className="welcome-logo">NJ</div>
      <p className="eyebrow">PREMIUM SHOE CARE</p>
      <h1>Welcome to <span>NJ Tekkie Wash</span></h1>
      <p>Remember dirty is nothing to us.</p>
      <div className="welcome-line"><i /></div>
    </div>
  </div>;
}

function Header({ user, profile, onSignOut, unread=0 }) {
  const [open, setOpen] = useState(false);
  const links = [["Home","/"],["Services","/services"],["Pricing","/pricing"],["Book collection","/book"],["Track shoes","/track"],["Before & after","/results"],["Reviews","/reviews"]];
  return <header className="site-header">
    <div className="nav-wrap">
      <Logo small />
      <button className="mobile-menu" onClick={() => setOpen(!open)} aria-label="Toggle menu">{open ? <X/> : <Menu/>}</button>
      <nav className={open ? "nav-links nav-open" : "nav-links"}>
        {links.map(([label,path]) => <NavLink key={path} to={path} onClick={() => setOpen(false)}>{label}</NavLink>)}
        {user ? <>
          <NavLink to="/account" onClick={() => setOpen(false)}>My account</NavLink>
          {profile?.is_admin && <NavLink to="/admin" onClick={() => setOpen(false)}>Admin</NavLink>}
          <button className="nav-signout" onClick={onSignOut}>Sign out</button>
        </> : <Link className="nav-cta" to="/login" onClick={() => setOpen(false)}>Member login <ArrowRight size={15}/></Link>}
      </nav>
    </div>
  </header>;
}

function Footer() {
  return <footer className="footer">
    <div className="footer-grid">
      <div><Logo/><p className="muted">Clean shoes. Fresh confidence. We take care of the dirt so you can keep moving.</p></div>
      <div><b>Explore</b><Link to="/services">Our services</Link><Link to="/pricing">Pricing</Link><Link to="/track">Track an order</Link><Link to="/terms">Terms & conditions</Link></div>
      <div><b>Contact</b><a href={waLink()} target="_blank" rel="noreferrer">WhatsApp 064 957 8490</a><a href="mailto:njtekkiewash@gmail.com">njtekkiewash@gmail.com</a><span>6 Phola Park, Street No. 03<br/>KwaMhlanga, 1022</span></div>
    </div>
    <div className="footer-bottom"><span>© {new Date().getFullYear()} NJ Tekkie Wash.</span><span>Remember dirty is nothing to us.</span></div>
  </footer>;
}

function PageShell({ children }) { return <>{children}<Footer/></>; }
function SectionTitle({ kicker, title, text, center=false }) {
  return <div className={`section-title ${center ? "center" : ""}`}><span className="eyebrow">{kicker}</span><h2>{title}</h2>{text && <p>{text}</p>}</div>;
}
function Toast({ message, onClose }) {
  if (!message) return null;
  return <div className="toast"><CircleCheck size={18}/><span>{message}</span><button onClick={onClose}><X size={16}/></button></div>;
}

function Home() {
  return <PageShell>
    <main>
      <section className="hero">
        <div className="hero-bg-ring ring-one"></div><div className="hero-bg-ring ring-two"></div>
        <div className="container hero-grid">
          <div className="hero-copy">
            <span className="eyebrow"><span className="pulse-dot"></span> YOUR LOCAL SHOE CARE SPECIALIST</span>
            <h1>Give your tekkies<br/><em>a fresh start.</em></h1>
            <p className="hero-lead">Professional shoe cleaning with convenient collection, careful cleaning and delivery updates — from booking to fresh finish.</p>
            <div className="hero-actions"><Link className="btn btn-primary" to="/book">Book a collection <ArrowRight size={18}/></Link><Link className="btn btn-outline" to="/track"><Package size={17}/> Track my shoes</Link></div>
            <div className="hero-trust"><span><ShieldCheck/> Careful shoe handling</span><span><Truck/> Collection & delivery</span></div>
          </div>
          <div className="hero-visual">
            <div className="hero-image-frame"><img src="/assets/nj-flyer.png" alt="NJ Tekkie Wash shoe cleaning service flyer"/></div>
            <div className="floating-tag"><Sparkles size={17}/><span><b>Freshness restored</b><small>One pair at a time</small></span></div>
            <div className="hero-stamp">NJ<br/><small>TEKKIE WASH</small></div>
          </div>
        </div>
        <div className="hero-bottom"><span>01 / 04</span><div className="hero-progress"><i/></div><span>SHOE CARE, MADE SIMPLE</span></div>
      </section>

      <section className="stats-strip"><div className="container stats-grid"><div><b>R40</b><span>Colour low shoes</span></div><div><b>24–48h</b><span>Typical turnaround*</span></div><div><b>500m</b><span>Free collection radius*</span></div><div><b>100%</b><span>Careful attention</span></div></div></section>

      <section className="section container">
        <SectionTitle kicker="HOW IT WORKS" title="From your doorstep to fresh again." text="Follow every stage of your shoe-care journey with simple order tracking." center/>
        <div className="steps-grid">
          {[["01","Book","Tell us about your shoes and choose collection."],["02","We collect","We arrange a convenient collection with you."],["03","We clean","Track your shoes while washing and quality checks happen."],["04","Fresh delivery","Get notified when your shoes are ready or on the way."]].map(([n,t,d])=><div className="step-card" key={n}><span className="step-no">{n}</span><h3>{t}</h3><p>{d}</p></div>)}
        </div>
      </section>

      <section className="section section-dark"><div className="container split-section"><div><span className="eyebrow">REAL CARE. REAL RESULTS.</span><h2>See the difference.<br/><em>Feel the freshness.</em></h2><p>From everyday dirt to tired-looking soles, we give your shoes focused attention and a clean finish.</p><Link className="btn btn-primary" to="/results">Explore before & after <ArrowRight size={17}/></Link></div><div className="result-preview"><img src="/assets/before-dirty.jpg" alt="Shoes before cleaning"/><div className="after-label">BEFORE</div><div className="result-caption"><b>Real shoe transformations</b><span>See customer shoe-care results</span></div></div></div></section>

      <section className="section container"><SectionTitle kicker="POPULAR SERVICES" title="A clean for every pair." text="Straightforward pricing for white and colour shoes." center/><div className="price-cards">
        <PriceCard title="Colour low shoes" price="R40" detail="Everyday low-top colour shoes"/>
        <PriceCard title="Colour high shoes" price="R45" detail="High-top colour shoes"/>
        <PriceCard title="White low shoes" price="R45" detail="White low-top shoes"/>
        <PriceCard title="White high shoes" price="R50" detail="White high-top shoes"/>
      </div><div className="center-action"><Link to="/pricing" className="text-link">View all pricing <ArrowRight size={16}/></Link></div></section>

      <section className="cta-band"><div className="container cta-inner"><div><span className="eyebrow">READY WHEN YOU ARE</span><h2>Let’s get your shoes<br/>looking fresh.</h2></div><Link to="/book" className="btn btn-light">Book your collection <ArrowRight size={17}/></Link></div></section>
    </main>
  </PageShell>;
}
function PriceCard({title,price,detail}) { return <div className="price-card"><div className="price-icon"><Footprints/></div><h3>{title}</h3><p>{detail}</p><div className="price-amount">{price}<small> / pair</small></div><Link to="/book" className="text-link">Book this service <ArrowRight size={15}/></Link></div>; }

function Services() {
  return <PageShell><main className="inner-page container"><SectionTitle kicker="OUR SERVICES" title="Care that brings your shoes back to life." text="Choose the shoe-care service that best suits your pair."/><div className="service-grid">
    {[["Everyday shoe cleaning","A careful clean for everyday dirt and marks.",WashingMachine],["White shoe refresh","Focused attention for white shoes and light-coloured details.",Sparkles],["High-top cleaning","Cleaning for high-top styles, including tongues, laces and soles.",Footprints],["Collection & delivery","Arrange collection and delivery with NJ Tekkie Wash.",Truck]].map(([t,d,I])=><div className="service-card"><div className="service-icon"><I/></div><h3>{t}</h3><p>{d}</p></div>)}
  </div><div className="notice"><Clock3/><div><b>Turnaround time</b><p>Most orders take approximately 24–48 hours. Timing can depend on weather and the condition of the shoes.</p></div></div><Link to="/book" className="btn btn-primary">Book a collection <ArrowRight size={17}/></Link></main></PageShell>;
}

function Pricing() {
  const items = [["White high shoes","R50"],["White low shoes","R45"],["Colour high shoes","R45"],["Colour low shoes","R40"],["Kids shoes","R40"]];
  return <PageShell><main className="inner-page container"><SectionTitle kicker="CLEAR & SIMPLE" title="Our pricing." text="Choose your shoe type. Prices are per pair."/><div className="pricing-panel"><div className="pricing-head"><span>SHOE CLEANING</span><span>PRICE</span></div>{items.map(([n,p])=><div className="pricing-row"><span>{n}</span><b>{p}</b></div>)}<div className="pricing-foot"><span>Payment method</span><b>EFT payments only</b></div></div><div className="notice"><Truck/><div><b>Collection & delivery</b><p>Free within a 500m radius. For distances between 1km and 5km, collection and delivery costs R100. Confirm availability and fee when booking.</p></div></div><Link to="/book" className="btn btn-primary">Continue to booking <ArrowRight size={17}/></Link></main></PageShell>;
}

function AuthPage({onAuth}) {
  const [mode,setMode]=useState("login"), [email,setEmail]=useState(""), [password,setPassword]=useState(""), [name,setName]=useState(""), [phone,setPhone]=useState(""), [busy,setBusy]=useState(false), [msg,setMsg]=useState("");
  const submit=async(e)=>{e.preventDefault();setBusy(true);setMsg("");try{
    if(!isSupabaseConfigured) throw new Error("The website database is not connected yet. Add your Supabase settings to the Vercel environment variables first.");
    if(mode==="signup"){
      const {data,error}=await supabase.auth.signUp({email,password,options:{data:{full_name:name,phone}}}); if(error)throw error;
      setMsg(data.session?"Your account is ready. Welcome!":"Check your email to confirm your account, then sign in.");
      setMode("login");
    } else {const {error}=await supabase.auth.signInWithPassword({email,password});if(error)throw error; onAuth?.();}
  }catch(err){setMsg(err.message)}finally{setBusy(false)}};
  return <PageShell><main className="auth-layout container"><div className="auth-side"><span className="eyebrow">NJ TEKKIE WASH MEMBERS</span><h1>Your shoes.<br/><em>Your updates.</em></h1><p>Create an account to book collections, track cleaning progress and share your experience.</p><div className="auth-benefits"><span><Check/> Track your orders</span><span><Check/> Get service updates</span><span><Check/> Review completed orders</span></div></div><form className="form-card" onSubmit={submit}><div className="form-card-top"><span className="eyebrow">{mode==="login"?"WELCOME BACK":"JOIN THE COMMUNITY"}</span><h2>{mode==="login"?"Member login":"Create your account"}</h2><p>{mode==="login"?"Sign in to manage your shoe-care bookings.":"Register to make booking and tracking easier."}</p></div>
    {mode==="signup"&&<><label>Full name<input required value={name} onChange={e=>setName(e.target.value)} placeholder="Your full name"/></label><label>WhatsApp number<input required value={phone} onChange={e=>setPhone(e.target.value)} placeholder="e.g. 064 000 0000"/></label></>}
    <label>Email address<input type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/></label><label>Password<input type="password" minLength="6" required value={password} onChange={e=>setPassword(e.target.value)} placeholder="At least 6 characters"/></label>
    {msg&&<div className="form-message">{msg}</div>}<button className="btn btn-primary btn-full" disabled={busy}>{busy?"Please wait…":mode==="login"?"Sign in":"Create account"} <ArrowRight size={17}/></button>
    <p className="switch-auth">{mode==="login"?"New to NJ Tekkie Wash?":"Already a member?"} <button type="button" onClick={()=>{setMode(mode==="login"?"signup":"login");setMsg("")}}>{mode==="login"?"Create an account":"Sign in"}</button></p>
  </form></main></PageShell>;
}

function Booking({user}) {
  const [form,setForm]=useState({name:"",phone:"",email:user?.email||"",shoe_type:"Low shoes",shoe_color:"Colour",service_type:"Collection and delivery",collection_address:"",delivery_address:"",notes:""});
  const [busy,setBusy]=useState(false),[message,setMessage]=useState(""),[tracking,setTracking]=useState("");
  useEffect(()=>{if(user){setForm(f=>({...f,email:user.email||f.email,name:user.user_metadata?.full_name||f.name,phone:user.user_metadata?.phone||f.phone}))}},[user]);
  const update=(k,v)=>setForm(f=>({...f,[k]:v}));
  const submit=async(e)=>{e.preventDefault();setBusy(true);setMessage("");try{
    if(!user)throw new Error("Please sign in or create a member account before booking.");
    if(!isSupabaseConfigured)throw new Error("Supabase is not connected yet. Finish the setup guide first.");
    const code=`NJ${Date.now().toString().slice(-7)}`;
    const payload = {
  customer_id: user.id,
  tracking_code: code,
  customer_name: form.name,
  phone: form.phone,
  email: form.email,
  shoe_type: form.shoe_type,
  shoe_color: form.shoe_color,
  service_type: form.service_type,
  collection_address: form.collection_address,
  delivery_address: form.delivery_address || null,
  notes: form.notes || null,
  status: "booking_received"
};

const { data, error } = await supabase
  .from("orders")
  .insert(payload)
  .select()
  .single();
    if(error)throw error;setTracking(data.tracking_code);setMessage("Your booking has been submitted successfully.");
  }catch(err){setMessage(err.message)}finally{setBusy(false)}};
  return <PageShell><main className="inner-page container"><SectionTitle kicker="BOOK A COLLECTION" title="Let’s get your shoes booked in." text="Complete the form and we’ll confirm the collection details with you."/><div className="booking-layout"><form className="form-card booking-form" onSubmit={submit}>
    <div className="form-section-title"><span>01</span><b>Your details</b></div><div className="form-grid"><label>Full name<input required value={form.name} onChange={e=>update("name",e.target.value)}/></label><label>WhatsApp number<input required value={form.phone} onChange={e=>update("phone",e.target.value)} placeholder="064 957 8490"/></label><label className="full-field">Email address<input type="email" required value={form.email} onChange={e=>update("email",e.target.value)}/></label></div>
    <div className="form-section-title"><span>02</span><b>Shoe details</b></div><div className="form-grid"><label>Shoe height<select value={form.shoe_type} onChange={e=>update("shoe_type",e.target.value)}><option>Low shoes</option><option>High shoes</option><option>Kids shoes</option></select></label><label>Shoe colour<select value={form.shoe_color} onChange={e=>update("shoe_color",e.target.value)}><option>Colour</option><option>White</option></select></label><label>Service<select value={form.service_type} onChange={e=>update("service_type",e.target.value)}><option>Collection and delivery</option><option>Drop-off / self collection</option></select></label><label>Number of pairs<input type="number" min="1" max="20" defaultValue="1" onChange={e=>update("notes",`Pairs: ${e.target.value}. ${form.notes}`)}/></label></div>
    <div className="form-section-title"><span>03</span><b>Collection details</b></div><div className="form-grid"><label className="full-field">Collection address<textarea required rows="2" value={form.collection_address} onChange={e=>update("collection_address",e.target.value)} placeholder="Street, area and any directions"/></label><label className="full-field">Delivery address<textarea rows="2" value={form.delivery_address} onChange={e=>update("delivery_address",e.target.value)} placeholder="If different from collection address"/></label><label className="full-field">Extra notes<textarea rows="3" value={form.notes} onChange={e=>update("notes",e.target.value)} placeholder="Shoe brand, stains or special instructions"/></label></div>
    {message&&<div className={tracking?"success-box":"form-message"}>{message}{tracking&&<p>Your tracking number: <b>{tracking}</b> — <Link to={`/track?code=${tracking}`}>Track your shoes</Link></p>}</div>}
    <button className="btn btn-primary btn-full" disabled={busy}>{busy?"Submitting…":"Submit booking"} <ArrowRight size={17}/></button><small className="form-note">Submitting a booking does not confirm a collection time. We will contact you to arrange it.</small>
  </form><aside className="booking-aside"><div className="aside-card"><Truck/><h3>Collection made easy</h3><p>We’ll contact you on WhatsApp to confirm collection arrangements and any applicable delivery fee.</p></div><div className="aside-card"><ShieldCheck/><h3>Payment</h3><p>EFT payments only. Payment is due on the collection day, in line with our terms.</p></div><a className="whatsapp-card" href={waLink("Hello NJ Tekkie Wash, I need help with a booking.")} target="_blank" rel="noreferrer"><MessageCircle/><span><b>Need help booking?</b><small>Chat to us on WhatsApp</small></span><ArrowRight/></a></aside></div></main></PageShell>;
}

function Track({user}) {
  const [params]=useSearchParams(), [code,setCode]=useState(params.get("code")||""), [order,setOrder]=useState(null),[error,setError]=useState(""),[busy,setBusy]=useState(false);
  const find=async(e)=>{e?.preventDefault();setBusy(true);setError("");setOrder(null);try{
    if(!user)throw new Error("Please sign in to view your orders.");
    if(!isSupabaseConfigured)throw new Error("The tracking database is not connected yet.");
    const {data,error}=await supabase.from("orders").select("*").eq("tracking_code",code.trim().toUpperCase()).eq("customer_id",user.id).single();if(error)throw error;setOrder(data);
  }catch(err){setError(err.message==="JSON object requested, multiple (or no) rows returned"?"No order found. Check the tracking number.":err.message)}finally{setBusy(false)}};
  useEffect(()=>{if(params.get("code")&&user)find()},[user]);
  useEffect(()=>{if(!order||!supabase)return;const channel=supabase.channel(`order-${order.id}`).on("postgres_changes",{event:"UPDATE",schema:"public",table:"orders",filter:`id=eq.${order.id}`},payload=>setOrder(payload.new)).subscribe();return()=>supabase.removeChannel(channel)},[order?.id]);
  const active=stages.findIndex(s=>s[0]===order?.status);
  return <PageShell><main className="inner-page container"><SectionTitle kicker="ORDER TRACKING" title="Your shoes, step by step." text="Enter your tracking number to see the latest update."/><form className="track-search" onSubmit={find}><Search/><input value={code} onChange={e=>setCode(e.target.value)} placeholder="Enter tracking number (e.g. NJ1234567)" required/><button className="btn btn-primary" disabled={busy}>{busy?"Checking…":"Track order"}</button></form>{error&&<div className="form-message track-error">{error}</div>}
    {order&&<div className="tracking-card"><div className="tracking-top"><div><span className="eyebrow">TRACKING NUMBER</span><h3>{order.tracking_code}</h3></div><span className="status-pill">{statusLabel(order.status)}</span></div><div className="tracking-meta"><span><b>Customer</b>{order.customer_name}</span><span><b>Shoe type</b>{order.shoe_color} {order.shoe_type}</span><span><b>Last updated</b>{new Date(order.updated_at).toLocaleString("en-ZA")}</span></div><div className="timeline">{stages.map((s,i)=><div className={`timeline-item ${i<active?"done":i===active?"current":""}`} key={s[0]}><div className="timeline-marker">{i<active?<Check size={14}/>:i===active?<span/>:null}</div><div><b>{s[1]}</b><p>{s[2]}</p></div></div>)}</div><p className="muted small">Your order status updates automatically when NJ Tekkie Wash updates your booking.</p></div>}
    {!user&&<div className="notice"><UserRound/><div><b>Member sign-in required</b><p><Link to="/login">Sign in or create an account</Link> to securely track your orders.</p></div></div>}</main></PageShell>;
}

function Results() {
  return <PageShell><main className="inner-page container"><SectionTitle kicker="THE CLEAN-UP" title="Before & after." text="A look at the difference a proper clean can make."/><div className="gallery-grid"><div className="gallery-card"><img src="/assets/before-dirty.jpg" alt="Dirty white sneakers before cleaning"/><span className="gallery-tag">BEFORE</span><b>White sneakers — before</b></div><div className="gallery-card"><img src="/assets/after-clean.jpg" alt="Clean white sneakers after cleaning"/><span className="gallery-tag after">AFTER</span><b>White sneakers — after</b></div><div className="gallery-card"><img src="/assets/black-before.jpg" alt="Black shoes before cleaning"/><span className="gallery-tag">BEFORE</span><b>Black shoes — before</b></div><div className="gallery-card"><img src="/assets/black-after.jpg" alt="Black shoes after cleaning"/><span className="gallery-tag after">AFTER</span><b>Black shoes — after</b></div></div><div className="notice"><Camera/><div><b>Want your pair featured?</b><p>Send us your before-and-after pictures on WhatsApp. We’ll ask your permission before publishing customer photos.</p></div></div></main></PageShell>;
}

function Reviews({user}) {
  const [reviews,setReviews]=useState([]),[rating,setRating]=useState(5),[comment,setComment]=useState(""),[orderId,setOrderId]=useState(""),[orders,setOrders]=useState([]),[message,setMessage]=useState(""),[busy,setBusy]=useState(false);
  const load=async()=>{if(!isSupabaseConfigured)return;const {data}=await supabase.from("reviews").select("id,rating,comment,created_at").eq("approved",true).order("created_at",{ascending:false}).limit(30);setReviews(data||[])};
  useEffect(()=>{load();if(user&&supabase)supabase.from("orders").select("id,tracking_code").eq("customer_id",user.id).eq("status","completed").then(({data})=>setOrders(data||[]))},[user]);
  const submit=async(e)=>{e.preventDefault();setBusy(true);setMessage("");try{if(!user)throw new Error("Please sign in before leaving a review.");if(!isSupabaseConfigured)throw new Error("The reviews database is not connected yet.");const {error}=await supabase.from("reviews").insert({customer_id:user.id,order_id:orderId,rating,comment});if(error)throw error;setMessage("Thank you! Your review has been submitted and will appear after approval.");setComment("");setOrderId("");}catch(err){setMessage(err.message)}finally{setBusy(false)}};
  return <PageShell><main className="inner-page container"><SectionTitle kicker="CUSTOMER FEEDBACK" title="Your experience matters." text="Had your shoes cleaned by NJ Tekkie Wash? Share your experience and help others choose with confidence."/><div className="reviews-layout"><div className="reviews-list"><div className="reviews-summary"><div><b>{reviews.length? (reviews.reduce((a,r)=>a+r.rating,0)/reviews.length).toFixed(1):"—"}</b><span>AVERAGE RATING</span></div><div className="stars">{[1,2,3,4,5].map(n=><Star key={n} fill="currentColor"/>)}</div><small>{reviews.length} approved reviews</small></div>{reviews.length?reviews.map(r=><article className="review-card" key={r.id}><div className="review-stars">{Array.from({length:r.rating},(_,i)=><Star key={i} fill="currentColor"/>)}</div><p>“{r.comment}”</p><span>{"NJ Tekkie Wash customer"} · {new Date(r.created_at).toLocaleDateString("en-ZA")}</span></article>):<div className="empty-state"><Star/><b>Be the first to review</b><p>Customer reviews will appear here once approved.</p></div>}</div>
  <form className="form-card review-form" onSubmit={submit}><span className="eyebrow">WRITE A REVIEW</span><h2>How did we do?</h2><p>Reviews are available for completed orders.</p><label>Your completed order<select required value={orderId} onChange={e=>setOrderId(e.target.value)}><option value="">Choose an order</option>{orders.map(o=><option value={o.id}>{o.tracking_code}</option>)}</select></label><div className="rating-select"><span>Your rating</span><div>{[1,2,3,4,5].map(n=><button type="button" aria-label={`${n} stars`} onClick={()=>setRating(n)} className={n<=rating?"selected":""}><Star fill="currentColor"/></button>)}</div></div><label>Your comment<textarea required minLength="8" rows="5" value={comment} onChange={e=>setComment(e.target.value)} placeholder="Tell us about your experience…"/></label>{message&&<div className="form-message">{message}</div>}<button className="btn btn-primary btn-full" disabled={busy||!user}>{busy?"Submitting…":"Submit review"} <ArrowRight size={16}/></button>{!user&&<small>Sign in to leave a review.</small>}</form></div></main></PageShell>;
}

function Account({user,profile,onSignOut}) {
  const [orders,setOrders]=useState([]),[notifications,setNotifications]=useState([]),[permission,setPermission]=useState(typeof Notification==="undefined"?"unsupported":Notification.permission);
  useEffect(()=>{if(!user||!supabase)return;supabase.from("orders").select("*").eq("customer_id",user.id).order("created_at",{ascending:false}).then(({data})=>setOrders(data||[]));supabase.from("notifications").select("*").eq("customer_id",user.id).order("created_at",{ascending:false}).limit(15).then(({data})=>setNotifications(data||[]));const channel=supabase.channel(`customer-notifications-${user.id}`).on("postgres_changes",{event:"INSERT",schema:"public",table:"notifications",filter:`customer_id=eq.${user.id}`},payload=>{setNotifications(old=>[payload.new,...old]);if(typeof Notification!=="undefined"&&Notification.permission==="granted")new Notification(payload.new.title,{body:payload.new.message});}).subscribe();return()=>supabase.removeChannel(channel)},[user]);
  const enableNotifications=async()=>{if(typeof Notification==="undefined"){setPermission("unsupported");return;}const result=await Notification.requestPermission();setPermission(result);};
  return <PageShell><main className="inner-page container"><SectionTitle kicker="MEMBER AREA" title={`Welcome${profile?.full_name?`, ${profile.full_name.split(" ")[0]}`:" back"}.`} text="Your bookings and shoe-care updates in one place."/><div className="account-actions"><Link to="/book" className="btn btn-primary">New booking <ArrowRight/></Link><button className="btn btn-outline" onClick={onSignOut}><LogOut/> Sign out</button></div><h3 className="subheading">Your orders</h3>{orders.length?orders.map(o=><div className="order-row"><div><b>{o.tracking_code}</b><span>{o.shoe_color} {o.shoe_type} · {new Date(o.created_at).toLocaleDateString("en-ZA")}</span></div><span className="status-pill">{statusLabel(o.status)}</span><Link to={`/track?code=${o.tracking_code}`} className="text-link">Track <ArrowRight size={14}/></Link></div>):<div className="empty-state"><Package/><b>No bookings yet</b><p>Your new bookings will show here.</p></div>}<div className="notification-heading"><h3 className="subheading">Notifications</h3><button className="btn btn-outline btn-small" onClick={enableNotifications} disabled={permission==="granted"||permission==="unsupported"}>{permission==="granted"?"Browser alerts enabled":permission==="unsupported"?"Browser alerts unavailable":"Enable browser alerts"}</button></div>{notifications.length?notifications.map(n=><div className="notification-row"><Bell/><div><b>{n.title}</b><p>{n.message}</p><small>{new Date(n.created_at).toLocaleString("en-ZA")}</small></div></div>):<p className="muted">No notifications yet. Updates will appear here when your order changes.</p>}</main></PageShell>;
}

function Admin({user,profile}) {
  const [orders,setOrders]=useState([]),[message,setMessage]=useState(""),[busy,setBusy]=useState("");
  const load=async()=>{if(!supabase)return;const {data,error}=await supabase.from("orders").select("*").order("created_at",{ascending:false});if(error)setMessage(error.message);else setOrders(data||[])};
  useEffect(()=>{load();if(!supabase)return;const c=supabase.channel("admin-orders").on("postgres_changes",{event:"*",schema:"public",table:"orders"},load).subscribe();return()=>supabase.removeChannel(c)},[]);
  const update=async(order,status)=>{setBusy(order.id);setMessage("");try{const stage=stages.find(s=>s[0]===status);const {error}=await supabase.from("orders").update({status,updated_at:new Date().toISOString()}).eq("id",order.id);if(error)throw error;const {error:notifyError}=await supabase.from("notifications").insert({customer_id:order.customer_id,order_id:order.id,title:`Order update: ${stage[1]}`,message:stage[2]});if(notifyError)throw notifyError;setMessage(`${order.tracking_code} updated. Customer notification created.`);await load();}catch(err){setMessage(err.message)}finally{setBusy("")}};
  if(!profile?.is_admin)return <PageShell><main className="inner-page container"><div className="empty-state"><ShieldCheck/><h2>Admin access required</h2><p>This account is not assigned administrator permissions.</p></div></main></PageShell>;
  return <PageShell><main className="inner-page container"><SectionTitle kicker="ADMIN DASHBOARD" title="Manage shoe-care orders." text="Update each order as it moves through collection, washing and delivery."/><div className="admin-toolbar"><span>{orders.length} total orders</span><button className="btn btn-outline btn-small" onClick={load}>Refresh</button></div>{message&&<div className="form-message">{message}</div>}<div className="admin-orders">{orders.map(o=><article className="admin-order" key={o.id}><div className="admin-order-top"><div><b>{o.tracking_code}</b><span>{o.customer_name} · {o.phone}</span></div><span className="status-pill">{statusLabel(o.status)}</span></div><div className="admin-order-details"><span>{o.shoe_color} {o.shoe_type}</span><span>{o.collection_address}</span><span>{new Date(o.created_at).toLocaleString("en-ZA")}</span></div><div className="admin-update"><label>Update progress<select value={o.status} onChange={e=>update(o,e.target.value)} disabled={busy===o.id}>{stages.map(s=><option value={s[0]}>{s[1]}</option>)}</select></label><a className="text-link" href={waLink(`Hi ${o.customer_name}, an update on your NJ Tekkie Wash order ${o.tracking_code}: ${statusLabel(o.status)}.`)} target="_blank" rel="noreferrer"><MessageCircle size={15}/> WhatsApp customer</a></div></article>)}{!orders.length&&<div className="empty-state"><ClipboardList/><b>No orders yet</b><p>New customer bookings will appear here.</p></div>}</div></main></PageShell>;
}

function Contact() {return <PageShell><main className="inner-page container"><SectionTitle kicker="GET IN TOUCH" title="Let’s talk shoe care." text="Questions about pricing, bookings or your order? Contact us."/><div className="contact-grid"><a href={waLink()} target="_blank" rel="noreferrer" className="contact-card"><MessageCircle/><span><b>WhatsApp</b><small>064 957 8490</small></span><ArrowRight/></a><a href="mailto:njtekkiewash@gmail.com" className="contact-card"><Bell/><span><b>Email</b><small>njtekkiewash@gmail.com</small></span><ArrowRight/></a><div className="contact-card"><MapPin/><span><b>Location</b><small>6 Phola Park, Street No. 03, KwaMhlanga 1022</small></span></div></div><div className="notice"><Clock3/><div><b>Collection & delivery</b><p>Collection and delivery are arranged directly with each customer. Please wait for confirmation before travelling or handing over shoes.</p></div></div></main></PageShell>}

function Terms() {return <PageShell><main className="inner-page container"><SectionTitle kicker="PLEASE READ" title="Terms & conditions." text="These guidelines help us provide a reliable service to every customer."/><div className="terms-list">{["Please arrive on time for arranged shoe collections. Late arrivals may affect other customer bookings.","Only EFT payments are accepted.","Collection and delivery are free within a 500m radius.","For distances between 1km and 5km, collection and delivery will cost R100. Confirm the fee when booking.","A 30-minute delay in collection may incur an R10 fee, as communicated in the booking arrangement.","Payment is due on the collection day. This requirement is non-negotiable.","Please follow the agreed collection and delivery arrangements.","All customers are treated equally and according to the same service terms.","Please understand and agree to these terms before proceeding with our services.","Cleaning time is generally 24–48 hours, depending on weather and shoe condition. We will notify you when your shoes are ready."].map((t,i)=><div className="term-item"><span>{String(i+1).padStart(2,"0")}</span><p>{t}</p></div>)}</div><p className="muted">Regards, NJ Tekkie Wash.</p></main></PageShell>}

function App() {
  const [session,setSession]=useState(null),[profile,setProfile]=useState(null),[toast,setToast]=useState("");
  useEffect(()=>{if(!isSupabaseConfigured)return;supabase.auth.getSession().then(({data})=>setSession(data.session));const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,s)=>{setSession(s);});return()=>subscription.unsubscribe()},[]);
  useEffect(()=>{if(!session?.user||!supabase){setProfile(null);return;}supabase.from("profiles").select("*").eq("id",session.user.id).maybeSingle().then(({data})=>setProfile(data||{full_name:session.user.user_metadata?.full_name}));},[session]);
  const signOut=async()=>{if(supabase)await supabase.auth.signOut();setToast("You have signed out.");};
  return <><WelcomeSplash/><Header user={session?.user} profile={profile} onSignOut={signOut}/>{!isSupabaseConfigured&&<div className="setup-banner"><span>Setup required: connect your Supabase project to activate accounts, booking, tracking and reviews.</span><a href="#setup" onClick={e=>{e.preventDefault();window.location.href="/README-SETUP.html"}}>Setup guide <ArrowRight size={14}/></a></div>}<Routes>
    <Route path="/" element={<Home/>}/><Route path="/services" element={<Services/>}/><Route path="/pricing" element={<Pricing/>}/><Route path="/login" element={<AuthPage onAuth={()=>{}}/>}/><Route path="/book" element={<Booking user={session?.user}/>}/><Route path="/track" element={<Track user={session?.user}/>}/><Route path="/results" element={<Results/>}/><Route path="/reviews" element={<Reviews user={session?.user}/>}/><Route path="/account" element={<Account user={session?.user} profile={profile} onSignOut={signOut}/>}/><Route path="/admin" element={<Admin user={session?.user} profile={profile}/>}/><Route path="/contact" element={<Contact/>}/><Route path="/terms" element={<Terms/>}/><Route path="*" element={<Home/>}/>
  </Routes><Toast message={toast} onClose={()=>setToast("")}/></>;
}
export default App;
