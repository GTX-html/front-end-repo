let form = {nome:'João', sexo:'M', peso: 64.8, 
engordar(n=0){
console.log('engordou')
this.peso += n
}} 
form.engordar(3)
console.log(`${form.nome} engordou ${form.peso} quilos`)