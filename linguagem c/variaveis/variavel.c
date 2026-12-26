#include <stdio.h>
#define texto "Formulário básico"

int main() {
  int idade = 0;
  float altura = 0.0;
  char nome[60] = "";

  printf("%s\n\n", texto);
  printf("Informe seu nome: \n");
  scanf("%s", &nome);

  printf("Informe sua idade: \n");
  scanf("%d", &idade);

  printf("Informe sua altura: \n");
  scanf("%f", &altura);
  
  printf("Resultado do formulário: \n");
  printf("Seu nome é: %s\n", nome);
  printf("Sua idade é de %d anos\n", idade);
  printf("Sua altura é de %.2f metros de altura\n\n", altura);
}