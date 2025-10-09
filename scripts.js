// API Configuration (se conserva por si usás otras partes del site que la necesitan)
const API_BASE_URL = "http://localhost:8000/api";

// Global variables
let currentUser = null;
let authToken = null;
let currentPropertyId = null;

// Initialize app
document.addEventListener("DOMContentLoaded", () => {
  initializeApp();
  setupEventListeners();
  // NOTA: No llamamos a loadProperties() porque estamos usando las propiedades estáticas nuevas
});

function initializeApp() {
  // Check for stored auth token
  const storedToken = localStorage.getItem("authToken");
  const storedUser = localStorage.getItem("currentUser");

  if (storedToken && storedUser) {
    authToken = storedToken;
    currentUser = JSON.parse(storedUser);
    updateUIForLoggedInUser();
  }
}

function setupEventListeners() {
  // Mobile menu toggle
  const mobileMenuButton = document.getElementById("mobile-menu-button");
  if (mobileMenuButton) {
    mobileMenuButton.addEventListener("click", toggleMobileMenu);
  }

  // User menu toggle
  const userMenuButton = document.getElementById("user-menu-button");
  if (userMenuButton) {
    userMenuButton.addEventListener("click", toggleUserMenu);
  }

  // Auth form submission
  const authForm = document.getElementById("auth-form");
  if (authForm) {
    authForm.addEventListener("submit", handleAuthSubmit);
  }

  // Booking form submission
  const bookingForm = document.getElementById("booking-form");
  if (bookingForm) {
    bookingForm.addEventListener("submit", handleBookingSubmit);
  }

  // Contact form submission
  const contactForm = document.getElementById("contact-form");
  if (contactForm) {
    contactForm.addEventListener("submit", handleContactSubmit);
  }

  // Date change listeners for booking
  const startDate = document.getElementById("start-date");
  const endDate = document.getElementById("end-date");
  if (startDate && endDate) {
    startDate.addEventListener("change", calculateBookingTotal);
    endDate.addEventListener("change", calculateBookingTotal);
  }

  // Small CSS for filter buttons (aplicado dinámicamente)
  const style = document.createElement("style");
  style.textContent = `
        .filter-btn {
            color: #6b7280;
        }
        .filter-btn.active {
            background-color: #1e40af;
            color: white;
        }
        .filter-btn:hover {
            background-color: #3b82f6;
            color: white;
        }
    `;
  document.head.appendChild(style);
}

// -----------------------------
// NUEVAS PROPIEDADES (estáticas)
// -----------------------------
const propiedades = {
  1: {
    id: 1,
    titulo: "Depto 2 Amb. Palermo",
    descripcion:
      "Departamento moderno, 2 ambientes, totalmente amoblado en Palermo. Ideal para parejas.",
    price: 120000,
    property_type: "alquiler",
    bedrooms: 1,
    bathrooms: 1,
    area: 50,
    imagenes: [
      "https://picsum.photos/1200/800?random=11",
      "https://picsum.photos/1200/800?random=12",
      "https://picsum.photos/1200/800?random=13",
    ],
    mapa: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3280.123456!2d-58.395!3d-34.590!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0:0x123456789abcdef!2sPalermo!5e0!3m2!1ses!2sar!4v1693850000000",
  },
  2: {
    id: 2,
    titulo: "Casa Familiar",
    descripcion:
      "Casa con 3 dormitorios, pileta y amplio jardín. Perfecta para familias.",
    price: 450000,
    property_type: "compra",
    bedrooms: 3,
    bathrooms: 2,
    area: 180,
    imagenes: [
      "https://picsum.photos/1200/800?random=21",
      "https://picsum.photos/1200/800?random=22",
      "https://picsum.photos/1200/800?random=23",
    ],
    mapa: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3280.654321!2d-58.567!3d-34.612!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0:0xabcdef123456789!2sPilar!5e0!3m2!1ses!2sar!4v1693850000001",
  },
  3: {
    id: 3,
    titulo: "Monoambiente",
    descripcion:
      "Excelente monoambiente en Recoleta, cerca de universidades y zona céntrica.",
    price: 85000,
    property_type: "alquiler",
    bedrooms: 0,
    bathrooms: 1,
    area: 28,
    imagenes: [
      "https://picsum.photos/1200/800?random=31",
      "https://picsum.photos/1200/800?random=32",
      "https://picsum.photos/1200/800?random=33",
    ],
    mapa: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3280.987654!2d-58.395!3d-34.590!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0:0xabcdefabcdef123!2sRecoleta!5e0!3m2!1ses!2sar!4v1693850000002",
  },
};

