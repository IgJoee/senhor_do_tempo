from django.http import JsonResponse
from django.shortcuts import render
from .models import Medicao

def index(request):
    return render(request, "painel/index.html")

def dados(request):
    return JsonResponse({
        m.nome: {"valor": m.valor, "atualizado": m.atualizado.isoformat()}
        for m in Medicao.objects.all()
    })
# Create your views here.
