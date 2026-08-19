/* =============================================
   PORTFOLIO — script.js
   Shared JavaScript for all pages

   NOTE: This file depends on firebase-config.js being loaded
   first (see the <script> tag order in each HTML page). It
   provides the global `firebaseConfig` and `isFirebaseConfigured`
   used below.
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

    // Dynamically load Firebase SDK via CDN — but ONLY if real config
    // keys have been set (see firebase-config.js). This avoids loading
    // two external scripts and logging console errors on every page
    // view while the project is still using placeholder keys.
    const loadFirebase = async () => {
      if (typeof isFirebaseConfigured === 'undefined' || !isFirebaseConfigured) {
        return null;
      }
      return new Promise((resolve) => {
        const appScript = document.createElement('script');
        appScript.src = "https://www.gstatic.com/firebasejs/10.8.1/firebase-app-compat.js";

        appScript.onload = () => {
          const firestoreScript = document.createElement('script');
          firestoreScript.src = "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore-compat.js";
          firestoreScript.onload = () => {
            try {
              firebase.initializeApp(firebaseConfig);
              const db = firebase.firestore();
              resolve(db);
            } catch (err) {
              console.error("Firebase init error:", err);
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

        // Log to Firebase (only runs if Firebase was actually configured)
        const db = await dbPromise;
        if (db) {
          try {
            await db.collection("visitors").add({
              name: nameInput,
              timestamp: firebase.firestore.FieldValue.serverTimestamp(),
              userAgent: navigator.userAgent,
              pathname: window.location.pathname
            });
          } catch (err) {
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



  /* ----- SCROLL PROGRESS BAR ----- */
  const scrollProgress = document.getElementById('scroll-progress');
  if (scrollProgress) {
    window.addEventListener('scroll', () => {
      const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
      const scrolled = (window.scrollY / Math.max(scrollHeight, 1)) * 100;
      scrollProgress.style.width = `${Math.min(scrolled, 100)}%`;
    });
  }

  /* ----- STAGGERED ENTRANCES HELPER ----- */
  const staggerContainers = document.querySelectorAll('.projects-grid, .contact-grid, .skills-grid, .exp-grid, .lang-grid');
  staggerContainers.forEach(container => {
    Array.from(container.children).forEach((child, index) => {
      child.classList.add('stagger-item');
      child.style.transitionDelay = `${index * 0.1}s`;
    });
  });

  const staggerObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        staggerObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.stagger-item').forEach(el => staggerObserver.observe(el));

  /* ----- PARTICLE SYSTEM ----- */
  const canvas = document.getElementById('bg-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let particles = [];
    const colors = ['#6c63ff', '#a89cff', '#ffffff', '#8c83ff'];

    const setCanvasSize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    setCanvasSize();
    window.addEventListener('resize', setCanvasSize);

    class Particle {
      constructor(x, y, isAmbient = false) {
        this.x = x;
        this.y = y;
        this.size = Math.random() * 2.5 + 1;
        this.color = colors[Math.floor(Math.random() * colors.length)];
        this.isAmbient = isAmbient;

        if (isAmbient) {
          this.baseVx = (Math.random() - 0.5) * 0.3;
          this.baseVy = (Math.random() - 0.5) * 0.3;
          this.vx = this.baseVx;
          this.vy = this.baseVy;
          this.life = 1;
        } else {
          const angle = Math.random() * Math.PI * 2;
          const speed = Math.random() * 2.5 + 0.5;
          this.vx = Math.cos(angle) * speed;
          this.vy = Math.sin(angle) * speed;
          this.life = 1;
          this.decay = Math.random() * 0.015 + 0.015;
        }
      }

      update() {
        if (this.isAmbient) {
          const dx = mouseX - this.x;
          const dy = mouseY - this.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 120) {
            const force = (120 - dist) / 120;
            this.vx -= (dx / dist) * force * 0.6;
            this.vy -= (dy / dist) * force * 0.6;
          } else {
            this.vx += (this.baseVx - this.vx) * 0.02;
            this.vy += (this.baseVy - this.vy) * 0.02;
          }

          this.x += this.vx;
          this.y += this.vy;

          if (this.x < 0 || this.x > canvas.width) { this.baseVx *= -1; this.vx *= -1; }
          if (this.y < 0 || this.y > canvas.height) { this.baseVy *= -1; this.vy *= -1; }
        } else {
          this.x += this.vx;
          this.y += this.vy;
          this.life -= this.decay;
          this.size = Math.max(0, this.size - this.decay * 2);
        }
      }

      draw() {
        ctx.globalAlpha = Math.max(0, this.life) * (this.isAmbient ? 0.3 : 1);
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    }

    const initAmbient = () => {
      particles = particles.filter(p => !p.isAmbient);
      const amount = Math.floor(window.innerWidth * window.innerHeight / 12000);
      for (let i = 0; i < amount; i++) {
        particles.push(new Particle(Math.random() * canvas.width, Math.random() * canvas.height, true));
      }
    };
    initAmbient();
    window.addEventListener('resize', initAmbient);

    const spawnBurst = (x, y) => {
      for (let i = 0; i < 5; i++) {
        particles.push(new Particle(x, y, false));
      }
    };

    let lastX = 0, lastY = 0;
    let mouseX = -1000, mouseY = -1000;
    window.addEventListener('pointermove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      // Throttle spawning
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      if (Math.sqrt(dx * dx + dy * dy) > 15) {
        spawnBurst(e.clientX, e.clientY);
        lastX = e.clientX;
        lastY = e.clientY;
      }
    });

    window.addEventListener('click', (e) => {
      for (let i = 0; i < 15; i++) spawnBurst(e.clientX, e.clientY);
    });

    const animateParticles = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let i = particles.length - 1; i >= 0; i--) {
        particles[i].update();
        particles[i].draw();
        if (particles[i].life <= 0) {
          particles.splice(i, 1);
        }
      }
      requestAnimationFrame(animateParticles);
    };
    animateParticles();
  }

});
