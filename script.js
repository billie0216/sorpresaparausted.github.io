/* script.js */
const canvas = document.getElementById('canvas1');
const ctx = canvas.getContext('2d', { willReadFrequently: true });

const introCurtain = document.getElementById('introCurtain');
const surpriseButton = document.getElementById('surpriseButton');

const palabras = ["ERES", "EL MOTIVO", "DE CADA", "SONRISA", "Y TAMBIEN", "ALEGRAS",
    "MI VIDA", "CADA DIA", "MI AIRE", "MI VIDA", "MI BELLA", "MI PANDITA","ERES TODO ESO","Y NUNCA DUDES",
"QUE JUAN DIEGO","ESTA MUY","PERO MUYYY","ENAMORADO","DE TI :)"];
let indicePalabra = 0;
let formandoCorazon = false;
let musicaIniciada = false;

// Obtener la música aquí (después de que el DOM esté cargado)
let musica = null;
document.addEventListener('DOMContentLoaded', () => {
    musica = document.getElementById('cancionInfinita');
});


function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', resize);
resize();

let particlesArray = [];
const numberOfParticles = 2500;
const colors = ['#ff0055', '#ff1177', '#ff5588', '#ff0000', '#ff0080'];

const mouse = {
    x: null,
    y: null,
    radius: 100
};

// Mover el event listener del mouse aquí para evitar conflictos con el botón
canvas.addEventListener('mousemove', (e) => { // Solo el canvas reacciona al mouse
    mouse.x = e.clientX; // Usar clientX/Y para coordenadas relativas a la ventana
    mouse.y = e.clientY;
});
// Cuando la cortinilla está visible, el mouse no debe interactuar con las partículas
// Por eso, la interactividad del mouse solo se activa en el canvas.

class Particle {
    constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 2 + 1;
        this.baseX = this.x;
        this.baseY = this.y;
        this.density = (Math.random() * 40) + 5;
        this.color = colors[Math.floor(Math.random() * colors.length)];
        this.targetX = null;
        this.targetY = null;
        this.isFormingText = false;
        this.ease = 0.08;
    }

    draw() {
        ctx.fillStyle = this.color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
    }

    update() {
        if (this.isFormingText && this.targetX !== null) {
            this.x += (this.targetX - this.x) * this.ease;
            this.y += (this.targetY - this.y) * this.ease;

            if (formandoCorazon && Math.abs(this.targetX - this.x) < 1) {
                let palpitar = Math.sin(Date.now() * 0.005) * 0.5;
                this.x += palpitar;
                this.y += palpitar;
            }
        } else {
            let dx = mouse.x - this.x;
            let dy = mouse.y - this.y;
            let distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < mouse.radius) {
                let forceDirectionX = dx / distance;
                let forceDirectionY = dy / distance;
                let force = (mouse.radius - distance) / mouse.radius;
                this.x -= forceDirectionX * force * this.density;
                this.y -= forceDirectionY * force * this.density;
            } else {
                if (this.x !== this.baseX) {
                    this.x -= (this.x - this.baseX) * 0.1;
                }
                if (this.y !== this.baseY) {
                    this.y -= (this.y - this.baseY) * 0.1;
                }
            }
        }
    }
}

function init() {
    particlesArray = [];
    for (let i = 0; i < numberOfParticles; i++) {
        particlesArray.push(new Particle());
    }
}

function formText(text) {
    formandoCorazon = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    let fontSize = Math.min(canvas.width / (text.length * 0.8), 180);
    ctx.font = `bold ${fontSize}px Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'white';
    ctx.fillText(text, canvas.width / 2, canvas.height / 2);

    const data = ctx.getImageData(0, 0, canvas.width, canvas.height);
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    let positions = [];
    for (let y = 0; y < data.height; y += 4) {
        for (let x = 0; x < data.width; x += 4) {
            if (data.data[(y * 4 * data.width) + (x * 4) + 3] > 128) {
                positions.push({ x: x, y: y });
            }
        }
    }

    positions = positions.sort(() => Math.random() - 0.5);

    for (let i = 0; i < particlesArray.length; i++) {
        if (positions[i]) {
            particlesArray[i].targetX = positions[i].x;
            particlesArray[i].targetY = positions[i].y;
            particlesArray[i].isFormingText = true;
        } else {
            particlesArray[i].isFormingText = false;
            particlesArray[i].targetX = null;
        }
    }
}

function formHeart() {
    formandoCorazon = true;
    let heartPositions = [];
    const scale = Math.min(canvas.width, canvas.height) / 40;
    const offsetX = canvas.width / 2;
    const offsetY = canvas.height / 2 - scale * 5;

    for (let t = 0; t <= Math.PI * 2; t += 0.01) {
        const x = 16 * Math.pow(Math.sin(t), 3);
        const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
        heartPositions.push({ x: x * scale + offsetX, y: y * scale + offsetY });
    }

    for (let i = 0; i < particlesArray.length; i++) {
        let target = heartPositions[i % heartPositions.length];
        particlesArray[i].targetX = target.x + (Math.random() - 0.5) * 10;
        particlesArray[i].targetY = target.y + (Math.random() - 0.5) * 10;
        particlesArray[i].isFormingText = true;
    }
}

function animate() {
    ctx.fillStyle = 'rgba(5, 5, 5, 0.15)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (let i = 0; i < particlesArray.length; i++) {
        particlesArray[i].update();
        particlesArray[i].draw();
    }
    requestAnimationFrame(animate);
}

// --- LÓGICA ACTUALIZADA PARA LA MÚSICA Y EL FLUJO ---

surpriseButton.addEventListener('click', (e) => {
    // e.stopPropagation evita que el clic "atraviese" el botón y active el canvas accidentalmente
    e.stopPropagation();

    // 1. Solo ocultamos la cortinilla
    introCurtain.classList.add('hidden');

    // 2. Activamos el escucha de clics en el canvas
    // NOTA: No reproducimos música aquí ni llamamos a formText
    canvas.addEventListener('click', handleCanvasClick);

    console.log("Cortinilla quitada. Esperando clic en el canvas para música y texto.");
});

function handleCanvasClick() {
    // REPRODUCIR MÚSICA: Ahora se intenta aquí, en el primer toque al canvas tras el botón
    if (musica && !musicaIniciada) {
        musica.volume = 1.0;
        musica.play()
            .then(() => {
                musicaIniciada = true;
                console.log("Música iniciada con éxito");
            })
            .catch(e => console.error("Error al reproducir música:", e));
    }

    // CONTROL DE PALABRAS / CORAZÓN (Se mantiene igual)
    if (indicePalabra < palabras.length) {
        formText(palabras[indicePalabra]);
        indicePalabra++;
    } else if (indicePalabra === palabras.length) {
        formHeart();
        indicePalabra++;
    } else {
        indicePalabra = 0;
        formText(palabras[indicePalabra]);
        indicePalabra++;
    }
}

init();
animate();


init();
animate();