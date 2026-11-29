from django.db import models

class Medicao(models.Model):
    nome = models.CharField(max_length=50, unique=True)
    valor = models.CharField(max_length=50)
    atualizado = models.DateTimeField(auto_now=True)

# Create your models here.
