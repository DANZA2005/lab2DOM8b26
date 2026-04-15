const data = [
  { id: "p01", title: "Aurora", desc: "Luz suave y cielo polar", src: "https://picsum.photos/id/1018/1200/675" },
  { id: "p02", title: "Montaña", desc: "Rocas y niebla", src: "https://picsum.photos/id/1015/1200/675" },
  { id: "p03", title: "Ciudad", desc: "Atardecer urbano", src: "https://picsum.photos/id/1011/1200/675" },
  { id: "p04", title: "Bosque", desc: "Verde profundo", src: "https://picsum.photos/id/1020/1200/675" },
  { id: "p05", title: "Mar", desc: "Horizonte y calma", src: "https://picsum.photos/id/1016/1200/675" },
{ id: "p06", title: "Ruta", desc: "Camino en perspectiva", src: "https://picsum.photos/id/1005/1200/675" }
];

// Elementos del DOM
const thumbs = document.querySelector("#thumbs");
const carousel = document.querySelector("#carousel");
const heroImg = document.querySelector("#heroImg");
const heroTitle = document.querySelector("#heroTitle");
const heroDesc = document.querySelector("#heroDesc");
const counter = document.querySelector("#counter");
const likeBtn = document.querySelector("#likeBtn");
const prevBtn = document.querySelector("#prevBtn");
const nextBtn = document.querySelector("#nextBtn");
const playBtn = document.querySelector("#playBtn");
const frame = document.querySelector(".frame");

//trabajar con el estado de la aplicación
let currentIndex = 0;//imagen de la que se muestra en el hero
const likes = {};// Objeto para almacenar los likes por id de imagen

let autoPlayId = null; // Variable para almacenar el ID del intervalo de autoplay
let isPlaying = false; // Variable para controlar el estado de reproducción automática}
const AUTO_TIME = 3000; // Tiempo en milisegundos para el autoplay (3 segundos)

// dots y tracks no sirve en el documento actual, se intenta buscar, pero si no se ecuentran se crearan usando js
let dots = document.querySelector("#dots");
let track = document.querySelector(".track");

//variables para detectar el swipe
let startX = 0; // Variable para almacenar la posición inicial del toque
let currentX = 0; // Variable para almacenar la posición actual del toque
let isDragging = false; // Variable para indicar si se está arrastrando
let moved = false; // Variable para indicar si se ha movido el dedo durante el toque
//distancia minima para considerar un swipe
const SWIPE_THRESHOLD = 50; // Umbral de movimiento para considerar un swipe

// para usar el modal
let modal = null;
let modalImg = null;
let modalTitle = null;
let modalDesc = null;
let modalCounter = null;
let modalPrevBtn = null;
let modalNextBtn = null;
let modalCloseBtn = null;
let zoomInBtn = null;
let zoomOutBtn = null;
let zoomResetBtn = null;
let modalScale = 1; // Variable para controlar el nivel de zoom en el modal 

/*
crear un track del carrusel
Crea un contenedor .track que tendra todas la imagenes
alineadas horizotalmente
Es la base del efecto slide con translatex
*/
function createTrack() {
  //si existe no hacer nada
  if (track) return;

  // si no existe crear el track y agregarlo al DOM
  track = document.createElement("div");
  track.classList.add("track");

  data.forEach((item) => {
    const img = document.createElement("img");
    img.scr = item.src;
    img.alt = item.title;

  });
  frame.prepend(track);
}

/* 
  Crear los dots de navegación 
  Crear los botones indicadores del carrusel
  Cada dot va a representar una imagen
  El dot activo debe coincidir con currentIndex
*/

function createDots() {
  //si existe no hacer nada
  if (!dots) {
    //si no existe crear los dots y agregarlos al DOM
    dots = document.createElement("div");
    dots.id = "dots";
    dots.className = "dots";
    frame.appendChild(dots);
  }
  //renderizar los dots
  dots.innerHTML = data.map((_, index) => {
    return `
     <button class="dot ${index === currentIndex ? 'active' : ''}" type="button" data-index="${index}" aria-label="Ir a la imagen $">
     </button>
    `;
  }).join("");
}

//funcion que actualiza el track para mostrar la imagen actual
function updateTrack(animate = true) {
  if (!track) return; // Si no hay track, salir
  track.computedStyleMap.transition = animate ? "Transform 0.5s ease" : "none"; // Aplicar transición solo si animate es true
}

