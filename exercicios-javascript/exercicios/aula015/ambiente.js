var num = [3, 8, 2, 4, 6, 1]
num.push(7)
num[7] = 5
console.log(`${num}`)
console.log(`${num.length}`)
let lvl = num.indexOf(7)
if (lvl === -1) {
  console.log('Não achamos a posição desse número pois ele não existe nessa array')
} else {
  console.log(`${num.sort()}`)
  console.log(`O número ${num[lvl]} está no elemento do índice ${lvl}`)
}