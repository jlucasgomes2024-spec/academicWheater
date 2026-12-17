# academicWheater

Aplicação web full stack para pesquisar cidades e consultar condições meteorológicas reais usando a API pública Open-Meteo.

> **Antes de entregar:** preencha seu nome completo e matrícula abaixo. Revise o código, execute os testes e confirme que o repositório público está com o nome exato `academicWheater`.

## Identificação do aluno
- Nome completo: João Lucas de Souza Gomes 
- Matrícula: 01920838

## Objetivo
Permitir que o usuário pesquise uma cidade, escolha um dos resultados de localização e visualize temperatura, sensação térmica, umidade relativa, velocidade do vento, condição climática e horário dos dados.

## Tecnologias
- Backend: Node.js + Express
- Frontend: React + Vite
- API externa: Open-Meteo Geocoding API e Forecast API
- Comunicação: HTTP/JSON
- Controle de versão: Git

## Requisitos
- Windows, Linux, macOS ou Termux com suporte a Node.js.
- Node.js 18 ou superior (inclui `fetch` nativo).
- npm (instalado junto com Node.js).
- Git.
- Conexão com a internet.

## Estrutura
```text
academicWheater/
├── README.md
├── LICENSE
├── backend/
│   ├── .gitignore
│   ├── package.json
│   └── src/server.js
└── frontend/
    ├── .gitignore
    ├── package.json
    ├── index.html
    └── src/
        ├── main.jsx
        ├── App.jsx
        └── App.css
```

## Instalação e execução

Abra dois terminais na pasta raiz do projeto.

### 1. Backend
```bash
cd backend
npm install
npm run dev
```
O backend ficará disponível em `http://localhost:3000`.

Teste a saúde da API:
`http://localhost:3000/api/health`

### 2. Frontend
Em outro terminal, na pasta raiz:
```bash
cd frontend
npm install
npm run dev
```
Abra o endereço mostrado pelo Vite, normalmente `http://localhost:5173`.

O frontend utiliza o proxy do Vite para encaminhar `/api` ao backend em `http://localhost:3000`. Não é necessário configurar chave de API.

## Endpoints do backend

- `GET /api/health` — verifica se o servidor está ativo.
- `GET /api/cidades?q=Recife` — pesquisa cidades na Open-Meteo e retorna opções com nome, país, região e coordenadas.
- `GET /api/clima?latitude=-8.05&longitude=-34.9` — consulta o clima para as coordenadas da cidade selecionada.

O frontend não acessa a Open-Meteo diretamente: todas as consultas externas são feitas pelo backend.

## API externa
- Open-Meteo Geocoding API: https://open-meteo.com/en/docs/geocoding-api
- Open-Meteo Weather Forecast API: https://open-meteo.com/en/docs
- Condições de uso: https://open-meteo.com/en/about

A aplicação solicita dados atuais (`current`) em Celsius e km/h. A disponibilidade e os limites de uso dependem das condições da Open-Meteo.

## Portas e endereços
- Backend: `http://localhost:3000`
- Frontend: `http://localhost:5173`
- Proxy do frontend: `/api` → `http://localhost:3000`

## Tratamento de erros
A API valida os parâmetros, informa quando a cidade não é encontrada e trata falhas de comunicação ou respostas inválidas da Open-Meteo. O frontend apresenta mensagens para o usuário.

## Licença
Este projeto está disponibilizado sob a licença MIT. Consulte o arquivo `LICENSE`.
