let vetori = [4, 7, 0, 3, 4, 6]
/*for (let lvl = 0; lvl < vetori.length; lvl++) {
  console.log(vetori[lvl])
}
*/
vetori.sort()
for (let lvl in vetori) {
  console.log(`A posição ${lvl} contém o número ${vetori[lvl]}`)
}
let hs = new Date()
let hora = (`Hoje é dia ${hs.getDate()}/${hs.getMonth() + 1}. Agora são ${hs.getHours()}:${hs.getMinutes()}:${hs.getSeconds()}`)
console.log(hora)