// Estado del carrusel
let indiceCarrusel = 0;
let imagenesActuales = [];

// Abre modal con contenido de la propiedad
function abrirModal(id) {
  const propiedad = propiedades[id];
  if (!propiedad) return;

  currentPropertyId = id; // importante para reservas

  // Título y descripción
  document.getElementById("modal-titulo").textContent = propiedad.titulo;
  document.getElementById("modal-descripcion").textContent =
    propiedad.descripcion;

  // Badge según tipo
  const typeBadge = document.getElementById("modal-type-badge");
  typeBadge.textContent =
    propiedad.property_type === "alquiler" ? "Alquiler" : "Venta";
  typeBadge.className = `px-3 py-1 rounded-full text-sm font-medium ${
    propiedad.property_type === "alquiler"
      ? "bg-green-100 text-green-800"
      : "bg-blue-100 text-blue-800"
  }`;

  // Details
  document.getElementById("modal-details").innerHTML = `
    <div class="text-center">
      <div class="text-2xl font-bold text-brand-blue">${propiedad.bedrooms}</div>
      <div class="text-sm text-gray-500">Dormitorios</div>
    </div>
    <div class="text-center">
      <div class="text-2xl font-bold text-brand-blue">${propiedad.bathrooms}</div>
      <div class="text-sm text-gray-500">Baños</div>
    </div>
    <div class="text-center">
      <div class="text-2xl font-bold text-brand-blue">${propiedad.area}</div>
      <div class="text-sm text-gray-500">m²</div>
    </div>
  `;

  // Carrusel: cargar imágenes
  const carruselInner = document.getElementById("carrusel-inner");
  carruselInner.innerHTML = "";
  propiedad.imagenes.forEach((src) => {
    const imgWrap = document.createElement("div");
    imgWrap.className = "flex-shrink-0 w-full h-full";
    const img = document.createElement("img");
    img.src = src;
    img.alt = propiedad.titulo;
    img.className = "w-full h-full object-cover rounded-xl";
    imgWrap.appendChild(img);
    carruselInner.appendChild(imgWrap);
  });
  imagenesActuales = propiedad.imagenes;
  indiceCarrusel = 0;
  moverCarrusel(0);

  // Mapa
  const mapIframe = document.getElementById("mapa-iframe");
  mapIframe.src = propiedad.mapa;

  // Acciones del modal (reserva / contacto)
  const modalActions = document.getElementById("modal-actions");
  if (propiedad.property_type === "alquiler") {
    modalActions.innerHTML = `
      <button onclick="openBookingModal()" class="flex-1 bg-brand-blue text-white py-3 px-6 rounded-lg font-semibold hover:bg-brand-dark-blue transition">
        <i class="fas fa-calendar-check mr-2"></i>Reservar Ahora
      </button>
      <a href="https://wa.me/5491123456789?text=Hola, estoy interesado en ${encodeURIComponent(
        propiedad.titulo
      )}" target="_blank" class="flex-1 bg-green-500 text-white py-3 px-6 rounded-lg font-semibold hover:bg-green-600 transition text-center">
        <i class="fab fa-whatsapp mr-2"></i>Consultar
      </a>
    `;
  } else {
    modalActions.innerHTML = `
      <a href="https://wa.me/5491123456789?text=Hola, estoy interesado en comprar ${encodeURIComponent(
        propiedad.titulo
      )}" target="_blank" class="flex-1 bg-brand-blue text-white py-3 px-6 rounded-lg font-semibold hover:bg-brand-dark-blue transition text-center">
        <i class="fas fa-phone mr-2"></i>Contactar para Compra
      </a>
      <button onclick="requestMoreInfo()" class="flex-1 bg-gray-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-gray-700 transition">
        <i class="fas fa-info-circle mr-2"></i>Más Información
      </button>
    `;
  }

  // Mostrar modal
  document.getElementById("modalPropiedad").classList.remove("hidden");
  document.body.style.overflow = "hidden";
}

