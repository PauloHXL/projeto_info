## Projeto Veiculos

Aplicacao full stack composta por:

- **Backend (NestJS + TypeORM + PostgreSQL)** com CRUD completo de veiculos e emissao de eventos via Kafka.
- **Microservico de processamento** (NestJS) para consumir o topico `vehicle.events`.
- **Frontend (Angular 16)** exibindo os dados via endpoints REST.
- **Infraestrutura Docker** com PostgreSQL, Kafka/Zookeeper, backend, microservico e frontend.

### Estrutura

```
backend/            -> API NestJS + Jest
vehicle-processor/  -> Microservico NestJS com Kafka
frontend/           -> Angular 16
docker-compose.yml  -> Orquestracao completa
```

### Execucao local (sem Docker)

1. **Backend**

   ```bash
   cd backend
   npm install
   npm run start:dev
   ```

2. **Microservico**

   ```bash
   cd vehicle-processor
   npm install
   npm run start:dev
   ```

3. **Frontend**

   ```bash
   cd frontend
   npm install
   npm start
   ```

Configure suas variaveis de ambiente usando os arquivos `.env.example` como referencia.

### Execucao com Docker

```bash
docker-compose up --build
```

- Backend REST: http://localhost:3000/vehicles
- Frontend: http://localhost:4200
- PostgreSQL: localhost:5432
- Kafka interno: `kafka:9092` (porta 9094 exposta no host)

### Testes

- Backend API: `cd backend && npm run test`
- Microservico: `cd vehicle-processor && npm run test`
- Frontend: `cd frontend && npx ng test --watch=false --browsers=ChromeHeadless --progress=false`

### Endpoints principais

```
GET    /vehicles
GET    /vehicles/:id
POST   /vehicles
PATCH  /vehicles/:id
DELETE /vehicles/:id
GET    /health
```

Cada operacao de criacao, atualizacao ou remocao envia eventos Kafka (`vehicle.events`) que sao processados pelo microservico `vehicle-processor`.

### Infraestrutura

Todo o ambiente e orquestrado via Docker Compose, permitindo subir banco, mensageria e os dois aplicativos com um unico comando. Os servicos conversam em rede interna padrao e apenas as portas essenciais sao expostas ao host.

#### Servicos Docker

- **postgres (vehicles-postgres)**: banco PostgreSQL 15, credenciais padrao `postgres/postgres`, banco `vehicles`. Persistencia mantida no volume `postgres_data`. Healthcheck garante disponibilidade antes de liberar o backend.
- **zookeeper (vehicles-zookeeper)**: coordena o cluster Kafka usando a imagem `confluentinc/cp-zookeeper:7.6.1`.
- **kafka (vehicles-kafka)**: broker Kafka unico (`confluentinc/cp-kafka:7.6.1`) ouvindo internamente em `kafka:9092` e expondo `9094` para testes externos. Depende do Zookeeper.
- **backend (vehicles-backend)**: API NestJS construida a partir do Dockerfile local. Recebe configuracoes via variaveis (`DATABASE_*`, `KAFKA_*`) e publica eventos no topico `vehicle.events`. Porta 3000 exposta para o host.
- **vehicle-processor**: microservico NestJS configurado como consumidor Kafka (grupo `vehicle-processor-group`). Processa e registra cada evento recebido.
- **frontend (vehicles-frontend)**: build Angular servido por Nginx (porta 80 exposta como 4200 no host) e configurado para consumir `http://backend:3000` internamente.

#### Redes, volumes e variaveis

- Compose utiliza a rede padrao bridge, permitindo que os servicos alcancem-se pelos nomes (`postgres`, `kafka`, `backend` etc.).
- O volume `postgres_data` armazena os dados do banco para preservar registros entre reinicios.
- Arquivos `.env.example` em `backend/` e `vehicle-processor/` documentam as variaveis de ambiente aceitas. Durante o build, Compose injeta os valores diretamente no bloco `environment`.

#### Fluxo operacional

1. Ao subir o Compose, PostgreSQL e Kafka sao inicializados antes dos servicos dependentes.
2. O backend aplica migrations via TypeORM (com `synchronize: true`) e publica eventos Kafka apos cada escrita.
3. O `vehicle-processor` se conecta ao broker e consome o topico `vehicle.events`, registrando logs.
4. O frontend acessa o backend pela porta 3000 (tanto no Docker quanto no modo local) para prover CRUD completo.

```mermaid
sequenceDiagram
    participant User as Usuario/Browser
    participant FE as Frontend (Angular + Nginx)
    participant API as Backend API (NestJS)
    participant DB as PostgreSQL
    participant Kafka as Kafka Broker
    participant Proc as Vehicle Processor
    participant ZK as Zookeeper

    User->>FE: GET http://localhost:4200
    FE-->>User: HTML/JS/CSS

    User->>FE: CRUD (listar/criar/editar/excluir)
    FE->>API: Requisicoes REST /vehicles
    API->>DB: SELECT/INSERT/UPDATE/DELETE
    DB-->>API: Persistencia

    alt Operacao de escrita
        API->>Kafka: Evento vehicle.*
        Kafka--)ZK: Coordenacao de cluster
        Kafka-->>Proc: Entrega vehicle.events
        Proc-->>Proc: processVehicleEvent (stats/log)
    end

    API-->>FE: Respostas HTTP
    FE-->>User: Atualiza UI
```