// funcion de metadatos para el swipe
function updateMeta() {
  const item = data[currentIndex];
  heroTitle.textContent = item.title;//actualizar el titulo
  heroDesc.textContent = item.desc;//actualizar la descripcion
  counter.textContent = `${currentIndex + 1} / ${data.length}`; //actualizar el contador
}

// update de los thumbs
function updateThumbs() {
  document.querySelectorAll(".thumb").forEach((thumb, index) => {
    thumb.classList.toggle("active", index === currentIndex);
  });
}

function updateCarousel() {
  document.querySelectorAll(".carousel-item").forEach((item, index) => {
    item.classList.toggle("active", index === currentIndex);
  });
}


// update de los dots
function updateDots() {
  document.querySelectorAll(".dot").forEach((dot, index) => {
    dot.classList.toggle("active", index === currentIndex);
  });
}

function updateLikeBtn() {
  const isLiked = likes[currentItem.id];// Obtener el nuevo estado de like
  likeBtn.textContent = isLiked ? "▤" : "▧"; // Actualizar el texto del botón de like
  likeBtn.classList.toggle("on", isLiked); // Agregar o quitar la clase "on" según el estado de like  
  likeBtn.setAttribute("aria-pressed", isLiked); // Actualizar el atributo aria-pressed para accesibilidad
}

// Renderizar las miniaturas 
function renderThumbs() {
  thumbs.innerHTML = data.map((item, index) => {
    return `
      <article data-index="${index}" class="thumb ${index === currentIndex ? 'active' : ''}">
      <span class="badge">${index + 1}</span>
      <img src="${item.src}" alt="${item.title}">
      </article>
    `;
  }).join("");
}

function renderCarousel() {
  carousel.innerHTML = data.map((item, index) => {
    return `
      <article data-index="${index}" class="carousel-item ${index === currentIndex ? 'active' : ''}">
        <span class="badge">${index + 1}</span>
        <img src="${item.src}" alt="${item.title}">
      </article>
    `;
  }).join("");
}
function renderHero(index){
  const item = data[index];

  //actualizar la imagen principal
  heroImg.src = item.src;
  heroImg.alt = item.title;

  //actualizar el titulo y la descripcion
  heroTitle.textContent = item.title;
  heroDesc.textContent = item.desc;

  //actualizar el contador de likes
  counter.textContent = `${index + 1}/ ${data.length}`;

  // Recorrer miniaturas para marcar la activa
  document.querySelectorAll(".thumb").forEach((thumb, i) => {
    thumb.classList.toggle("active", i === index);
  });

  document.querySelectorAll(".carousel").forEach((carousel, i) => {
    carousel.classList.toggle("active", i === index);
  });

  //actualizar el estado del boton de like
  const isLiked = likes[item.id] === true;

  // Cambiar el estado del botón de like
  likeBtn.textContent = isLiked ? "▤" : "▧";

  // Agregar o quitar la clase "liked" al botón de like
  likeBtn.classList.toggle("on", isLiked);



}

thumbs.addEventListener("click", (e) => {
  const thumb = e.target.closest(".thumb");
  if (!thumb) return; // Si no se hizo clic en una miniatura, salir
  currentIndex = Number(thumb.dataset.index); // Obtener el índice de la miniatura clicada
  renderHero(currentIndex);
});

carousel.addEventListener("click", (e) => {
  const item = e.target.closest(".carousel-item");
  if (!item) return;
  currentIndex = Number(item.dataset.index);
  renderHero(currentIndex);
});

likeBtn.addEventListener("click", () => {
  const currentItem = data[currentIndex];
  // Alternar el estado de like para la imagen actual
  likes[currentItem.id] = !likes[currentItem.id];
  updateLikeBtn(); // Actualizar el botón de like para reflejar el nuevo estado
})

// cambiar el boton de play a pause y viceversa
function updatePlayButton() {
  playBtn.textContent = isPlaying ? "⏸" : "▶";
  playBtn.dataset.state = isPlaying ? "pause" : "play";

}

