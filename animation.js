let PRODUCTS = [];

async function loadProducts() {
  try {
    const response = await fetch("./products.json");
    const data = await response.json();
    PRODUCTS = data.products || [];
    console.log(`Loaded ${PRODUCTS.length} products`);
  } catch (error) {
    console.error("No products.json found, using empty array");
    PRODUCTS = [];
  }
  init();
}

function init() {
  renderProducts();
  createParticles();
  animate();
}

function calculateLayout(productCount) {
  if (productCount === 0) return [];
  const centerY = 580;
  const amplitude = 60;
  const startX = 380;
  const endX = 1540;
  const positions = [];
  for (let i = 0; i < productCount; i++) {
    const progress = i / Math.max(1, productCount - 1);
    const x = startX + progress * (endX - startX);
    const y = centerY + Math.sin(progress * Math.PI * 2) * amplitude;
    positions.push({ x, y });
  }
  return positions;
}

function renderProducts() {
  const container = document.getElementById("products-container");
  container.innerHTML = "";
  const positions = calculateLayout(PRODUCTS.length);
  PRODUCTS.forEach((product, index) => {
    const productEl = document.createElement("div");
    productEl.className = "product";
    productEl.dataset.index = index;
    const pos = positions[index];
    productEl.style.left = `${pos.x - 160}px`;
    productEl.style.top = `${pos.y - 220}px`;
    productEl.innerHTML = \`
      <img class="product-image" src="\${product.image_url || ''}" alt="\${product.name || ''}" loading="eager">
      <div class="product-text">
        <h2 class="product-name">\${product.name || ''}</h2>
        <div class="product-price">\${product.price || ''}</div>
        <div class="product-meta">\${product.meta || ''}</div>
      </div>
    \`;
    container.appendChild(productEl);
  });
}

function createParticles() {
  const container = document.getElementById("particles-container");
  container.innerHTML = "";
  for (let i = 0; i < 20; i++) {
    const particle = document.createElement("img");
    particle.src = "assets/particle-leaf.svg";
    particle.className = "particle";
    particle.style.left = `${Math.random() * 1920}px`;
    particle.style.top = `${Math.random() * 500 + 100}px`;
    container.appendChild(particle);
  }
}

function animate() {
  gsap.registerPlugin(SplitText, MotionPathPlugin, DrawSVGPlugin);

  const masterTl = gsap.timeline({
    defaults: { ease: "sine.inOut" },
    repeat: -1,
    repeatDelay: 0
  });

  // Initial setup
  gsap.set("#scene > *", { opacity: 0 });
  gsap.set(".product", { scale: 0.7, y: 80, rotationX: -15 });
  gsap.set(".greenery", { scaleX: 0.6, rotationY: 20 });
  gsap.set(".ripple-path", { drawSVG: "0%" });
  gsap.set(".particle", { opacity: 0, scale: 0.5 });

  // 0s: Background entrance
  masterTl.to("#background", { scale: 1.02, opacity: 1, duration: 1.2 }, 0);

  // 0.5s: Water ripples loop
  masterTl.to(".ripple-path", {
    drawSVG: "100%",
    duration: 3,
    stagger: 0.3,
    repeat: -1,
    yoyo: true
  }, 0.5);

  // 1s: Greenery sway in
  masterTl.to(".greenery", {
    scaleX: 1,
    rotationY: 0,
    opacity: 0.85,
    duration: 1.8,
    stagger: { amount: 0.4 }
  }, 1);

  // 2s: Products float in
  const productStagger = Math.max(0.12, 0.8 / Math.max(1, PRODUCTS.length));
  masterTl.fromTo(
    ".product",
    { scale: 0.7, opacity: 0, y: 80, rotationX: -15 },
    {
      scale: 1,
      opacity: 1,
      y: 0,
      rotationX: 0,
      duration: 1.8,
      stagger: productStagger,
      ease: "power1.out"
    },
    2
  );

  // Text reveals
  gsap.utils.toArray(".product-name, .product-price").forEach((el) => {
    const split = new SplitText(el, { type: "chars" });
    masterTl.from(split.chars, {
      opacity: 0,
      y: 15,
      rotationX: 45,
      duration: 0.8,
      stagger: 0.025
    }, "<0.3");
  });

  // 4s+: Idle animations
  masterTl.to(".product", {
    y: "+=12",
    duration: 3.5,
    yoyo: true,
    repeat: -1,
    stagger: { each: 0.5, from: "random" }
  }, 4);

  masterTl.to(".product", {
    rotation: "+=2.5",
    duration: 10,
    yoyo: true,
    repeat: -1,
    ease: "none",
    stagger: { each: 1.5, from: "random" }
  }, 4.5);

  masterTl.to(".product", {
    boxShadow: "0 40px 80px rgba(212,165,116,0.35), 0 25px 50px rgba(0,0,0,0.3)",
    duration: 4.5,
    yoyo: true,
    repeat: -1,
    stagger: { each: 1, from: "random" }
  }, 5);

  // Greenery continuous sway
  masterTl.to(".greenery", {
    rotationX: "+=1.5",
    duration: 6,
    yoyo: true,
    repeat: -1,
    stagger: -0.8
  }, 4);

  // Particles floating
  masterTl.to(".particle", {
    motionPath: {
      path: [
        { x: -80, y: gsap.utils.random(100, 980) },
        { x: 2000, y: gsap.utils.random(100, 980) }
      ],
      curviness: 0.8,
      autoRotate: false
    },
    opacity: 0.7,
    scale: 1.2,
    duration: gsap.utils.random(12, 18),
    ease: "none",
    stagger: 0.8,
    repeat: -1
  }, 3);

  console.log(`Zen Garden animation started for ${PRODUCTS.length} products`);
}

// Initialize
window.addEventListener("DOMContentLoaded", loadProducts);