// Cierra modal
function cerrarModal() {
  document.getElementById("modalPropiedad").classList.add("hidden");
  document.body.style.overflow = "auto";
}

// Mueve carrusel
function moverCarrusel(d) {
  if (!imagenesActuales || imagenesActuales.length === 0) return;
  const c = document.getElementById("carrusel-inner");
  indiceCarrusel =
    (indiceCarrusel + d + imagenesActuales.length) % imagenesActuales.length;
  c.style.transform = `translateX(-${indiceCarrusel * 100}%)`;
}

// Filtrado de tarjetas en la grilla (botones)
function filtrarPropiedades(tipo) {
  // Actualiza el estado visual de los botones
  document
    .querySelectorAll(".filter-btn")
    .forEach((btn) => btn.classList.remove("active"));
  // marcar el botón activo (si el evento vino de un click)
  // detectamos el botón activo por el texto: mejor marcar por llamado
  // Buscamos el botón correspondiente
  const buttons = Array.from(document.querySelectorAll(".filter-btn"));
  const mapping = {
    todos: 0,
    alquiler: 1,
    compra: 2,
  };
  const idx = mapping[tipo];
  if (typeof idx !== "undefined" && buttons[idx])
    buttons[idx].classList.add("active");

  document.querySelectorAll(".propiedad").forEach((c) => {
    c.style.display =
      tipo === "todos" || c.dataset.tipo === tipo ? "block" : "none";
  });
}

// -----------------------------
// AUTH / BOOKING / UTILITIES (conservadas y adaptadas)
// -----------------------------
function openAuthModal(mode) {
  const modal = document.getElementById("auth-modal");
  const title = document.getElementById("auth-modal-title");
  const registerFields = document.getElementById("register-fields");
  const submitText = document.getElementById("auth-submit-text");
  const switchButton = document.getElementById("auth-switch");

  if (mode === "register") {
    title.textContent = "Crear Cuenta";
    registerFields.classList.remove("hidden");
    submitText.textContent = "Registrarse";
    switchButton.textContent = "¿Ya tienes cuenta? Inicia sesión";
    switchButton.setAttribute("data-mode", "login");
  } else {
    title.textContent = "Iniciar Sesión";
    registerFields.classList.add("hidden");
    submitText.textContent = "Ingresar";
    switchButton.textContent = "¿No tienes cuenta? Regístrate";
    switchButton.setAttribute("data-mode", "register");
  }

  modal.classList.remove("hidden");
  document.body.style.overflow = "hidden";
}

function closeAuthModal() {
  document.getElementById("auth-modal").classList.add("hidden");
  document.body.style.overflow = "auto";
  document.getElementById("auth-form").reset();
}

function switchAuthMode() {
  const switchButton = document.getElementById("auth-switch");
  const mode = switchButton.getAttribute("data-mode");
  closeAuthModal();
  setTimeout(() => openAuthModal(mode), 100);
}

async function handleAuthSubmit(e) {
  e.preventDefault();

  const form = e.target;
  const isRegister = !document
    .getElementById("register-fields")
    .classList.contains("hidden");

  const formData = {
    email: form.email.value,
    password: form.password.value,
  };

  if (isRegister) {
    formData.full_name = form["full-name"].value;
    formData.phone = form.phone.value;
  }

  try {
    const endpoint = isRegister ? "/register" : "/login";
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData),
    });

    const data = await response.json();

    if (response.ok) {
      authToken = data.token;
      currentUser = data.user;

      localStorage.setItem("authToken", authToken);
      localStorage.setItem("currentUser", JSON.stringify(currentUser));

      updateUIForLoggedInUser();
      closeAuthModal();
      showNotification(
        isRegister ? "Cuenta creada exitosamente" : "Sesión iniciada",
        "success"
      );
    } else {
      showNotification(data.detail || "Error en la autenticación", "error");
    }
  } catch (error) {
    console.error("Auth error:", error);
    showNotification("Error de conexión", "error");
  }
}

