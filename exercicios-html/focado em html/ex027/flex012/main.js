const menu = document.getElementById("lista")
const lista = document.getElementById("content")
const fundo = document.getElementById('fundinho')

function abrirMenu() {
  menu.style.width = '50vw'
  menu.style.display = 'block'
  lista.style.display = 'block'
  lista.style.opacity = '1'
  
}
function fecharMenu() {
  menu.style.width = '0vw'
  lista.style.display = 'none'
}
/* noCondição que me possibilitou fazer um efeito complicado */
  if (menu.style.display = 'block') {
    fundo.onclick = 'fecharMenu()'
  }