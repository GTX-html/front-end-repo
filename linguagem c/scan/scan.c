#include <stdio.h> 
#include <string.h>

int main() {
  char nome[10];
  int idade = 0;

  printf("Informe seu nome e idade: \n");
  scanf("%9s + %d", &nome, &idade);

  printf("Seu nome é %s e você tem %d anos de idade\n", nome, idade);
}