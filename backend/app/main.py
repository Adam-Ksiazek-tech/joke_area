from fastapi import FastAPI
from routers.jokes import router as jokes_router
from routers.diax import router as diax_router
from routers.lucky_diax import router as lucky_diax_router

from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    openapi_tags=[        
        {
            "name": "Diax",
            "description": "Integracje i operacje Diax"
        },        
        {
            "name": "Lucky-Diax",
            "description": "Konkurs Lucky Diax"
        },
        {
            "name": "Joke-area",
            "description": "Operacje na wiadomościach i członkach"
        },
    ]
)

app.include_router(jokes_router)
app.include_router(diax_router)
app.include_router(lucky_diax_router)

origins = [
    "http://joke_frontend:3002",
    "http://localhost:3002",
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,      # skąd requesty są dozwolone
    allow_credentials=True,
    allow_methods=["*"],        # GET, POST itd.
    allow_headers=["*"],        # nagłówki
)