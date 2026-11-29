import paho.mqtt.client as mqtt
from django.core.management.base import BaseCommand
from painel.models import Medicao

def ao_conectar(client, userdata, flags, reason_code, properties):
    print("Conectado ao broker:", reason_code)
    client.subscribe("estacao/#")

def ao_receber(client, userdata, msg):
    Medicao.objects.update_or_create(
        nome=msg.topic.split("/")[-1],
        defaults={"valor": msg.payload.decode()},
    )

class Command(BaseCommand):
    def handle(self, *args, **options):
        client = mqtt.Client(mqtt.CallbackAPIVersion.VERSION2)
        client.on_connect = ao_conectar
        client.on_message = ao_receber
        client.connect("127.0.0.1", 1884)
        client.loop_forever()