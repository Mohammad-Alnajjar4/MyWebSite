/* =============================================
   PORTFOLIO — script.js
   Shared JavaScript for all pages
   ============================================= */

document.addEventListener('DOMContentLoaded', () => {

  /* ----- Navbar: scroll effect ----- */
  const navbar = document.querySelector('.navbar');
  if (navbar) {
    const handleScroll = () => {
      navbar.classList.toggle('scrolled', window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll(); // run once on load
  }

  /* ----- Navbar: active link highlight ----- */
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a, .mobile-menu a').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage) link.classList.add('active');
  });

  /* ----- Hamburger / mobile menu ----- */
  const hamburger  = document.querySelector('.hamburger');
  const mobileMenu = document.querySelector('.mobile-menu');

  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('open');
      mobileMenu.classList.toggle('open');
    });

    // Close menu on link click
    mobileMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('open');
        mobileMenu.classList.remove('open');
      });
    });
  }

  /* ----- Reveal on scroll (IntersectionObserver) ----- */
  const reveals = document.querySelectorAll('.reveal');
  if (reveals.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target); // animate once
          }
        });
      },
      { threshold: 0.15 }
    );
    reveals.forEach(el => observer.observe(el));
  }

  /* ----- LOGIN / NAME GATE LOGIC (Firebase Integration) ----- */
  // NOTE: Replace these placeholder values with your actual Firebase config keys
  const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT_ID.appspot.com",
    messagingSenderId: "YOUR_SENDER_ID",
    appId: "YOUR_APP_ID"
  };

  const hasVisited = sessionStorage.getItem('portfolio_visited');
  
  if (!hasVisited) {
    // Hide main content overflow while gate is active
    document.body.style.overflow = 'hidden';

    // Inject the gate HTML
    const gateHTML = `
      <div id="login-gate" class="login-gate">
        <div class="login-gate-bg"></div>
        <div class="login-gate-content">
          <h1 class="gate-title">Welcome</h1>
          <p class="gate-subtitle">Please enter your name to continue</p>
          <form id="gate-form" class="gate-form">
            <input type="text" id="gate-name" placeholder="Your Name" autocomplete="off" required>
            <button type="submit" class="btn btn-primary gate-btn">Enter <i class='bx bx-right-arrow-alt'></i></button>
          </form>
          <div id="gate-greeting" class="gate-greeting" style="display: none;"></div>
        </div>
      </div>
    `;
    document.body.insertAdjacentHTML('beforeend', gateHTML);

    // Dynamically load Firebase SDK via CDN
    const loadFirebase = async () => {
      return new Promise((resolve) => {
        const appScript = document.createElement('script');
        appScript.src = "https://www.gstatic.com/firebasejs/10.8.1/firebase-app-compat.js";
        
        appScript.onload = () => {
          const firestoreScript = document.createElement('script');
          firestoreScript.src = "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore-compat.js";
          firestoreScript.onload = () => {
            // Initialize Firebase
            try {
              firebase.initializeApp(firebaseConfig);
              const db = firebase.firestore();
              resolve(db);
            } catch (err) {
              console.error("Firebase init error (likely missing config):", err);
              resolve(null); // Proceed even if Firebase fails so the user isn't permanently locked out
            }
          };
          document.head.appendChild(firestoreScript);
        };
        document.head.appendChild(appScript);
      });
    };

    const dbPromise = loadFirebase();

    document.getElementById('gate-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const nameInput = document.getElementById('gate-name').value.trim();
      
      if (nameInput) {
        // Show greeting
        document.getElementById('gate-form').style.display = 'none';
        const greeting = document.getElementById('gate-greeting');
        greeting.textContent = `Welcome, ${nameInput}!`;
        greeting.style.display = 'block';

        // Log to Firebase
        const db = await dbPromise;
        if (db && firebaseConfig.projectId !== "YOUR_PROJECT_ID") {
          try {
            await db.collection("visitors").add({
              name: nameInput,
              timestamp: firebase.firestore.FieldValue.serverTimestamp(),
              userAgent: navigator.userAgent,
              pathname: window.location.pathname
            });
          } catch(err) {
            console.error("Failed to log visitor:", err);
          }
        }

        // Set session storage and remove gate
        sessionStorage.setItem('portfolio_visited', 'true');
        sessionStorage.setItem('visitor_name', nameInput);
        
        setTimeout(() => {
          const gate = document.getElementById('login-gate');
          gate.classList.add('fade-out');
          setTimeout(() => {
            gate.remove();
            document.body.style.overflow = ''; // Restore scrolling
          }, 800);
        }, 1500); // Wait 1.5s reading time for the greeting
      }
    });
  }

});
