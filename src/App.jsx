import { useState, useMemo, useEffect, useRef } from "react";

// ─── Design Tokens ─────────────────────────────────────────────────────────────
const TEAL = "#00B8D4";
const TEAL_DARK = "#0097AF";
const TEAL_LIGHT = "#E0F7FA";

const TYPE_META = {
  "Independent Living": { color: "#16A34A", bg: "#DCFCE7", border: "#86EFAC" },
  "Assisted Living":    { color: "#2563EB", bg: "#DBEAFE", border: "#93C5FD" },
  "Memory Care":        { color: "#9333EA", bg: "#F3E8FF", border: "#C4B5FD" },
  "Skilled Nursing":    { color: "#DC2626", bg: "#FEE2E2", border: "#FCA5A5" },
};

const PHOTO_BG = {
  "Independent Living": "linear-gradient(145deg,#6EE7B7,#34D399)",
  "Assisted Living":    "linear-gradient(145deg,#93C5FD,#60A5FA)",
  "Memory Care":        "linear-gradient(145deg,#DDD6FE,#A78BFA)",
  "Skilled Nursing":    "linear-gradient(145deg,#FECACA,#F87171)",
};

const PIN_W = {
  "Independent Living": 138,
  "Assisted Living":    114,
  "Memory Care":         96,
  "Skilled Nursing":    116,
};

// ─── Seed Data ─────────────────────────────────────────────────────────────────
const SEED = [
  { id:"f1", name:"Serenity Gardens Scottsdale", careType:"Independent Living",
    address:"8200 E. Camelback Rd", city:"Scottsdale", state:"AZ", zip:"85251",
    distance:"1 mi", priceFrom:3000, rating:4.9, reviews:24, bedsAvailable:2,
    tags:["Memory Care","24/7 Staff","Pet Friendly"], phone:"(480) 555-0142",
    description:"Luxury senior living in the heart of Scottsdale with world-class amenities and compassionate care.",
    amenities:["Pool","Fitness Center","Chef Meals","Concierge","Activities"],
    mapX:67, mapY:27, photos:[], partnerId:"premier@aldora.com" },
  { id:"f2", name:"Sunrise Assisted Living", careType:"Assisted Living",
    address:"4500 N. 24th St", city:"Phoenix", state:"AZ", zip:"85016",
    distance:"2 mi", priceFrom:6000, rating:4.9, reviews:24, bedsAvailable:2,
    tags:["Memory Care","24/7 Staff","Pet Friendly"], phone:"(602) 555-0281",
    description:"Personalized assisted living with 24/7 nursing care and engaging daily activities.",
    amenities:["Garden","Library","Beauty Salon","Physical Therapy"],
    mapX:37, mapY:51, photos:[], partnerId:null },
  { id:"f3", name:"Desert Rose Memory Care", careType:"Memory Care",
    address:"1200 W. Carefree Hwy", city:"Phoenix", state:"AZ", zip:"85085",
    distance:"3 mi", priceFrom:6000, rating:4.9, reviews:24, bedsAvailable:2,
    tags:["Memory Care","24/7 Staff","Pet Friendly"], phone:"(602) 555-0399",
    description:"Specialized memory care with dementia-trained staff and a secure, comfortable environment.",
    amenities:["Secure Gardens","Music Therapy","Art Programs","Memory Boxes"],
    mapX:54, mapY:70, photos:[], partnerId:null },
  { id:"f4", name:"Valley View Skilled Nursing", careType:"Skilled Nursing",
    address:"3300 E. McDowell Rd", city:"Phoenix", state:"AZ", zip:"85008",
    distance:"4 mi", priceFrom:8500, rating:4.7, reviews:18, bedsAvailable:5,
    tags:["Rehab","24/7 Nursing","Medicare"], phone:"(602) 555-0421",
    description:"Comprehensive skilled nursing and rehabilitation with Medicare-certified care.",
    amenities:["PT","OT","Speech Therapy","Dialysis","Wound Care"],
    mapX:74, mapY:59, photos:[], partnerId:null },
  { id:"f5", name:"Camelview Active Living", careType:"Independent Living",
    address:"5600 N. Scottsdale Rd", city:"Scottsdale", state:"AZ", zip:"85253",
    distance:"2.5 mi", priceFrom:2500, rating:4.8, reviews:31, bedsAvailable:8,
    tags:["Active Lifestyle","Golf","Pet Friendly"], phone:"(480) 555-0512",
    description:"Vibrant 55+ resort-style community with a packed social calendar and luxury amenities.",
    amenities:["Golf","Pool","Tennis","Fine Dining","Spa"],
    mapX:27, mapY:32, photos:[], partnerId:"premier@aldora.com" },
];

// ─── Shared Primitives ─────────────────────────────────────────────────────────
const Btn = ({ children, onClick, type="button", variant="primary", style:s={}, disabled=false }) => {
  const base = {
    border:"none", cursor: disabled ? "not-allowed" : "pointer",
    borderRadius:8, fontWeight:600, fontFamily:"inherit",
    transition:"background 0.15s, transform 0.1s", ...s,
  };
  const styles = {
    primary: { background: disabled ? "#9CA3AF" : TEAL, color:"#fff" },
    ghost:   { background:"transparent", color:"#374151", border:"1px solid #E5E7EB" },
    outline: { background:"transparent", color:TEAL, border:`1.5px solid ${TEAL}` },
  };
  return (
    <button type={type} onClick={onClick} disabled={disabled}
      style={{ ...base, ...styles[variant] }}
      onMouseEnter={e => { if (!disabled) { e.currentTarget.style.filter = "brightness(0.93)"; e.currentTarget.style.transform = "translateY(-1px)"; }}}
      onMouseLeave={e => { e.currentTarget.style.filter = ""; e.currentTarget.style.transform = ""; }}
    >{children}</button>
  );
};

const Input = ({ label, type="text", value, onChange, placeholder, required=false, autoComplete }) => (
  <div style={{ marginBottom:16 }}>
    {label && <label style={{ display:"block", fontSize:12, fontWeight:600, color:"#374151", marginBottom:6, textTransform:"uppercase", letterSpacing:"0.04em" }}>{label}</label>}
    <input
      type={type} value={value} onChange={e => onChange(e.target.value)}
      placeholder={placeholder} required={required} autoComplete={autoComplete}
      style={{ width:"100%", padding:"10px 14px", border:"1.5px solid #E5E7EB", borderRadius:8,
        fontSize:14, fontFamily:"inherit", boxSizing:"border-box", outline:"none", color:"#111827" }}
      onFocus={e => { e.target.style.borderColor = TEAL; e.target.style.boxShadow = `0 0 0 3px ${TEAL}22`; }}
      onBlur={e => { e.target.style.borderColor = "#E5E7EB"; e.target.style.boxShadow = "none"; }}
    />
  </div>
);

const TypeBadge = ({ type, small }) => {
  const m = TYPE_META[type] || TYPE_META["Independent Living"];
  return (
    <span style={{ background:m.bg, color:m.color, border:`1px solid ${m.border}`,
      fontSize: small ? 11 : 12, fontWeight:600,
      padding: small ? "2px 8px" : "3px 10px", borderRadius:20,
      display:"inline-flex", alignItems:"center", gap:5 }}>
      <span style={{ width:7, height:7, borderRadius:"50%", background:m.color, display:"inline-block" }} />
      {type}
    </span>
  );
};

