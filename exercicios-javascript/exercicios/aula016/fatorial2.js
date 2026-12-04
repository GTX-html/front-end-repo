function fatorar(n1) {
if (n1 == 1) {
  return 1
} else {
  return n1 * fatorar(n1 - 1)
}
}
console.log(fatorar(5))