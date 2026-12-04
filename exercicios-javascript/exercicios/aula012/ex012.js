var agorinha = new Date()
var hora = agorinha.getMilliseconds()
console.log(`O horário atual é de ${hora} horas`)
if (hora < 5) {
  console.log("Boa madrugada")
} else if (hora >= 5) {
  console.log("Bom dia")
} else if (hora >= 12) {
  console.log("Boa tarde")
} else {
  console.log("Boa noite")
}