// ─── Header ────────────────────────────────────────────────────────────────────
function Header({ user, setPage, favCount }) {
  return (
    <header style={{ background:"#fff", borderBottom:"1px solid #EBEBEB",
      height:56, display:"flex", alignItems:"center", padding:"0 24px",
      position:"sticky", top:0, zIndex:200, justifyContent:"space-between" }}>
      {/* Left */}
      <div style={{ display:"flex", alignItems:"center", gap:22 }}>
        <button onClick={() => {}} style={{ display:"flex", alignItems:"center", gap:6, background:"none", border:"none", cursor:"pointer", fontSize:13, color:"#374151", fontFamily:"inherit" }}>
          <svg width="17" height="17" viewBox="0 0 24 24" fill="#3B82F6"><path d="M12 21.593c-.425-.232-8.122-4.626-8.122-9.33C3.878 7.89 7.395 5 11.122 5c1.697 0 3.344.675 4.556 1.813 1.188-1.138 2.826-1.813 4.513-1.813 3.727 0 7.244 2.89 7.244 7.263 0 4.704-7.698 9.098-8.122 9.33L12 21.593z"/></svg>
          Favorites{favCount > 0 && <span style={{ background:TEAL, color:"#fff", borderRadius:10, fontSize:10, padding:"1px 6px", fontWeight:700 }}>{favCount}</span>}
        </button>
        <button style={{ display:"flex", alignItems:"center", gap:6, background:"none", border:"none", cursor:"pointer", fontSize:13, color:"#374151", fontFamily:"inherit" }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6B7280" strokeWidth="2"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>
          Inbox
        </button>
      </div>
      {/* Logo */}
      <div onClick={() => setPage("search")} style={{ position:"absolute", left:"50%", transform:"translateX(-50%)", display:"flex", alignItems:"center", gap:9, cursor:"pointer" }}>
        <div style={{ width:30, height:30, background:TEAL, borderRadius:8, display:"flex", alignItems:"center", justifyContent:"center" }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="white"><path d="M12 21.593c-.425-.232-8.122-4.626-8.122-9.33C3.878 7.89 7.395 5 11.122 5c1.697 0 3.344.675 4.556 1.813 1.188-1.138 2.826-1.813 4.513-1.813 3.727 0 7.244 2.89 7.244 7.263 0 4.704-7.698 9.098-8.122 9.33L12 21.593z"/></svg>
        </div>
        <span style={{ fontSize:20, fontWeight:700, color:"#111827", letterSpacing:"-0.5px" }}>Aldora</span>
      </div>
      {/* Right */}
      <div style={{ display:"flex", alignItems:"center", gap:20 }}>
        {["List a Community","Pricing & Eligibility","Help"].map(lbl => (
          <button key={lbl} style={{ background:"none", border:"none", cursor:"pointer", fontSize:13, color:"#374151", fontFamily:"inherit" }}>{lbl}</button>
        ))}
        {user ? (
          <div style={{ display:"flex", alignItems:"center", gap:10 }}>
            {user.type === "partner" && (
              <Btn variant="ghost" onClick={() => setPage("admin")} style={{ padding:"6px 14px", fontSize:13 }}>Dashboard</Btn>
            )}
            <div style={{ width:33, height:33, borderRadius:"50%", background:TEAL, display:"flex", alignItems:"center", justifyContent:"center", color:"#fff", fontSize:13, fontWeight:700, cursor:"pointer" }}>
              {(user.name||"U")[0].toUpperCase()}
            </div>
          </div>
        ) : (
          <Btn onClick={() => setPage("auth")} style={{ padding:"8px 20px", fontSize:13 }}>Sign in</Btn>
        )}
      </div>
    </header>
  );
}

// ─── SearchBar ─────────────────────────────────────────────────────────────────
function SearchBar({ query, setQuery, typeFilter, setTypeFilter, priceFilter, setPriceFilter, availFilter, setAvailFilter }) {
  const Dropdown = ({ label, val, setVal, opts }) => (
    <div style={{ position:"relative" }}>
      <select value={val} onChange={e => setVal(e.target.value)}
        style={{ padding:"9px 36px 9px 14px", border:`1.5px solid ${val !== "All" ? TEAL : "#E5E7EB"}`,
          borderRadius:8, fontSize:13, color: val !== "All" ? TEAL : "#374151",
          background: val !== "All" ? TEAL_LIGHT : "#fff",
          cursor:"pointer", appearance:"none", fontFamily:"inherit", fontWeight: val !== "All" ? 600 : 400,
          outline:"none", minWidth:120 }}>
        <option value="All">{label}</option>
        {opts.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
      <span style={{ position:"absolute", right:12, top:"50%", transform:"translateY(-50%)", pointerEvents:"none", color:"#9CA3AF", fontSize:10 }}>▼</span>
    </div>
  );

  return (
    <div style={{ background:"#fff", borderBottom:"1px solid #EBEBEB", padding:"10px 24px",
      display:"flex", gap:10, alignItems:"center", flexWrap:"wrap", position:"sticky", top:56, zIndex:100 }}>
      <div style={{ display:"flex", alignItems:"center", border:"1.5px solid #E5E7EB", borderRadius:10,
        overflow:"hidden", flex:"0 0 340px", background:"#FAFAFA" }}>
        <input value={query} onChange={e => setQuery(e.target.value)}
          placeholder="Memory Care · Phoenix · Pet Friendly"
          style={{ flex:1, padding:"10px 14px", border:"none", fontSize:13, background:"transparent",
            outline:"none", fontFamily:"inherit", color:"#374151" }} />
        <div style={{ width:42, height:"100%", background:TEAL, display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer", padding:"10px 12px" }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
        </div>
      </div>
      <Dropdown label="Care Type" val={typeFilter} setVal={setTypeFilter} opts={Object.keys(TYPE_META)} />
      <Dropdown label="Monthly Cost" val={priceFilter} setVal={setPriceFilter} opts={["Under $4k","$4k–$7k","$7k+"]} />
      <Dropdown label="Availability" val={availFilter} setVal={setAvailFilter} opts={["Available Now"]} />
      <div style={{ display:"flex", alignItems:"center", gap:6, padding:"9px 14px", border:"1.5px solid #E5E7EB",
        borderRadius:8, cursor:"pointer", fontSize:13, color:"#374151" }}>
        More <span style={{ fontSize:9, color:"#9CA3AF" }}>▼</span>
      </div>
      <Btn style={{ padding:"9px 20px", fontSize:13, marginLeft:"auto", whiteSpace:"nowrap" }}>Save Search</Btn>
    </div>
  );
}

// ─── Facility Card ─────────────────────────────────────────────────────────────
function FacilityCard({ f, isFav, onFav, isHot, onHover, onLeave }) {
  return (
    <div onMouseEnter={onHover} onMouseLeave={onLeave}
      style={{ background:"#fff", border:`1.5px solid ${isHot ? TEAL : "#EBEBEB"}`,
        borderRadius:14, marginBottom:14, overflow:"hidden", cursor:"pointer",
        boxShadow: isHot ? `0 6px 20px ${TEAL}33` : "0 1px 4px rgba(0,0,0,0.06)",
        transition:"border-color 0.15s, box-shadow 0.15s, transform 0.15s",
        transform: isHot ? "translateY(-2px)" : "none" }}>
      {/* Photo area */}
      <div style={{ position:"relative", height:195, background:PHOTO_BG[f.careType] }}>
        {f.photos && f.photos[0]
          ? <img src={f.photos[0].url} alt={f.name} style={{ width:"100%", height:"100%", objectFit:"cover" }} />
          : <div style={{ width:"100%", height:"100%", display:"flex", alignItems:"center", justifyContent:"center", opacity:0.5 }}>
              <svg width="56" height="56" viewBox="0 0 24 24" fill="white"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg>
            </div>
        }
        {/* Top gradient overlay */}
        <div style={{ position:"absolute", top:0, left:0, right:0, height:60, background:"linear-gradient(180deg,rgba(0,0,0,0.25),transparent)" }} />
        {/* Sort icon */}
        <div style={{ position:"absolute", top:10, left:10, background:"rgba(255,255,255,0.2)", backdropFilter:"blur(4px)", borderRadius:6, padding:"4px 8px", color:"white", fontSize:12, border:"1px solid rgba(255,255,255,0.3)" }}>
          <svg width="10" height="10" viewBox="0 0 24 24" fill="white"><path d="M3 18h6v-2H3v2zm0-5h12v-2H3v2zm0-7v2h18V6H3z"/></svg>
        </div>
        {/* Favorite */}
        <button onClick={e => { e.stopPropagation(); onFav(); }}
          style={{ position:"absolute", top:10, right:10, width:34, height:34, borderRadius:"50%",
            background:"rgba(255,255,255,0.9)", border:"none", cursor:"pointer",
            display:"flex", alignItems:"center", justifyContent:"center",
            boxShadow:"0 2px 8px rgba(0,0,0,0.15)", transition:"transform 0.15s" }}
          onMouseEnter={e => e.currentTarget.style.transform = "scale(1.15)"}
          onMouseLeave={e => e.currentTarget.style.transform = "scale(1)"}>
          <svg width="16" height="16" viewBox="0 0 24 24"
            fill={isFav ? "#EF4444" : "none"} stroke={isFav ? "#EF4444" : "#6B7280"} strokeWidth="2">
            <path d="M12 21.593c-.425-.232-8.122-4.626-8.122-9.33C3.878 7.89 7.395 5 11.122 5c1.697 0 3.344.675 4.556 1.813 1.188-1.138 2.826-1.813 4.513-1.813 3.727 0 7.244 2.89 7.244 7.263 0 4.704-7.698 9.098-8.122 9.33L12 21.593z"/>
          </svg>
        </button>
        {/* Available badge */}
        {f.bedsAvailable > 0 && (
          <div style={{ position:"absolute", bottom:10, left:10, background:"rgba(0,0,0,0.55)", backdropFilter:"blur(4px)", borderRadius:20, padding:"3px 10px", color:"#fff", fontSize:11, fontWeight:600 }}>
            🔥 {f.bedsAvailable} Bed{f.bedsAvailable>1?"s":""} Available
          </div>
        )}
      </div>

      {/* Card Body */}
      <div style={{ padding:"14px 16px 16px" }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:6 }}>
          <div>
            <TypeBadge type={f.careType} small />
          </div>
          <div style={{ display:"flex", alignItems:"center", gap:4, flexShrink:0, marginLeft:8 }}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="#F59E0B"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
            <span style={{ fontSize:13, fontWeight:600, color:"#374151" }}>{f.rating}</span>
            <span style={{ fontSize:12, color:"#9CA3AF" }}>({f.reviews})</span>
          </div>
        </div>

        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:8 }}>
          <div style={{ fontSize:15, fontWeight:700, color:"#111827", lineHeight:1.35, flex:1 }}>{f.name}</div>
          <div style={{ fontSize:14, fontWeight:700, color:"#374151", whiteSpace:"nowrap", marginLeft:10, flexShrink:0 }}>
            From ${f.priceFrom.toLocaleString()}/mo
          </div>
        </div>

        {/* Tags */}
        <div style={{ display:"flex", flexWrap:"wrap", gap:5, marginBottom:8 }}>
          {f.tags.slice(0,3).map(t => (
            <span key={t} style={{ fontSize:11, color:TEAL_DARK, background:TEAL_LIGHT,
              padding:"2px 9px", borderRadius:20, fontWeight:500 }}>{t}</span>
          ))}
        </div>

        <div style={{ fontSize:12, color:"#9CA3AF", marginBottom:12 }}>
          {f.city}, {f.state} · {f.distance} away
        </div>

        <Btn onClick={e => e.stopPropagation()} style={{ width:"100%", padding:"10px", fontSize:12, letterSpacing:"0.06em", borderRadius:8 }}>
          CHECK AVAILABILITY
        </Btn>
      </div>
    </div>
  );
}

// ─── Map View (SVG Phoenix/Scottsdale map) ─────────────────────────────────────
function MapView({ facilities, hotId, setHotId, setSelectedId }) {
  const W = 800, H = 700;
  const toX = p => (p / 100) * W;
  const toY = p => (p / 100) * H;

  return (
    <div style={{ position:"relative", width:"100%", height:"100%", overflow:"hidden", background:"#F2EFE6" }}>
      {/* Legend */}
      <div style={{ position:"absolute", top:12, right:12, background:"rgba(255,255,255,0.96)", borderRadius:10,
        padding:"10px 14px", boxShadow:"0 2px 12px rgba(0,0,0,0.1)", zIndex:10, display:"flex", gap:14, flexWrap:"wrap" }}>
        {Object.entries(TYPE_META).map(([type, m]) => (
          <div key={type} style={{ display:"flex", alignItems:"center", gap:6 }}>
            <span style={{ width:10, height:10, borderRadius:"50%", background:m.color, display:"inline-block", flexShrink:0 }} />
            <span style={{ fontSize:11, color:"#374151", fontWeight:500 }}>{type}</span>
          </div>
        ))}
      </div>

      {/* Map controls */}
      <div style={{ position:"absolute", bottom:20, right:14, display:"flex", flexDirection:"column", gap:2, zIndex:10 }}>
        {["+","−"].map(s => (
          <div key={s} style={{ width:32, height:32, background:"#fff", borderRadius:4, display:"flex",
            alignItems:"center", justifyContent:"center", cursor:"pointer", fontSize:18, fontWeight:300,
            boxShadow:"0 2px 6px rgba(0,0,0,0.12)", color:"#374151", userSelect:"none" }}>{s}</div>
        ))}
      </div>

      <svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice">
        {/* Base */}
        <rect width={W} height={H} fill="#F2EFE6" />

        {/* ── Parks & green areas ── */}
        <rect x="275" y="235" width="145" height="110" rx="6" fill="#C5DFB2" />
        <text x="347" y="298" textAnchor="middle" fontSize="9" fill="#5A7A45" fontFamily="sans-serif" fontWeight="600">Steele Indian School Park</text>
        <rect x="480" y="355" width="90" height="65" rx="5" fill="#C5DFB2" />
        <text x="525" y="388" textAnchor="middle" fontSize="8" fill="#5A7A45" fontFamily="sans-serif">Papago Park</text>
        <rect x="620" y="60" width="120" height="80" rx="5" fill="#D1EBB8" />
        <rect x="60" y="580" width="100" height="60" rx="5" fill="#C5DFB2" />

        {/* ── Arizona Canal (blue line) ── */}
        <path d="M0 190 Q200 185 420 195 Q500 200 600 185 Q680 178 800 185" fill="none" stroke="#A8D5F0" strokeWidth="4" strokeLinecap="round" />

        {/* ── Freeways ── */}
        {/* I-17 (N-S, left) */}
        <line x1="170" y1="0" x2="170" y2={H} stroke="#E8A020" strokeWidth="9" />
        <line x1="170" y1="0" x2="170" y2={H} stroke="white" strokeWidth="3" strokeDasharray="10 8" opacity="0.4" />
        {/* SR-51 (N-S, center) */}
        <line x1="455" y1="0" x2="455" y2="420" stroke="#E8A020" strokeWidth="7" />
        <line x1="455" y1="0" x2="455" y2="420" stroke="white" strokeWidth="2.5" strokeDasharray="8 6" opacity="0.4" />
        {/* I-10 (E-W, bottom) */}
        <line x1="0" y1="620" x2={W} y2="620" stroke="#E8A020" strokeWidth="9" />
        <line x1="0" y1="620" x2={W} y2="620" stroke="white" strokeWidth="3" strokeDasharray="10 8" opacity="0.4" />
        {/* Loop 101 (right side) */}
        <line x1="680" y1="0" x2="680" y2={H} stroke="#E8A020" strokeWidth="7" />

        {/* ── Major E-W arterials ── */}
        {[["Bell Rd", 85], ["Greenway Pkwy", 140], ["Camelback Rd", 265], ["Indian School Rd", 345], ["McDowell Rd", 420], ["Thomas Rd", 470], ["Washington St", 545]].map(([name, y]) => (
          <g key={name}>
            <line x1="0" y1={y} x2={W} y2={y} stroke="white" strokeWidth={name.includes("Camelback") || name.includes("McDowell") ? 7 : 5} />
            <line x1="0" y1={y} x2={W} y2={y} stroke="#D8D0C0" strokeWidth="0.5" />
            <text x="8" y={y - 3} fontSize="9" fill="#9B9280" fontFamily="sans-serif">{name}</text>
          </g>
        ))}

        {/* ── Major N-S arterials ── */}
        {[["43rd Ave", 85], ["19th Ave", 210], ["7th Ave", 290], ["Central", 350], ["7th St", 410], ["24th St", 455], ["Scottsdale Rd", 575], ["Hayden Rd", 630]].map(([name, x]) => (
          <g key={name}>
            <line x1={x} y1="0" x2={x} y2={H} stroke="white" strokeWidth={name === "Scottsdale Rd" || name === "Central" ? 7 : 5} />
            <line x1={x} y1="0" x2={x} y2={H} stroke="#D8D0C0" strokeWidth="0.5" />
            <text x={x+3} y="14" fontSize="8" fill="#9B9280" fontFamily="sans-serif" transform={`rotate(-90, ${x+3}, 14)`}>{name}</text>
          </g>
        ))}

        {/* Minor streets (light grid) */}
        {[130, 240, 310, 380, 440, 510, 490].map(y => (
          <line key={y} x1="0" y1={y} x2={W} y2={y} stroke="white" strokeWidth="2.5" opacity="0.7" />
        ))}
        {[50, 150, 250, 330, 490, 540, 600, 660].map(x => (
          <line key={x} x1={x} y1="0" x2={x} y2={H} stroke="white" strokeWidth="2.5" opacity="0.7" />
        ))}

        {/* ── Freeway Badges ── */}
        {/* I-17 */}
        <rect x="153" y="108" width="34" height="26" rx="5" fill="#003087" />
        <text x="170" y="118" textAnchor="middle" fontSize="7" fill="white" fontFamily="sans-serif" fontWeight="700">INTER</text>
        <text x="170" y="128" textAnchor="middle" fontSize="11" fill="white" fontFamily="sans-serif" fontWeight="800">17</text>
        {/* SR-51 */}
        <rect x="440" y="166" width="30" height="24" rx="4" fill="#006400" />
        <text x="455" y="180" textAnchor="middle" fontSize="10" fill="white" fontFamily="sans-serif" fontWeight="700">51</text>
        {/* I-10 */}
        <rect x="112" y="606" width="34" height="26" rx="5" fill="#003087" />
        <text x="129" y="616" textAnchor="middle" fontSize="7" fill="white" fontFamily="sans-serif" fontWeight="700">INTER</text>
        <text x="129" y="626" textAnchor="middle" fontSize="11" fill="white" fontFamily="sans-serif" fontWeight="800">10</text>

        {/* ── Facility Pins ── */}
        {facilities.map(f => {
          const m = TYPE_META[f.careType] || TYPE_META["Independent Living"];
          const x = toX(f.mapX), y = toY(f.mapY);
          const w = PIN_W[f.careType] || 110;
          const isHot = hotId === f.id;
          const scale = isHot ? 1.12 : 1;

          return (
            <g key={f.id}
              transform={`translate(${x}, ${y}) scale(${scale}) translate(${-x}, ${-y})`}
              style={{ cursor:"pointer", transition:"transform 0.15s" }}
              onClick={() => setSelectedId(fid => fid === f.id ? null : f.id)}
              onMouseEnter={() => setHotId(f.id)}
              onMouseLeave={() => setHotId(null)}>
              {/* Shadow */}
              <ellipse cx={x} cy={y + 24} rx={w / 2 - 4} ry={5} fill="rgba(0,0,0,0.18)" />
              {/* Pill */}
              <rect x={x - w/2} y={y - 18} width={w} height={30} rx={15}
                fill={isHot ? m.color : "#fff"}
                stroke={m.color} strokeWidth={isHot ? 0 : 2}
                style={{ filter: isHot ? "drop-shadow(0 4px 8px rgba(0,0,0,0.25))" : "drop-shadow(0 2px 5px rgba(0,0,0,0.18))" }}
              />
              {/* Pointer */}
              <polygon points={`${x-6},${y+12} ${x+6},${y+12} ${x},${y+20}`}
                fill={isHot ? m.color : "#fff"} stroke={isHot ? "none" : m.color} strokeWidth={isHot ? 0 : 2} />
              {/* Dot */}
              <circle cx={x - w/2 + 16} cy={y - 3} r={5} fill={isHot ? "rgba(255,255,255,0.85)" : m.color} />
              {/* Label */}
              <text x={x - w/2 + 27} y={y + 2}
                fontSize="10.5" fontFamily="sans-serif" fontWeight="700"
                fill={isHot ? "#fff" : m.color}
                dominantBaseline="middle">{f.careType}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

// ─── Search Page ───────────────────────────────────────────────────────────────
function SearchPage({ user, setPage, facilities, setFacilities }) {
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [priceFilter, setPriceFilter] = useState("All");
  const [availFilter, setAvailFilter] = useState("All");
  const [favs, setFavs] = useState(new Set());
  const [hotId, setHotId] = useState(null);
  const [selectedId, setSelectedId] = useState(null);

  const filtered = useMemo(() => {
    return facilities.filter(f => {
      const q = query.toLowerCase();
      if (q && !f.name.toLowerCase().includes(q) && !f.city.toLowerCase().includes(q)
        && !f.careType.toLowerCase().includes(q) && !f.tags.some(t => t.toLowerCase().includes(q))) return false;
      if (typeFilter !== "All" && f.careType !== typeFilter) return false;
      if (priceFilter === "Under $4k" && f.priceFrom >= 4000) return false;
      if (priceFilter === "$4k–$7k" && (f.priceFrom < 4000 || f.priceFrom > 7000)) return false;
      if (priceFilter === "$7k+" && f.priceFrom < 7000) return false;
      if (availFilter === "Available Now" && f.bedsAvailable < 1) return false;
      return true;
    });
  }, [facilities, query, typeFilter, priceFilter, availFilter]);

  const toggleFav = id => setFavs(p => { const n = new Set(p); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const HEADER_H = 120;

  return (
    <div style={{ fontFamily:"'Plus Jakarta Sans',-apple-system,sans-serif", background:"#F9FAFB" }}>
      <Header user={user} setPage={setPage} favCount={favs.size} />
      <SearchBar query={query} setQuery={setQuery} typeFilter={typeFilter} setTypeFilter={setTypeFilter}
        priceFilter={priceFilter} setPriceFilter={setPriceFilter} availFilter={availFilter} setAvailFilter={setAvailFilter} />

      <div style={{ display:"flex", height:`calc(100vh - ${HEADER_H}px)` }}>
        {/* Listing panel */}
        <div style={{ width:470, overflowY:"auto", borderRight:"1px solid #E5E7EB", background:"#fff",
          display:"flex", flexDirection:"column" }}>
          {/* Panel header */}
          <div style={{ padding:"14px 18px 10px", borderBottom:"1px solid #F3F4F6",
            display:"flex", justifyContent:"space-between", alignItems:"center", background:"#fff",
            position:"sticky", top:0, zIndex:5 }}>
            <div>
              <span style={{ fontSize:15, fontWeight:700, color:"#111827" }}>Senior Living Options in Phoenix</span>
              <span style={{ fontSize:12, color:"#9CA3AF", marginLeft:8 }}>{filtered.length} results</span>
            </div>
            <div style={{ display:"flex", gap:6 }}>
              <Btn variant="ghost" style={{ padding:"5px 10px", fontSize:12, borderRadius:6 }}>
                Close ✕
              </Btn>
              <Btn variant="ghost" style={{ padding:"5px 10px", fontSize:12, borderRadius:6 }}>
                Expand ⤢
              </Btn>
            </div>
          </div>
          {/* Cards */}
          <div style={{ padding:"14px 16px", flex:1 }}>
            {filtered.length === 0
              ? <div style={{ textAlign:"center", padding:"48px 0", color:"#9CA3AF", fontSize:14 }}>No facilities match your filters.</div>
              : filtered.map(f => (
                  <FacilityCard key={f.id} f={f}
                    isFav={favs.has(f.id)} onFav={() => toggleFav(f.id)}
                    isHot={hotId === f.id}
                    onHover={() => setHotId(f.id)} onLeave={() => setHotId(null)} />
                ))}
          </div>
        </div>

        {/* Map panel */}
        <div style={{ flex:1, position:"relative" }}>
          <MapView facilities={filtered} hotId={hotId}
            setHotId={setHotId} setSelectedId={setSelectedId} />
        </div>
      </div>
    </div>
  );
}

// ─── Auth Page ─────────────────────────────────────────────────────────────────
function AuthPage({ setPage, onLogin }) {
  const [mode, setMode] = useState("signin");
  const [role, setRole] = useState("customer");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [phone, setPhone] = useState("");

  const RoleCard = ({ val, icon, title, sub }) => (
    <div onClick={() => setRole(val)}
      style={{ border:`2px solid ${role===val ? TEAL : "#E5E7EB"}`, borderRadius:12,
        padding:"16px 14px", cursor:"pointer", textAlign:"center",
        background: role===val ? TEAL_LIGHT : "#fff", transition:"all 0.15s" }}>
      <div style={{ fontSize:28, marginBottom:6 }}>{icon}</div>
      <div style={{ fontSize:13, fontWeight:700, color: role===val ? TEAL_DARK : "#374151" }}>{title}</div>
      <div style={{ fontSize:11, color:"#9CA3AF", marginTop:3, lineHeight:1.4 }}>{sub}</div>
    </div>
  );

  const handleSubmit = e => {
    e.preventDefault();
    const userType = mode === "signup" ? role : (email.includes("partner") || email.includes("admin") || email.includes("premier") ? "partner" : "customer");
    onLogin({ name: name || email.split("@")[0], email, type: userType, company });
    if (userType === "partner") setPage("admin");
    else setPage("search");
  };

  return (
    <div style={{ minHeight:"100vh", background:"linear-gradient(160deg, #E0F7FA 0%, #F9FAFB 50%)",
      fontFamily:"'Plus Jakarta Sans',-apple-system,sans-serif", display:"flex", flexDirection:"column" }}>
      {/* Mini header */}
      <div style={{ background:"rgba(255,255,255,0.8)", backdropFilter:"blur(8px)",
        borderBottom:"1px solid #EBEBEB", padding:"14px 28px" }}>
        <button onClick={() => setPage("search")} style={{ display:"flex", alignItems:"center", gap:9, background:"none", border:"none", cursor:"pointer" }}>
          <div style={{ width:28, height:28, background:TEAL, borderRadius:7, display:"flex", alignItems:"center", justifyContent:"center" }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="white"><path d="M12 21.593c-.425-.232-8.122-4.626-8.122-9.33C3.878 7.89 7.395 5 11.122 5c1.697 0 3.344.675 4.556 1.813 1.188-1.138 2.826-1.813 4.513-1.813 3.727 0 7.244 2.89 7.244 7.263 0 4.704-7.698 9.098-8.122 9.33L12 21.593z"/></svg>
          </div>
          <span style={{ fontSize:18, fontWeight:700, color:"#111827" }}>Aldora</span>
        </button>
      </div>

      <div style={{ flex:1, display:"flex", alignItems:"center", justifyContent:"center", padding:"32px 16px" }}>
        <div style={{ background:"#fff", borderRadius:20, padding:40, width:"100%", maxWidth:460,
          boxShadow:"0 8px 40px rgba(0,0,0,0.1)" }}>

          {/* Tabs */}
          <div style={{ display:"flex", marginBottom:28, borderBottom:"2px solid #F3F4F6" }}>
            {[["signin","Sign In"],["signup","Create Account"]].map(([v,lbl]) => (
              <button key={v} onClick={() => setMode(v)}
                style={{ flex:1, padding:"10px", background:"none", border:"none", cursor:"pointer",
                  fontSize:14, fontWeight:600, fontFamily:"inherit",
                  color: mode===v ? TEAL : "#9CA3AF",
                  borderBottom: `2px solid ${mode===v ? TEAL : "transparent"}`,
                  marginBottom:-2, transition:"color 0.15s" }}>
                {lbl}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit}>
            {mode === "signup" && (
              <>
                <p style={{ fontSize:13, fontWeight:600, color:"#374151", marginBottom:12 }}>I am a…</p>
                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:22 }}>
                  <RoleCard val="customer" icon="🙋" title="Looking for care" sub="For seniors & families searching communities" />
                  <RoleCard val="partner" icon="🏢" title="Facility Manager" sub="List and manage your senior community" />
                </div>
                <Input label="Full Name" value={name} onChange={setName} placeholder="Jane Doe" required />
                {role === "partner" && (
                  <>
                    <Input label="Company / Facility Name" value={company} onChange={setCompany} placeholder="Premier Senior Communities" required />
                    <Input label="Phone" type="tel" value={phone} onChange={setPhone} placeholder="(555) 000-0000" />
                  </>
                )}
              </>
            )}
            {mode === "signin" && (
              <div style={{ fontSize:12, color:"#9CA3AF", background:"#F9FAFB", borderRadius:8, padding:"8px 12px", marginBottom:18, lineHeight:1.5 }}>
                💡 Use an email containing <strong>partner</strong> or <strong>premier</strong> to log into the partner dashboard
              </div>
            )}
            <Input label="Email Address" type="email" value={email} onChange={setEmail} placeholder="you@example.com" required autoComplete="email" />
            <Input label="Password" type="password" value={password} onChange={setPassword} placeholder="••••••••" required autoComplete={mode==="signin" ? "current-password" : "new-password"} />
            <Btn type="submit" style={{ width:"100%", padding:"13px", fontSize:15, borderRadius:10, marginTop:4 }}>
              {mode === "signin" ? "Sign In" : "Create Account"}
            </Btn>
          </form>

          <div style={{ textAlign:"center", marginTop:18, fontSize:13, color:"#9CA3AF" }}>
            {mode === "signin"
              ? <>Don't have an account? <button onClick={() => setMode("signup")} style={{ color:TEAL, background:"none", border:"none", cursor:"pointer", fontWeight:600, fontFamily:"inherit" }}>Sign up</button></>
              : <>Already have an account? <button onClick={() => setMode("signin")} style={{ color:TEAL, background:"none", border:"none", cursor:"pointer", fontWeight:600, fontFamily:"inherit" }}>Sign in</button></>
            }
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Admin Dashboard ───────────────────────────────────────────────────────────
function AdminDashboard({ user, setPage, facilities, onAddFacility }) {
  const [tab, setTab] = useState("dashboard");
  const myListings = facilities.filter(f => f.partnerId === user?.email || f.partnerId === "premier@aldora.com");
  const [success, setSuccess] = useState("");

  const handleAdd = (newF) => {
    onAddFacility(newF);
    setSuccess("Listing published successfully! It will appear in search results shortly.");
    setTab("facilities");
    setTimeout(() => setSuccess(""), 4000);
  };

  const NAV = [
    { id:"dashboard", icon:<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>, label:"Dashboard" },
    { id:"facilities", icon:<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>, label:"My Listings" },
    { id:"add", icon:<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>, label:"Add Listing" },
    { id:"settings", icon:<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/></svg>, label:"Settings" },
  ];

  return (
    <div style={{ minHeight:"100vh", display:"flex", fontFamily:"'Plus Jakarta Sans',-apple-system,sans-serif", background:"#F9FAFB" }}>
      {/* Sidebar */}
      <aside style={{ width:240, background:"#fff", borderRight:"1px solid #EBEBEB", display:"flex", flexDirection:"column", position:"fixed", top:0, bottom:0 }}>
        <div style={{ padding:"20px 20px 16px", borderBottom:"1px solid #F3F4F6" }}>
          <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:12 }}>
            <div style={{ width:28, height:28, background:TEAL, borderRadius:7, display:"flex", alignItems:"center", justifyContent:"center" }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="white"><path d="M12 21.593c-.425-.232-8.122-4.626-8.122-9.33C3.878 7.89 7.395 5 11.122 5c1.697 0 3.344.675 4.556 1.813 1.188-1.138 2.826-1.813 4.513-1.813 3.727 0 7.244 2.89 7.244 7.263 0 4.704-7.698 9.098-8.122 9.33L12 21.593z"/></svg>
            </div>
            <span style={{ fontSize:16, fontWeight:700, color:"#111827" }}>Aldora</span>
          </div>
          <div style={{ fontSize:11, color:"#9CA3AF", fontWeight:600, textTransform:"uppercase", letterSpacing:"0.06em" }}>Partner Portal</div>
          <div style={{ marginTop:8, display:"flex", alignItems:"center", gap:8 }}>
            <div style={{ width:32, height:32, borderRadius:"50%", background:TEAL, display:"flex", alignItems:"center", justifyContent:"center", color:"#fff", fontSize:13, fontWeight:700, flexShrink:0 }}>
              {(user?.name||"P")[0].toUpperCase()}
            </div>
            <div>
              <div style={{ fontSize:12, fontWeight:600, color:"#111827" }}>{user?.name || "Partner"}</div>
              <div style={{ fontSize:11, color:"#9CA3AF" }}>{user?.email}</div>
            </div>
          </div>
        </div>

        <nav style={{ padding:"12px 10px", flex:1 }}>
          {NAV.map(item => (
            <button key={item.id} onClick={() => setTab(item.id)}
              style={{ width:"100%", padding:"10px 14px", marginBottom:2,
                background: tab===item.id ? TEAL_LIGHT : "none",
                border:"none", borderRadius:8, textAlign:"left", cursor:"pointer",
                fontSize:13, fontWeight: tab===item.id ? 600 : 400,
                color: tab===item.id ? TEAL_DARK : "#374151",
                display:"flex", alignItems:"center", gap:10, fontFamily:"inherit",
                transition:"background 0.1s" }}>
              <span style={{ color: tab===item.id ? TEAL : "#6B7280" }}>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <div style={{ padding:"12px 10px", borderTop:"1px solid #F3F4F6" }}>
          <button onClick={() => setPage("search")}
            style={{ width:"100%", padding:"9px 14px", background:"none", border:"1px solid #E5E7EB",
              borderRadius:8, cursor:"pointer", fontSize:13, color:"#6B7280", fontFamily:"inherit",
              display:"flex", alignItems:"center", gap:8 }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15 18 9 12 15 6"/></svg>
            Back to Search
          </button>
        </div>
      </aside>

      {/* Main */}
      <div style={{ marginLeft:240, flex:1, display:"flex", flexDirection:"column" }}>
        {/* Top bar */}
        <div style={{ background:"#fff", borderBottom:"1px solid #EBEBEB", padding:"16px 32px",
          display:"flex", justifyContent:"space-between", alignItems:"center", position:"sticky", top:0, zIndex:10 }}>
          <div>
            <h1 style={{ margin:0, fontSize:20, fontWeight:700, color:"#111827" }}>
              {tab==="dashboard" && "Dashboard"}
              {tab==="facilities" && "My Listings"}
              {tab==="add" && "Add New Listing"}
              {tab==="settings" && "Account Settings"}
            </h1>
            <p style={{ margin:"2px 0 0", fontSize:12, color:"#9CA3AF" }}>Welcome back, {user?.name || "Partner"}</p>
          </div>
          {tab !== "add" && (
            <Btn onClick={() => setTab("add")} style={{ padding:"9px 20px", fontSize:13 }}>+ Add Listing</Btn>
          )}
        </div>

        <div style={{ padding:32, flex:1 }}>
          {/* Success toast */}
          {success && (
            <div style={{ background:"#DCFCE7", border:"1px solid #86EFAC", borderRadius:10, padding:"12px 18px",
              marginBottom:20, fontSize:13, color:"#15803D", fontWeight:500, display:"flex", gap:8 }}>
              ✅ {success}
            </div>
          )}

          {/* ── Dashboard Tab ── */}
          {tab === "dashboard" && (
            <>
              <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:16, marginBottom:28 }}>
                {[
                  { label:"Total Listings", val:myListings.length, icon:"🏢", color:TEAL },
                  { label:"Views This Month", val:"1,247", icon:"👁️", color:"#8B5CF6" },
                  { label:"Inquiries", val:"38", icon:"💬", color:"#16A34A" },
                  { label:"Avg Rating", val:"4.9 ★", icon:"⭐", color:"#D97706" },
                ].map(s => (
                  <div key={s.label} style={{ background:"#fff", borderRadius:14, padding:"20px 22px", boxShadow:"0 1px 4px rgba(0,0,0,0.06)" }}>
                    <div style={{ fontSize:26, marginBottom:8 }}>{s.icon}</div>
                    <div style={{ fontSize:26, fontWeight:800, color:s.color, lineHeight:1 }}>{s.val}</div>
                    <div style={{ fontSize:12, color:"#9CA3AF", marginTop:4 }}>{s.label}</div>
                  </div>
                ))}
              </div>
              <div style={{ background:"#fff", borderRadius:14, padding:24, boxShadow:"0 1px 4px rgba(0,0,0,0.06)" }}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:18 }}>
                  <h3 style={{ margin:0, fontSize:15, fontWeight:700 }}>Your Listings</h3>
                </div>
                <ListingsTable listings={myListings} />
              </div>
            </>
          )}

          {/* ── Facilities Tab ── */}
          {tab === "facilities" && (
            <div style={{ background:"#fff", borderRadius:14, padding:24, boxShadow:"0 1px 4px rgba(0,0,0,0.06)" }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:18 }}>
                <h3 style={{ margin:0, fontSize:15, fontWeight:700 }}>All Listings ({myListings.length})</h3>
              </div>
              <ListingsTable listings={myListings} />
            </div>
          )}

          {/* ── Add Listing Tab ── */}
          {tab === "add" && (
            <div style={{ background:"#fff", borderRadius:14, padding:32, boxShadow:"0 1px 4px rgba(0,0,0,0.06)", maxWidth:820 }}>
              <AddListingForm partnerEmail={user?.email} onAdd={handleAdd} />
            </div>
          )}

          {/* ── Settings Tab ── */}
          {tab === "settings" && (
            <div style={{ maxWidth:600 }}>
              <div style={{ background:"#fff", borderRadius:14, padding:32, boxShadow:"0 1px 4px rgba(0,0,0,0.06)" }}>
                <h3 style={{ margin:"0 0 22px", fontSize:15, fontWeight:700 }}>Profile Information</h3>
                <div style={{ display:"flex", alignItems:"center", gap:18, marginBottom:24, padding:16, background:"#F9FAFB", borderRadius:10 }}>
                  <div style={{ width:60, height:60, borderRadius:"50%", background:TEAL, display:"flex", alignItems:"center", justifyContent:"center", color:"#fff", fontSize:22, fontWeight:700, flexShrink:0 }}>
                    {(user?.name||"P")[0].toUpperCase()}
                  </div>
                  <div>
                    <div style={{ fontSize:16, fontWeight:700 }}>{user?.name}</div>
                    <div style={{ fontSize:12, color:"#9CA3AF" }}>{user?.email}</div>
                    <button style={{ marginTop:6, fontSize:12, color:TEAL, background:"none", border:"none", cursor:"pointer", padding:0, fontFamily:"inherit" }}>Change Photo</button>
                  </div>
                </div>
                <div style={{ display:"grid", gap:4 }}>
                  <Input label="Company Name" value={user?.company || ""} onChange={() => {}} placeholder="Your company" />
                  <Input label="Email Address" type="email" value={user?.email || ""} onChange={() => {}} placeholder="email@example.com" />
                  <Input label="Phone" type="tel" value="" onChange={() => {}} placeholder="(555) 000-0000" />
                </div>
                <Btn style={{ padding:"10px 24px", fontSize:14, marginTop:8 }}>Save Changes</Btn>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Listings Table ─────────────────────────────────────────────────────────────
function ListingsTable({ listings }) {
  if (listings.length === 0) {
    return <div style={{ textAlign:"center", padding:"32px 0", color:"#9CA3AF", fontSize:14 }}>No listings yet. Add your first listing above.</div>;
  }
  return (
    <div style={{ overflowX:"auto" }}>
      <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
        <thead>
          <tr>
            {["Facility Name","Type","Location","Price/mo","Beds","Rating","Status"].map(h => (
              <th key={h} style={{ padding:"8px 14px", textAlign:"left", fontSize:11, fontWeight:700,
                color:"#9CA3AF", textTransform:"uppercase", letterSpacing:"0.05em",
                borderBottom:"2px solid #F3F4F6" }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {listings.map(f => {
            const m = TYPE_META[f.careType] || TYPE_META["Independent Living"];
            return (
              <tr key={f.id} style={{ borderBottom:"1px solid #F9FAFB" }}
                onMouseEnter={e => e.currentTarget.style.background="#FAFAFA"}
                onMouseLeave={e => e.currentTarget.style.background="transparent"}>
                <td style={{ padding:"13px 14px", fontWeight:600, color:"#111827" }}>{f.name}</td>
                <td style={{ padding:"13px 14px" }}>
                  <span style={{ background:m.bg, color:m.color, fontSize:11, padding:"3px 9px", borderRadius:20, fontWeight:600 }}>{f.careType}</span>
                </td>
                <td style={{ padding:"13px 14px", color:"#6B7280" }}>{f.city}, {f.state}</td>
                <td style={{ padding:"13px 14px", fontWeight:600 }}>${(f.priceFrom||0).toLocaleString()}</td>
                <td style={{ padding:"13px 14px" }}>{f.bedsAvailable||0}</td>
                <td style={{ padding:"13px 14px" }}>{f.rating > 0 ? `⭐ ${f.rating}` : "—"}</td>
                <td style={{ padding:"13px 14px" }}>
                  <span style={{ background:"#DCFCE7", color:"#16A34A", fontSize:11, padding:"3px 9px", borderRadius:20, fontWeight:600 }}>Active</span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

// ─── Add Listing Form ──────────────────────────────────────────────────────────
function AddListingForm({ partnerEmail, onAdd }) {
  const photoRef = useRef(null);
  const [photos, setPhotos] = useState([]);
  const [form, setForm] = useState({
    name:"", careType:"Independent Living", address:"", city:"", state:"", zip:"",
    phone:"", priceFrom:"", bedsAvailable:"", description:"", tags:"", amenities:"",
  });
  const upd = k => v => setForm(p => ({ ...p, [k]: v }));

  const handlePhotos = e => {
    Array.from(e.target.files).forEach(file => {
      const r = new FileReader();
      r.onload = ev => setPhotos(p => [...p, { name:file.name, url:ev.target.result }]);
      r.readAsDataURL(file);
    });
  };

  const handleSubmit = e => {
    e.preventDefault();
    onAdd({
      id: `f${Date.now()}`,
      ...form,
      priceFrom: Number(form.priceFrom) || 0,
      bedsAvailable: Number(form.bedsAvailable) || 0,
      tags: form.tags.split(",").map(t => t.trim()).filter(Boolean),
      amenities: form.amenities.split(",").map(t => t.trim()).filter(Boolean),
      rating: 0, reviews: 0,
      distance: "N/A",
      mapX: 25 + Math.random() * 50,
      mapY: 25 + Math.random() * 50,
      photos,
      partnerId: partnerEmail,
    });
  };

  const SelectField = ({ label, value, onChange, opts, required }) => (
    <div style={{ marginBottom:16 }}>
      <label style={{ display:"block", fontSize:12, fontWeight:600, color:"#374151", marginBottom:6, textTransform:"uppercase", letterSpacing:"0.04em" }}>{label}</label>
      <select value={value} onChange={e => onChange(e.target.value)} required={required}
        style={{ width:"100%", padding:"10px 14px", border:"1.5px solid #E5E7EB", borderRadius:8, fontSize:14, fontFamily:"inherit", boxSizing:"border-box", outline:"none", background:"#fff" }}
        onFocus={e => { e.target.style.borderColor = TEAL; e.target.style.boxShadow = `0 0 0 3px ${TEAL}22`; }}
        onBlur={e => { e.target.style.borderColor = "#E5E7EB"; e.target.style.boxShadow = "none"; }}>
        {opts.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  );

  const Textarea = ({ label, value, onChange, placeholder, rows=4 }) => (
    <div style={{ marginBottom:16 }}>
      <label style={{ display:"block", fontSize:12, fontWeight:600, color:"#374151", marginBottom:6, textTransform:"uppercase", letterSpacing:"0.04em" }}>{label}</label>
      <textarea value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} rows={rows}
        style={{ width:"100%", padding:"10px 14px", border:"1.5px solid #E5E7EB", borderRadius:8, fontSize:14, fontFamily:"inherit", boxSizing:"border-box", resize:"vertical", outline:"none" }}
        onFocus={e => { e.target.style.borderColor = TEAL; e.target.style.boxShadow = `0 0 0 3px ${TEAL}22`; }}
        onBlur={e => { e.target.style.borderColor = "#E5E7EB"; e.target.style.boxShadow = "none"; }} />
    </div>
  );

  return (
    <form onSubmit={handleSubmit}>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"0 24px" }}>
        {/* Full-width fields */}
        <div style={{ gridColumn:"1/-1" }}>
          <Input label="Facility Name *" value={form.name} onChange={upd("name")} placeholder="e.g. Serenity Gardens Scottsdale" required />
        </div>
        <SelectField label="Care Type *" value={form.careType} onChange={upd("careType")}
          opts={Object.keys(TYPE_META)} required />
        <Input label="Phone *" type="tel" value={form.phone} onChange={upd("phone")} placeholder="(555) 000-0000" required />
        <div style={{ gridColumn:"1/-1" }}>
          <Input label="Street Address *" value={form.address} onChange={upd("address")} placeholder="1234 Senior Living Blvd" required />
        </div>
        <Input label="City *" value={form.city} onChange={upd("city")} placeholder="Phoenix" required />
        <Input label="State *" value={form.state} onChange={upd("state")} placeholder="AZ" required />
        <Input label="ZIP Code *" value={form.zip} onChange={upd("zip")} placeholder="85001" required />
        <Input label="Starting Monthly Price ($) *" type="number" value={form.priceFrom} onChange={upd("priceFrom")} placeholder="3000" required />
        <Input label="Beds Available" type="number" value={form.bedsAvailable} onChange={upd("bedsAvailable")} placeholder="5" />
        <div style={{ gridColumn:"1/-1" }}>
          <Textarea label="Facility Description *" value={form.description} onChange={upd("description")}
            placeholder="Describe your facility, its philosophy of care, and what makes it special for residents and families…" rows={4} />
        </div>
        <div style={{ gridColumn:"1/-1" }}>
          <Input label="Highlights / Tags (comma-separated)" value={form.tags} onChange={upd("tags")} placeholder="Pet Friendly, 24/7 Staff, Memory Care, Pool" />
        </div>
        <div style={{ gridColumn:"1/-1" }}>
          <Input label="Amenities (comma-separated)" value={form.amenities} onChange={upd("amenities")} placeholder="Pool, Fitness Center, Chef Meals, Transportation, Activities" />
        </div>
      </div>

      {/* Photo Upload */}
      <div style={{ marginBottom:24 }}>
        <label style={{ display:"block", fontSize:12, fontWeight:600, color:"#374151", marginBottom:10, textTransform:"uppercase", letterSpacing:"0.04em" }}>Facility Photos</label>
        <div onClick={() => photoRef.current?.click()}
          style={{ border:`2px dashed ${photos.length > 0 ? TEAL : "#D1D5DB"}`,
            borderRadius:12, padding:"28px 20px", textAlign:"center", cursor:"pointer",
            background: photos.length > 0 ? TEAL_LIGHT : "#F9FAFB",
            transition:"all 0.15s", marginBottom:photos.length > 0 ? 12 : 0 }}
          onMouseEnter={e => e.currentTarget.style.borderColor = TEAL}
          onMouseLeave={e => e.currentTarget.style.borderColor = photos.length > 0 ? TEAL : "#D1D5DB"}>
          <div style={{ fontSize:30, marginBottom:6 }}>📷</div>
          <div style={{ fontSize:14, fontWeight:600, color:"#374151", marginBottom:4 }}>
            {photos.length > 0 ? `${photos.length} photo${photos.length>1?"s":""} uploaded — click to add more` : "Click to upload photos"}
          </div>
          <div style={{ fontSize:12, color:"#9CA3AF" }}>JPG, PNG, WEBP · Up to 10MB each</div>
        </div>
        <input ref={photoRef} type="file" accept="image/*" multiple onChange={handlePhotos} style={{ display:"none" }} />
        {photos.length > 0 && (
          <div style={{ display:"flex", flexWrap:"wrap", gap:8 }}>
            {photos.map((ph, i) => (
              <div key={i} style={{ position:"relative", width:96, height:72 }}>
                <img src={ph.url} alt="" style={{ width:"100%", height:"100%", objectFit:"cover", borderRadius:8, border:"2px solid #E5E7EB" }} />
                <button onClick={() => setPhotos(p => p.filter((_,j) => j!==i))}
                  style={{ position:"absolute", top:-6, right:-6, width:20, height:20, borderRadius:"50%",
                    background:"#EF4444", border:"2px solid #fff", cursor:"pointer", color:"#fff",
                    fontSize:10, display:"flex", alignItems:"center", justifyContent:"center", fontWeight:700 }}>✕</button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Actions */}
      <div style={{ display:"flex", gap:12, borderTop:"1px solid #F3F4F6", paddingTop:20 }}>
        <Btn type="submit" style={{ flex:1, padding:"13px", fontSize:15 }}>
          🚀 Publish Listing
        </Btn>
        <Btn type="button" variant="ghost" style={{ flex:1, padding:"13px", fontSize:15 }}>
          Save as Draft
        </Btn>
      </div>
    </form>
  );
}

// ─── App Root ──────────────────────────────────────────────────────────────────
export default function App() {
  const [page, setPage] = useState("search");
  const [user, setUser] = useState(null);
  const [facilities, setFacilities] = useState(SEED);

  // Load Google Font once
  useEffect(() => {
    const id = "aldora-font-link";
    if (!document.getElementById(id)) {
      const link = document.createElement("link");
      link.id = id;
      link.rel = "stylesheet";
      link.href = "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:ital,wght@0,400;0,500;0,600;0,700;0,800;1,400&display=swap";
      document.head.appendChild(link);
    }
    const styleId = "aldora-styles";
    if (!document.getElementById(styleId)) {
      const style = document.createElement("style");
      style.id = styleId;
      style.textContent = `
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif !important; }
        ::-webkit-scrollbar { width: 5px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #D1D5DB; border-radius: 4px; }
      `;
      document.head.appendChild(style);
    }
  }, []);

  const handleLogin = userObj => setUser(userObj);
  const handleAddFacility = newF => setFacilities(prev => [...prev, newF]);

  if (page === "auth") {
    return <AuthPage setPage={setPage} onLogin={handleLogin} />;
  }

  if (page === "admin") {
    if (!user || user.type !== "partner") {
      setPage("auth");
      return null;
    }
    return (
      <AdminDashboard
        user={user} setPage={setPage}
        facilities={facilities}
        onAddFacility={handleAddFacility}
      />
    );
  }

  return (
    <SearchPage
      user={user} setPage={setPage}
      facilities={facilities}
      setFacilities={setFacilities}
    />
  );
}