function changeSlide(newIndex) {
  heroImg.classList.add("fade-out"); // Agregar clase para animación de desvanecimiento
  setTimeout(() => {
    currentIndex = newIndex;
    renderHero(newIndex);
    heroImg.classList.remove("fade-out"); // Quitar clase después de cambiar la imagen
  }, 350); // Esperar a que termine la animación antes de cambiar la imagen
}

function nextSlide() {
  const newIndex = (currentIndex + 1) % data.length; // Calcular el índice de la siguiente imagen
  changeSlide(newIndex);
}

function prevSlide() {
  const newIndex = (currentIndex - 1 + data.length) % data.length; // Calcular el índice de la imagen anterior
  changeSlide(newIndex);
}

function startAutoPlay() {
  autoPlayId = setInterval(() => {
    nextSlide();
  }, AUTO_TIME);
  isPlaying = true;
  updatePlayButton();
}

function stopAutoPlay() {
  clearInterval(autoPlayId);
  autoPlayId = null;
  isPlaying = false;
  updatePlayButton();
}

function tooggleAutoPlay() {
  if (isPlaying){
    stopAutoPlay();
  } else {
    startAutoPlay();
  }
}

function renderAll() {
  updateTrack(animate);
  updateMeta();
  updateThumbs();
  updateCarousel();
  updateDots();
  updateLikeBtn();
}

/*Animacion pop del like 
Agrega o elimina la clase "pop" para reiniciar la animacion CSS al dar click */
function animateLikePop() {
  likeBtn.classList.remove("pop"); // Quitar la clase para reiniciar la animación
  void likeBtn.offsetWidth; // Forzar reflow para reiniciar la animación
  likeBtn.classList.add("pop"); // Agregar la clase para iniciar la animación
}

//Manejo de SWIPE
// registra la posición inicial del toque y activa el modo de arrastre
function handlerUp(e) {
  startX = e.clientX; // Guardar la posición inicial del toque
  currentX = e.clientX; // Inicializar la posición actual del toque
  isDragging = true; // Indicar que se ha iniciado un arrastre
  moved = false; // Reiniciar el indicador de movimiento

  if  (track) {
    track.computedStyleMap.transition = "none"; // Desactivar la transición para un movimiento suave
  }
}

// Manejo de Swipe - movimiento
// Actualiza la posición actual del toque y calcula la diferencia de movimiento para detectar un swipe
function handlerPointerMove(e) {
  if (!isDragging) return; // Si no se está arrastrando, salir
  currentX = e.clientX; // Actualizar la posición actual del toque
  const diff = currentX - startX; // Calcular la diferencia de movimiento

  if (Math.abs(diff) > 5) {
    moved = true; // Indicar que se ha movido el dedo
  }

}

// Manejo de Swipe - fin del toque
// Al finalizar el toque, verifica si se ha movido lo suficiente para considerar un swipe y cambia la imagen en consecuencia
// Si supiera el umbral, cambia la imagen
// Si no, regresa a la posición original
function handlerPointerDown(e) {
  if (!isDragging) return; // Si no se estaba arrastrando, salir

  const diff = currentX - startX; // Calcular la diferencia de movimiento
  isDragging = false; // Indicar que se ha terminado el arrastre

  if (Math.abs(diff) > SWIPE_THRESHOLD) {
    if (diff < 0) {
      nextSlide(); // Si el movimiento es hacia la izquierda, mostrar la siguiente imagen
    }
    else {
      prevSlide(); // Si el movimiento es hacia la derecha, mostrar la imagen anterior
    }
  } else {
    updateTrack(true) // Si no se ha movido lo suficiente, regresar a la posición original con animación
  }
}


nextBtn.addEventListener("click", nextSlide);
prevBtn.addEventListener("click", prevSlide);
playBtn.addEventListener("click", tooggleAutoPlay);

document.addEventListener("keydown", (e) => {
  if (e.key === "ArrowRight" ){
    nextSlide();
  } else if (e.key === "ArrowLeft"){
    prevSlide();
  }
});

//eventos de Swipe con el mouse
frame.addEventListener("pointerdown", handlerPointerDown)
frame.addEventListener("pointermove", handlerPointerMove)
frame.addEventListener("pointerUp", handlerUp)
frame.addEventListener("pointerLeave", handlerUp)

renderCarousel();
renderThumbs();
renderHero(currentIndex); // Mostrar la primera imagen al cargar la página