function updateUIForLoggedInUser() {
  const authButtons = document.getElementById("auth-buttons");
  const userMenu = document.getElementById("user-menu");
  if (authButtons) authButtons.classList.add("hidden");
  if (userMenu) userMenu.classList.remove("hidden");
  const userName = document.getElementById("user-name");
  if (userName && currentUser)
    userName.textContent =
      currentUser.full_name || currentUser.email || "Usuario";
}

function logout() {
  authToken = null;
  currentUser = null;
  localStorage.removeItem("authToken");
  localStorage.removeItem("currentUser");

  document.getElementById("auth-buttons").classList.remove("hidden");
  document.getElementById("user-menu").classList.add("hidden");

  showNotification("Sesión cerrada", "success");
}

// Booking functions (adaptadas para trabajar con propiedades locales o API si fuera necesario)
function openBookingModal() {
  if (!currentUser) {
    openAuthModal("login");
    showNotification("Debes iniciar sesión para hacer una reserva", "info");
    return;
  }

  // Set minimum date to today
  const today = new Date().toISOString().split("T")[0];
  document.getElementById("start-date").min = today;
  document.getElementById("end-date").min = today;

  document.getElementById("booking-modal").classList.remove("hidden");
  document.body.style.overflow = "hidden";
}

function closeBookingModal() {
  document.getElementById("booking-modal").classList.add("hidden");
  document.body.style.overflow = "auto";
  const form = document.getElementById("booking-form");
  if (form) form.reset();
  document.getElementById("booking-summary").classList.add("hidden");
}

function calculateBookingTotal() {
  const startDate = document.getElementById("start-date").value;
  const endDate = document.getElementById("end-date").value;

  if (startDate && endDate && currentPropertyId) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24));

    if (days > 0) {
      // Primero intentamos obtener la propiedad desde el objeto local
      const propiedadLocal = propiedades[currentPropertyId];
      if (propiedadLocal && propiedadLocal.price) {
        // Si price es mensual, lo convertimos a diario
        const dailyRate = propiedadLocal.price / 30;
        const total = Math.round(dailyRate * days);
        document.getElementById(
          "booking-total"
        ).textContent = `$${total.toLocaleString()}`;
        document.getElementById("booking-summary").classList.remove("hidden");
      } else {
        // fallback: intentar obtener desde la API
        fetch(`${API_BASE_URL}/properties/${currentPropertyId}`)
          .then((response) => response.json())
          .then((property) => {
            const dailyRate = (property.price || 0) / 30;
            const total = Math.round(dailyRate * days);
            document.getElementById(
              "booking-total"
            ).textContent = `$${total.toLocaleString()}`;
            document
              .getElementById("booking-summary")
              .classList.remove("hidden");
          })
          .catch(() => {
            showNotification("No se pudo calcular el total", "error");
          });
      }
    }
  }
}

async function handleBookingSubmit(e) {
  e.preventDefault();

  const formData = {
    property_id: currentPropertyId,
    start_date: document.getElementById("start-date").value,
    end_date: document.getElementById("end-date").value,
  };

  try {
    const response = await fetch(`${API_BASE_URL}/bookings`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify(formData),
    });

    const data = await response.json();

    if (response.ok) {
      closeBookingModal();
      // Simulate payment process
      processPayment(data.booking_id, data.total_amount);
    } else {
      showNotification(data.detail || "Error al crear la reserva", "error");
    }
  } catch (error) {
    console.error("Booking error:", error);
    showNotification("Error de conexión", "error");
  }
}

async function processPayment(bookingId, amount) {
  const confirmed = confirm(
    `¿Confirmas el pago de $${amount.toLocaleString()}?`
  );

  if (confirmed) {
    try {
      const response = await fetch(`${API_BASE_URL}/process-payment`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          booking_id: bookingId,
          amount: amount,
          payment_method: "credit_card",
        }),
      });

      const data = await response.json();

      if (response.ok) {
        showNotification(
          "¡Pago procesado exitosamente! Reserva confirmada.",
          "success"
        );
        cerrarModal();
      } else {
        showNotification("Error al procesar el pago", "error");
      }
    } catch (error) {
      console.error("Payment error:", error);
      showNotification("Error de conexión en el pago", "error");
    }
  }
}

