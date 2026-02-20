
### 💻 . 1 # Requisitos para rodar aplicação
- Nodejs (v22.20.0)
- WSL funcionando
- Docker Desktop Instalado (v29.2.0)

obs.: Verifique na BIOS do seu computador se a opção __Intel Virtualization Technology__ está como `enabled`, caso contrário o docker não vai iniciar.


### ✨. 2 # Docker Container e Kafka: Configuração

Nessa seção estará o passo-a-passo da configuração do ambiente do docker

Suba todos os containers com:

``` bash
docker exec -it stack-telemetria-kafka-1 kafka-topics --list --bootstrap-server localhost:9092
```

### 📣. 2 # Tópico telemtry

Para criar o tópico telemetry com as configurações necessárias, execute o seguinte comando em um terminal no diretório que possui o arquivo `docker.compose.yml`:
``` bash
docker exec -it stack-telemetria-kafka-1 kafka-topics --create --topic telemetry.raw --bootstrap-server localhost:9092 --partitions 1 --replication-factor 1
```

Verifique se o tópico foi criado com o comando:

``` bash
docker exec -it stack-telemetria-kafka-1 kafka-topics --list --bootstrap-server localhost:9092
```

### 📩. 3 # Configuração de APIs

Para configuração do gateway-service e do processing-service execute o comando `npm i` para instalar as dependências de ambos os serviços. 

Abaixo está uma cópia dos conteúdos do arquivo .env para configuração do ambiente _(informação pública apenas para outras pessoas poderem executar o código, porém profissionalmente, o conteúdo do .env não deve ser público para manter a segurança das aplicações)_.

#### .env: gateway-service

```
KAFKA_BROKER=localhost:9092
PORT=3000
```

#### .env: processing-service

```
PORT=3001

# - Kafka
KAFKA_BROKER=kafka:9092
KAFKA_GROUP_ID=telemetry-group
KAFKA_TOPIC=telemetry.raw

# - InfluxDB
INFLUX_URL=http://influxdb:8086
INFLUX_TOKEN=telemetry-token
INFLUX_ORG=telemetry-org
INFLUX_BUCKET=telemetry-bucket

# - Mongo
MONGO_URI=mongodb://mongo:27017/telemetry

# - Redis
REDIS_HOST=redis
REDIS_PORT=6379
```

para rodar a aplicação do gateway utilize o comando: `npm run start:dev`

obs.: Caso esteja rodando via Docker Compose, não é necessário rodar npm run start:dev, pois os serviços já sobem automaticamente.

### 📌. 4 # Testes realizados

#### Testes: gateway-service

__1. Enviar informação através do gateway para o kafka:__
```bash
curl -X POST http://localhost:3000/v1/telemetry -H "Content-Type: application/json" -d '{"lat":-23.5,"lng":-46.6,"speed":90,"fuel":40,"machine_id":"teste","timestamp":1707650000}'
```

resultado esperado:
```bash
status   
------
published
```
obs.: não esqueça de rodar a aplicação do gateway-service

__2. Confirmar se o Json foi realmente enviado ao Kafka:__

```bash
docker exec -it stack-telemetria-kafka-1 kafka-console-consumer --bootstrap-server localhost:9092 --topic telemetry.raw --from-beginning
```

resultado esperado:

```bash
{"lat":-23.5,"lng":-46.6,"speed":90,"fuel":40,"machine_id":"teste","timestamp":1707650000}
```

#### teste processing-service


obs.: não esqueça de rodar a aplicação do processing-service

### 🧩. 5 # InfluxDB: Armazenamento de Logs

Comando utilizado para subir um container de InfluxDB no docker:

```
docker run -d --name influxdb -p 8086:8086 -e DOCKER_INFLUXDB_INIT_MODE=setup -e DOCKER_INFLUXDB_INIT_USERNAME=admin -e DOCKER_INFLUXDB_INIT_PASSWORD=admin123 -e DOCKER_INFLUXDB_INIT_ORG=telemetry-org -e DOCKER_INFLUXDB_INIT_BUCKET=telemetry-bucket -e DOCKER_INFLUXDB_INIT_ADMIN_TOKEN=telemetry-token influxdb:2.7
```
Acesse pelo `localhost:8086` pelo navegador. O InfluxDB já é iniciado automaticamente via docker-compose.

para testar o influxDB, envie novamente um POST para o kafka e execute a seguinte query no InfluxDB - Data Explorer - Query Builder:

```bash
from(bucket: "telemetry-bucket")
  |> range(start: -30d)
```

obs.: A query acima basicamente vai pegar os dados que tem disponível no telemetry-bucket enviados nos últimos 30 dias ao kafka.

Espere por essa mensagem:

```bash
{"lat":-23.5,"lng":-46.6,"speed":90,"fuel":40,"machine_id":"teste","timestamp":1707650000}
```

### 🎲. 6 # Redis, MongoDB e endpoints de consulta

Comandos utilizados para criação de containers de MongoDB e Redis:

```bash
docker run -d --name redis -p 6379:6379 redis:7
```

```bash
docker run -d --name mongo -p 27017:27017 mongo:6
```

__1. Confirmar se o Redis funcionou:__
Ao enviar um Post, exaecute a consulta abaixo.

```bash
curl http://localhost:3001/status/teste
```

Se retornar o último estado da máquina, o Redis está funcionando corretamente.

__2. Log de >80km no mongoDB:__

Para testar o MongoDB, após você enviar um JSON, acesse um terminal e execute consecutivamente os comandos abaixo:

```bash
docker exec -it mongo mongosh
```

```bash
use telemetry
```

```bash
show collections
```

```bash
db.notifications.find().pretty()
```

__3. Endpoints de consulta:__

consulta do endpoint GET /status/:machine_id
```bash
curl http://localhost:3001/status/teste
```

consulta do endpoint GET /history/:machine_id
```bash
curl http://localhost:3001/history/teste
```

### 🌸. 7 # Autores
Nicole Mendes Padovani Gaiotto
