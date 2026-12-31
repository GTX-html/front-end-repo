fetch('https://httpbin.org/post', {
  method: "POST",
  headers: {
  "Content-Type": "application/json"
},
  body: JSON.stringify({
  id: 123,
  name: "Daniel",
  idade: 15
})
}).then((response) => {
  if (response.ok) {
    return response.json()
  } else {
    console.error(`Deu erro meu mano ERRO ${response.status}`)
  }
}).then((json) => console.log(json)).catch((erro) => console.error("Deu erro. Tente novamente"))