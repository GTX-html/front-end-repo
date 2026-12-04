
function baterPonto() {
  let data = new Date()
  var ponto = document.getElementById('divn0')
  const double = ponto.cloneNode(true)
  const container = ponto.parentElement
  const clt = document.querySelector('.clt')
  const date = document.querySelector('.date')
  const hour = document.querySelector('.hour')

for (let n = 1; n < 50; n++) {
  ponto.cloneNode(true)
  double.id += `divn${n}`
  }

  container.appendChild(double)
  clt.innerHTML = `João`
  date.innerHTML = `${data.getHours()}:${data.getMinutes()}:${data.getSeconds()}`
  hour.innerHTML = `${data.getDate()}/${data.getMonth() + 1}/${data.getFullYear()}`
  
}