// User bookings (conservada)
async function showMyBookings() {
  try {
    const response = await fetch(`${API_BASE_URL}/my-bookings`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });

    const bookings = await response.json();

    if (bookings.length === 0) {
      showNotification("No tienes reservas activas", "info");
      return;
    }

    alert(
      "Tus reservas:\n\n" +
        bookings
          .map(
            (b) =>
              `${b.title} - ${b.start_date} a ${
                b.end_date
              } - $${b.total_amount.toLocaleString()}`
          )
          .join("\n")
    );
  } catch (error) {
    console.error("Error loading bookings:", error);
    showNotification("Error al cargar las reservas", "error");
  }
}

// Utility functions
function toggleMobileMenu() {
  console.log("Toggle mobile menu");
}

function toggleUserMenu() {
  const dropdown = document.getElementById("user-dropdown");
  if (dropdown) dropdown.classList.toggle("hidden");
}

function requestMoreInfo() {
  const title = document.getElementById("modal-titulo").textContent;
  const message = `Hola, me gustaría recibir más información sobre la propiedad: ${title}`;
  window.open(
    `https://wa.me/5491123456789?text=${encodeURIComponent(message)}`,
    "_blank"
  );
}

function handleContactSubmit(e) {
  e.preventDefault();
  showNotification(
    "Mensaje enviado correctamente. Te contactaremos pronto.",
    "success"
  );
  e.target.reset();
}

function showNotification(message, type = "info") {
  const notification = document.createElement("div");
  notification.className = `fixed top-4 right-4 z-50 px-6 py-3 rounded-lg shadow-lg text-white transform transition-all duration-300 translate-x-full`;

  switch (type) {
    case "success":
      notification.classList.add("bg-green-500");
      break;
    case "error":
      notification.classList.add("bg-red-500");
      break;
    case "info":
      notification.classList.add("bg-blue-500");
      break;
    default:
      notification.classList.add("bg-gray-500");
  }

  notification.textContent = message;
  document.body.appendChild(notification);

  setTimeout(() => {
    notification.classList.remove("translate-x-full");
  }, 100);

  setTimeout(() => {
    notification.classList.add("translate-x-full");
    setTimeout(() => {
      if (notification.parentNode)
        notification.parentNode.removeChild(notification);
    }, 300);
  }, 3000);
}
// Agregar botón de cierre y clic fuera del modal dinámicamente
["modalPropiedad", "auth-modal", "booking-modal"].forEach((id) => {
  const modal = document.getElementById(id);
  if (!modal) return;

  const modalContent = modal.firstElementChild;
  if (!modalContent) return;

  // Crear botón X si no existe
  if (!modalContent.querySelector(".modal-close-btn")) {
    const closeBtn = document.createElement("button");
    closeBtn.innerHTML = "&times;";
    closeBtn.className =
      "modal-close-btn absolute top-2 right-2 text-gray-500 hover:text-gray-800 text-2xl font-bold";
    closeBtn.onclick = () => {
      if (id === "modalPropiedad") cerrarModal();
      if (id === "auth-modal") closeAuthModal();
      if (id === "booking-modal") closeBookingModal();
    };
    modalContent.appendChild(closeBtn);
  }

  // Cierre al hacer clic fuera del contenido
  modal.addEventListener("click", (e) => {
    if (e.target === modal) {
      if (id === "modalPropiedad") cerrarModal();
      if (id === "auth-modal") closeAuthModal();
      if (id === "booking-modal") closeBookingModal();
    }
  });
});

// Cerrar modales con ESC
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if (!document.getElementById("modalPropiedad").classList.contains("hidden"))
      cerrarModal();
    if (!document.getElementById("auth-modal").classList.contains("hidden"))
      closeAuthModal();
    if (!document.getElementById("booking-modal").classList.contains("hidden"))
      closeBookingModal();
  }
});
