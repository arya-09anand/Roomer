// --- Roomer App Module ---
(function () {
    'use strict';

    // --- data ---
    const PGs = [
        { id: 1, name: 'Sunrise PG', price: 6500, address: 'Laxmi Nagar, Delhi', lat: 28.6488, lng: 77.2511, img: 'https://images.unsplash.com/photo-1560185127-6a6e4a6f0a5f?q=80&w=1200&auto=format&fit=crop', nearby: ['supermarket'], rating: 4.6, about: 'Clean rooms, reliable meals and Wi‑Fi.' },
        { id: 2, name: 'Oakwood Residency', price: 7200, address: 'Sector 62, Noida', lat: 28.5672, lng: 77.3210, img: 'https://images.unsplash.com/photo-1554995207-c18c203602cb?q=80&w=1200&auto=format&fit=crop', nearby: ['hospital', 'supermarket'], rating: 4.4, about: 'Secure property with laundry.' },
        { id: 3, name: 'Comfort Stay', price: 5800, address: 'Near Market, Delhi', lat: 28.6342, lng: 77.2189, img: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1200&auto=format&fit=crop', nearby: ['mall', 'college'], rating: 4.7, about: 'Near transport. Meals included.' },
        { id: 4, name: 'City Nest', price: 8000, address: 'Sector 18, Noida', lat: 28.5708, lng: 77.3205, img: 'https://images.unsplash.com/photo-1485841890310-6a055c88698a?q=80&w=1200&auto=format&fit=crop', nearby: ['mall', 'hospital', 'supermarket'], rating: 4.5, about: 'Premium rooms with AC.' },
        { id: 5, name: 'Study Corner', price: 5000, address: 'College Road', lat: 28.6460, lng: 77.2300, img: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?q=80&w=1200&auto=format&fit=crop', nearby: ['college', 'supermarket'], rating: 4.2, about: 'Affordable & student-friendly.' }
    ];

    const SERVICES = [
        // Supermarkets
        { id: 'g1', name: 'QuickMart', type: 'supermarket', lat: 28.6495, lng: 77.2520, info: 'Groceries · 30–45 mins' },
        { id: 'g2', name: 'Fresh Basket', type: 'supermarket', lat: 28.5680, lng: 77.3220, info: 'Daily essentials · 15–30 mins' },
        { id: 'g3', name: 'City Grocery', type: 'supermarket', lat: 28.6350, lng: 77.2200, info: 'Everyday needs · 20–40 mins' },
        
        // Food Delivery
        { id: 'f1', name: 'SpiceHub', type: 'food', lat: 28.6490, lng: 77.2525, info: 'Tiffins & meals · 20–30 mins' },

        // Pharmacies / Medical Shops
        { id: 'ph1', name: 'HealthPlus', type: 'pharmacy', lat: 28.6482, lng: 77.2506, info: 'Medicines · 15–30 mins' },
        { id: 'ph2', name: 'LifeCare Medico', type: 'pharmacy', lat: 28.5715, lng: 77.3210, info: '24/7 Pharmacy · 10–25 mins' },
        { id: 'ph3', name: 'MediQuick', type: 'pharmacy', lat: 28.6455, lng: 77.2310, info: 'Medicines & Setup · 20–35 mins' },

        // Malls
        { id: 'm1', name: 'V3S Mall', type: 'mall', lat: 28.6366, lng: 77.2847, info: 'Shopping & Entertainment · 15 mins away' },
        { id: 'm2', name: 'DLF Mall of India', type: 'mall', lat: 28.5677, lng: 77.3211, info: 'Premium Shopping · 10 mins away' },
        { id: 'm3', name: 'Pacific Mall', type: 'mall', lat: 28.6297, lng: 77.1086, info: 'Shopping Destination · 20 mins away' }
    ];

    // Routing
    const pages = ['home', 'listings', 'services', 'reviews', 'download', 'contact'];

    function nav(e, page) {
        if (e) e.preventDefault();
        location.hash = page;
    }

    function showPage(p) {
        pages.forEach(x => {
            const el = document.getElementById('page-' + x);
            if (el) el.classList.remove('active');
        });
        const el = document.getElementById('page-' + p);
        if (el) el.classList.add('active');
        if (p === 'listings') {
            renderListings();
        }
    }

    window.addEventListener('hashchange', () => showPage(location.hash.replace('#', '')));
    window.addEventListener('load', () => {
        showPage(location.hash.replace('#', '') || 'home');
        initMap();
        renderFeatured();
        initReviews();
    });

    // Home featured
    function renderFeatured() {
        const wrap = document.getElementById('featured-container') || document.querySelector('#page-home div[style*="overflow-x:auto"]');
        if (!wrap) return;
        wrap.innerHTML = '';
        PGs.slice(0, 4).forEach(p => {
            const card = document.createElement('div');
            card.className = 'card';
            card.style.minWidth = '240px';
            card.style.cursor = 'pointer';
            card.setAttribute('role', 'button');
            card.setAttribute('tabindex', '0');
            // Added alt text
            card.innerHTML = `<img src="${p.img}" alt="${p.name} PG Building" style="width:100%;height:140px;object-fit:cover"/><div style="padding:12px"><div style="font-weight:800">${p.name}</div><div style="color:var(--muted);font-size:13px">₹${p.price} · ${p.address}</div></div>`;
            card.addEventListener('click', () => {
                location.hash = 'listings';
                setTimeout(() => openDetails(p.id), 200);
            });
            // A11y keyboard support
            card.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    location.hash = 'listings';
                    setTimeout(() => openDetails(p.id), 200);
                }
            });
            wrap.appendChild(card);
        });
    }

    // Listings
    function updatePriceLabel(val) {
        document.getElementById('price-label').innerText = '₹' + val;
    }

    function filterListings() {
        const locEle = document.getElementById('list-location');
        const priceEle = document.getElementById('list-price');
        const qEle = document.getElementById('list-q');
        const sortEle = document.getElementById('list-sort');

        if (!locEle || !priceEle || !qEle || !sortEle) return; // not initialized

        const loc = locEle.value.trim().toLowerCase();
        const maxPrice = parseInt(priceEle.value, 10) || 15000;
        const q = qEle.value.trim().toLowerCase();
        const sort = sortEle.value;

        const chips = Array.from(document.querySelectorAll('.chip'))
            .filter(c => c.classList.contains('font-semibold'))
            .map(c => c.dataset.filter);

        let res = PGs.filter(p => {
            const matchLoc = !loc || p.address.toLowerCase().includes(loc);
            const matchPrice = p.price <= maxPrice;
            const matchName = !q || p.name.toLowerCase().includes(q);
            const matchChips = chips.length === 0 || chips.every(f => p.nearby.includes(f));
            return matchLoc && matchPrice && matchName && matchChips;
        });

        if (sort === 'asc') res.sort((a,b) => a.price - b.price);
        else if (sort === 'desc') res.sort((a,b) => b.price - a.price);

        renderListingsFiltered(res);
    }

    function renderListings() {
        filterListings();
    }

    function savePG(e, id) {
        e.stopPropagation();
        alert('Saved (mock)');
    }

    // Map
    let map, markerLayer = null, markers = {};
    function initMap() {
        try {
            if (map) return;
            // Check for Leaflet
            if (typeof L === 'undefined') {
                console.error('Leaflet JS not loaded');
                document.getElementById('map').innerHTML = '<div style="display:flex;align-items:center;justify-content:center;height:100%;color:var(--muted)">Map could not be loaded</div>';
                return;
            }
            map = L.map('map', { center: [28.6488, 77.2511], zoom: 12 });
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(map);
            markerLayer = L.layerGroup().addTo(map);
            addMarkers();

            // Robust map resizing logic
            const resizeObserver = new ResizeObserver(() => {
                if (map) {
                    map.invalidateSize();
                    // Keep the map centered to the active filtered listings when resizing
                    setTimeout(() => filterListings(), 50); 
                }
            });
            resizeObserver.observe(document.getElementById('map'));
        } catch (err) {
            console.error('Map init error', err);
            const mapEl = document.getElementById('map');
            if (mapEl) mapEl.innerHTML = '<div style="display:flex;align-items:center;justify-content:center;height:100%;color:red;padding:20px;text-align:center">Error loading map.<br>Check internet connection.</div>';
        }
    }

    function addMarkers() {
        markerLayer.clearLayers();
        markers = {};
        PGs.forEach(p => {
            const m = L.marker([p.lat, p.lng]).addTo(markerLayer).bindPopup(`<b>${p.name}</b><br>₹${p.price}/mo`);
            m.on('click', () => { openDetails(p.id); bounceMarker(m); });
            markers[p.id] = m;
        });
        SERVICES.forEach(s => {
            let emoji = '🏬'; // default for mall
            if (s.type === 'food') emoji = '🍱';
            if (s.type === 'pharmacy') emoji = '💊';
            if (s.type === 'supermarket') emoji = '🛒';

            const ic = L.divIcon({ className: 'service-pin', html: `<div style="background:var(--accent);color:white;padding:6px;border-radius:8px;font-size:14px">${emoji}</div>` });
            const ms = L.marker([s.lat, s.lng], { icon: ic }).addTo(markerLayer).bindPopup(`<b>${s.name}</b><br>${s.info}`);
            ms.on('click', () => { alert(s.name + ' (mock)') });
        });
    }

    function centerMapOn(p) { if (!map || !p) return; map.setView([p.lat, p.lng], 13); }

    function highlightMarker(id) {
        const m = markers[id]; if (!m) return; m.openPopup();
        m._icon && (m._icon.style.transform = 'scale(1.12)');
        setTimeout(() => { if (m._icon) m._icon.style.transform = 'scale(1)'; }, 450);
    }

    function bounceMarker(m) { if (!m || !m._icon) return; m._icon.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-8px)' }, { transform: 'translateY(0)' }], { duration: 600 }); }

    // Details modal
    function openDetails(id) {
        const p = PGs.find(x => x.id === id); if (!p) return;
        document.getElementById('detName').innerText = p.name;
        document.getElementById('detImg').style.backgroundImage = `url(${p.img})`;
        document.getElementById('detPrice').innerText = `₹${p.price} / mo`;
        document.getElementById('detAddr').innerText = p.address;
        document.getElementById('detAbout').innerText = p.about;

        const d = document.getElementById('details');
        d.classList.remove('hidden');
        d.classList.add('flex');

        const m = markers[id]; if (m) bounceMarker(m);
    }

    function closeDetails() {
        const d = document.getElementById('details');
        d.classList.add('hidden');
        d.classList.remove('flex');
    }

    // Reviews slider
    const REVIEWS = [
        { name: 'Asha', text: 'Found a great PG near my college. Safe and affordable!', rating: 5 },
        { name: 'Rohit', text: 'Easy to navigate and the filters helped a lot.', rating: 4 },
        { name: 'Mira', text: 'Clean rooms and friendly owners. Booked via Roomer demo.', rating: 5 }
    ];
    let reviewIdx = 0, reviewInterval;

    function initReviews() {
        const track = document.getElementById('reviews-track');
        const dots = document.getElementById('review-dots');
        track.innerHTML = '';
        dots.innerHTML = '';
        REVIEWS.forEach((r, i) => {
            const s = document.createElement('div');
            s.className = 'review-slide';
            s.innerHTML = `<div class='card p-4'><div style='font-weight:800'>${r.name} · ${'⭐'.repeat(r.rating)}</div><div style='color:var(--muted);margin-top:8px'>${r.text}</div></div>`;
            track.appendChild(s);
            const d = document.createElement('div');
            d.className = 'dot';
            d.setAttribute('role', 'button');
            d.setAttribute('tabindex', '0');
            d.setAttribute('aria-label', `View review ${i + 1}`);
            d.addEventListener('click', () => { reviewIdx = i; moveReviews(); });
            d.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { reviewIdx = i; moveReviews(); } });
            dots.appendChild(d);
        });
        moveReviews();
        clearInterval(reviewInterval);
        reviewInterval = setInterval(() => { reviewIdx = (reviewIdx + 1) % REVIEWS.length; moveReviews(); }, 3800);
    }

    function moveReviews() {
        const track = document.getElementById('reviews-track');
        track.style.transform = `translateX(-${reviewIdx * 100}%)`;
        const slides = track.querySelectorAll('.card');
        slides.forEach((s, i) => {
            s.style.transform = i === reviewIdx ? 'scale(1.03)' : 'scale(1)';
            s.style.transition = 'transform .35s ease';
        });
        document.querySelectorAll('#review-dots .dot').forEach((d, i) => d.classList.toggle('active', i === reviewIdx));
    }

    // Contact form
    document.getElementById('contactForm')?.addEventListener('submit', (e) => { e.preventDefault(); alert('Message sent (mock)'); e.target.reset(); });

    // Save, login modals
    function openLogin() {
        const el = document.getElementById('login');
        el.classList.remove('hidden');
        el.classList.add('flex');
    }

    function closeLogin() {
        const el = document.getElementById('login');
        el.classList.add('hidden');
        el.classList.remove('flex');
    }

    function toggleChip(el) {
        el.classList.toggle('font-semibold');
        el.classList.toggle('bg-gray-100');
        el.classList.toggle('bg-orange-100');
        el.classList.toggle('border-gray-200');
        el.classList.toggle('border-orange-300');
        el.classList.toggle('text-orange-800');
    }

    function doSearch() {
        const q = document.getElementById('home-search-input').value.trim();
        document.getElementById('list-location').value = q;
        location.hash = 'listings';
        setTimeout(() => filterListings(), 120);
    }

    function renderListingsFiltered(list) {
        const panel = document.getElementById('cardsPanel');
        panel.innerHTML = '';
        list.forEach(p => {
            const el = document.createElement('div');
            el.className = 'card p-3';
            // Added alt text and Roomer. calls
            el.innerHTML = `<div style="display:flex;gap:12px"><img src='${p.img}' alt='${p.name}' style='width:120px;height:86px;object-fit:cover;border-radius:8px'/><div style='flex:1'><div style='display:flex;justify-content:space-between;align-items:start'><div style='font-weight:800'>${p.name}</div><div style='color:var(--accent-600);font-weight:800'>₹${p.price}</div></div><div style='color:var(--muted);font-size:13px;margin-top:6px'>${p.address} · ⭐ ${p.rating}</div><div style='margin-top:10px'><button class='px-3 py-2 btn-accent rounded-md' onclick='Roomer.openDetails(${p.id})'>View</button><button class='px-3 py-2 border rounded-md' style='margin-left:8px' onclick='Roomer.savePG(event, ${p.id})'>Save</button></div></div></div>`;
            el.addEventListener('mouseenter', () => highlightMarker(p.id));
            panel.appendChild(el);
        });
        if (list.length) centerMapOn(list[0]);
    }

    // Easter egg
    document.getElementById('brandR').addEventListener('click', () => {
        const el = document.getElementById('brandR');
        el.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }], { duration: 600 });
        const toast = document.createElement('div');
        toast.innerText = 'Roomer says hi 👋 — Good luck, Arya!';
        toast.style.position = 'fixed'; toast.style.right = '18px'; toast.style.bottom = '18px';
        toast.style.background = 'var(--accent)'; toast.style.color = 'white';
        toast.style.padding = '10px 14px'; toast.style.borderRadius = '10px';
        toast.style.boxShadow = '0 8px 24px rgba(0,0,0,0.12)';
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 2200);
    });

    window.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeDetails(); closeLogin(); } });

    // --- Expose Public API ---
    window.Roomer = {
        nav,
        openLogin,
        closeLogin,
        doSearch,
        toggleChip,
        openDetails,
        closeDetails,
        savePG,
        updatePriceLabel,
        filterListings
    };

})();
