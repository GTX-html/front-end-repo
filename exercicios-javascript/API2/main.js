
form.addEventListener("submit", (event) => {
  event.preventDefault()
})

function porDados(dados) {
  document.querySelector(".cep").innerHTML = `<strong>CEP: </strong>${dados.cep.replace(/^(\d{5})(\d{3})$/, "$1-$2")}`
  document.querySelector(".cidade").innerHTML = `<strong>Cidade: </strong>${dados.city}`
  document.querySelector(".estado").innerHTML = `<strong>Estado: </strong>${dados.state}`
  if (dados.neighborhood === null) {
    document.querySelector(".bairro").innerHTML = `<strong>Bairro: </strong><em>Este CEP não especifica bairro</em>`
  } else if (dados.neighborhood !== null) {
    document.querySelector(".bairro").innerHTML = `<strong>Distrito: </strong>${dados.neighborhood}`

  } else {
    document.querySelector(".bairro").innerHTML = `<strong>Bairro: </strong>${dados.neighborhood}`
      
  }
  if (dados.street === null) {
   if (dados.street === null && dados.neighborhood !== null) {
    document.querySelector(".rua").innerHTML = `<strong>Rua: </strong><em>Este CEP não especifica uma rua pois é um distrito</em>`
  } else {
    document.querySelector(".rua").innerHTML = `<strong>Rua: </strong><em>Este CEP não especifica uma rua</em>`
    
  }
  } else {
    document.querySelector(".rua").innerHTML = `<strong>Rua: </strong>${dados.street}`
    
  }
}
async function chamarApi(codigo) {
  try {
    let resposta = await fetch(`https://brasilapi.com.br/api/cep/v2/${codigo}`)
    if (resposta.status === 400) {
      throw new Error(`Ocorreu um erro ${resposta.status}`)
    } else if (resposta.status === 404) {
      console.error('Não encontramos um endereço que condiza')
      document.querySelector("#aviso").innerHTML = 'Não encontramos um endereço que condiza'
      document.querySelector(".cep").innerHTML = "<strong>CEP: </strong> Aguardando..."
      document.querySelector(".cidade").innerHTML = "<strong>Cidade: </strong>Aguardando..."
      document.querySelector(".estado").innerHTML = "<strong>Estado: </strong>Aguardando..."
      document.querySelector(".bairro").innerHTML = "<strong>Bairro: </strong>Aguardando..."
      document.querySelector(".rua").innerHTML = "<strong>Rua: </strong>Aguardando..."
    } else if (resposta.status >= 500) {
      console.error(`Erro no servidor`)
    } else if (!resposta.ok) {
     console.error(`Houve um erro inesperado. ${resposta.status}`)
    } else {
    const dados = await resposta.json()
    console.log(dados)
    porDados(dados)
    }
  } catch (e) {
    console.error(`${e}`)

 }
}

function enviarCep() {
  const cep_inp = document.getElementById("codigo-postal")
  let codigo = document.getElementById("codigo-postal").value.replace("/\D/g", "")
  if (codigo.length < 8) {
    const aviso = document.getElementById("aviso")
    cep_inp.style.outline = "red"
    aviso.innerHTML = 'O formato tem que condizer com o esperado'
    document.querySelector(".cep").innerHTML = "<strong>CEP: </strong> Aguardando..."
      document.querySelector(".cidade").innerHTML = "<strong>Cidade: </strong>Aguardando..."
      document.querySelector(".estado").innerHTML = "<strong>Estado: </strong>Aguardando..."
      document.querySelector(".bairro").innerHTML = "<strong>Bairro: </strong>Aguardando..."
      document.querySelector(".rua").innerHTML = "<strong>Rua: </strong>Aguardando..."
  } else {
    cep_inp.style.borderColor = "normal"
    aviso.innerHTML = ""
  }
  chamarApi(codigo)
}