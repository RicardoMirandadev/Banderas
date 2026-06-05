let darkBTN = document.querySelector("#darkmode")
let documento = document.querySelector("html")
const sonido = new Audio('./klink.mp3')


function alternarModoOscuro(params){
    documento.classList.toggle("dark")
}
darkBTN.addEventListener("click", alternarModoOscuro)


async function cargarPaises() {
  const response = await fetch("./data.json");
  const paises = await response.json();              
  const contenedor = document.getElementById("paisesContainer")

  paises.forEach((pais) => {
    contenedor.insertAdjacentHTML('beforeend', `
      <article class="bg-white rounded-lg shadow-md overflow-hidden border border-gray-100 cursor-pointer dark:bg-[#2b3743]">
        <img src="${pais.flags.svg}" alt="Bandera de ${pais.name}" class="w-full h-40 object-contain bg-gray-100 dark:bg-gray-700">
        <div class="p-6 text-gray-800 dark:text-gray-300">
          <h2 class="text-xl font-extrabold mb-4">${pais.name}</h2>
          <ul class="text-sm space-y-2">
            <li><strong>Población:</strong> ${pais.population.toLocaleString()}</li>
            <li><strong>Región:</strong> ${pais.region}</li>
            <li><strong>Capital:</strong> ${pais.capital ?? "N/A"}</li>
          </ul>
        </div>
      </article>
    `)
  })

  aplicarEfectoHolo()
}
cargarPaises()


function aplicarEfectoHolo() {
  document.querySelectorAll('#paisesContainer article').forEach(card => {
    const overlay = document.createElement('div')
    overlay.style.cssText = `
      position: absolute; inset: 0; border-radius: inherit;
      opacity: 0; pointer-events: none;
      mix-blend-mode: color-dodge;
      background: conic-gradient(
        from 0deg at 0% 100%,
        #ff006680, #ff6b0080, #ffee0080, #00ff8880, #00bfff80, #bf00ff80, #ff006680
      );
    `
    card.style.position = 'relative'
    card.style.transformStyle = 'preserve-3d'
    card.appendChild(overlay)

    let mouseEnTarjeta = false

    card.addEventListener('mouseenter', () => {
      if (card.dataset.animando === 'true') return
      card.dataset.animando = 'true'
      mouseEnTarjeta = true
      let vuelta = 0
      const totalVueltas = 2
      const duracion = 350

      function animarVuelta() {
        if (!mouseEnTarjeta || vuelta >= totalVueltas) {
          overlay.style.opacity = '0'
          overlay.style.transition = 'opacity 0.3s'
          card.style.transform = ''
          card.style.boxShadow = 'none'
          card.dataset.animando = 'false'
          return
        }
        vuelta++
        const inicio = performance.now()
        function frame(now) {
        
          const t = Math.min((now - inicio) / duracion, 1)
          const rotateY = (t - 0.5) * 30
          const rotateX = (0.5 - t) * 15
          overlay.style.opacity = t < 0.5 ? String(t * 2) : String((1 - t) * 2)
          overlay.style.transition = 'none'
          overlay.style.background = `linear-gradient(
            135deg,
            transparent ${Math.round((t * 100) - 30)}%,
            #ff006680 ${Math.round(t * 100 - 15)}%,
            #ffee0080 ${Math.round(t * 100)}%,
            #00bfff80 ${Math.round(t * 100 + 15)}%,
            transparent ${Math.round(t * 100 + 30)}%
          )`
          
          if (t < 1) {
            requestAnimationFrame(frame)
          } else {
            animarVuelta()
          }
        }
        requestAnimationFrame(frame)
      }
      animarVuelta()
    })

   card.addEventListener('mouseleave', () => {
      // Solo le avisamos al JS que el mouse ya no está encima para cuando termine la animación
      mouseEnTarjeta = false
    })

    card.addEventListener('click', (e) => {
      card.style.transform = 'perspective(600px) rotateX(10deg) scale(0.95)'
      sonido.currentTime = 0
      sonido.play()
      const rect = card.getBoundingClientRect()
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top
      const ripple = document.createElement('div')
      ripple.style.cssText = `
        position: absolute;
        left: ${x}px;
        top: ${y}px;
        width: 0px;
        height: 0px;
        border-radius: 50%;
        transform: translate(-50%, -50%);
        pointer-events: none;
        mix-blend-mode: color-dodge;
        background: radial-gradient(circle,
          #ffffff90 0%,
          #00bfff80 20%,
          #bf00ff60 40%,
          #ff006640 60%,
          transparent 70%
        );
      `
      card.appendChild(ripple)
      const inicio = performance.now()
      const duracion = 600
      const maxSize = Math.max(rect.width, rect.height) * 2.5
      function frame(now) {
        const t = Math.min((now - inicio) / duracion, 1)
        ripple.style.width = Math.round(t * maxSize) + 'px'
        ripple.style.height = Math.round(t * maxSize) + 'px'
        ripple.style.opacity = String(1 - t)
        if (t < 1) {
          requestAnimationFrame(frame)
        } else {
          ripple.remove(() => { card.style.transform = '' }, 100)
        
        }
        
      }
      requestAnimationFrame(frame)
    })
  })
}