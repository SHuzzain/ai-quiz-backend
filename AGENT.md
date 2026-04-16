this is folder strcture

backend (current folder)/
│── src/
│   │
│   │── config/                        # App-level configs
│   │   ├── db.ts
│   │   ├── env.ts
│   │   ├── logger.ts
│   │   └── constants.ts
│   │
│   │── database/                      # Sequelize setup
│   │   ├── migrations/
│   │   ├── seeders/
│   │   ├── models/                    # (optional central models)
│   │   └── index.ts
│   │
│   │── modules/                       # 🔥 Feature-based architecture
│   │   ├── auth/
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.service.ts
│   │   │   ├── auth.repository.ts
│   │   │   ├── auth.routes.ts
│   │   │   ├── auth.validation.ts
│   │   │   └── auth.types.ts
│   │   │
│   │   ├── user/
│   │   │   ├── user.controller.ts
│   │   │   ├── user.service.ts
│   │   │   ├── user.repository.ts
│   │   │   ├── user.model.ts
│   │   │   ├── user.routes.ts
│   │   │   ├── user.validation.ts
│   │   │   └── user.types.ts
│   │   
│   │
│   │── integrations/                 # 🔥 3rd-party APIs layer
│   │   ├── ai/
│   │   │   ├── openai.client.ts
│   │   │   ├── gemini.client.ts
│   │   │   ├── ai.factory.ts
│   │   │   └── ai.types.ts
│   │   │
│   │  │   │   │
│   │   └── index.ts
│   │
│   │── middlewares/
│   │   ├── auth.middleware.ts
│   │   ├── role.middleware.ts
│   │   ├── error.middleware.ts
│   │   ├── validation.middleware.ts
│   │   └── rateLimit.middleware.ts
│   │
│   │── routes/
│   │   └── index.ts                 # Combine all module routes
│   │
│   │── utils/
│   │   ├── apiResponse.ts
│   │   ├── asyncHandler.ts
│   │   ├── helpers.ts
│   │   └── pagination.ts
│   │
│   │── interfaces/                  # Global interfaces
│   │   └── common.interface.ts
│   │
│   │── types/                       # Global types
│   │   └── common.types.ts
│   │
│   │── jobs/                        # 🔥 Background jobs (AI, emails)
│   │   ├── queue.ts
│   │   ├── ai.job.ts
│   │   └── email.job.ts
│   │
│   │── app.ts                       # Express config
│   │── server.ts                    # Entry point
│
│── tests/
│
│── .env
│── .sequelizerc
│── tsconfig.json
│── package.json
│── README.md