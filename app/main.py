from fastapi import FastAPI
from routers.jokes import router as jokes_router
from routers.diax import router as diax_router

app = FastAPI(
    openapi_tags=[        
        {
            "name": "Diax",
            "description": "Integracje i operacje Diax"
        },
        {
            "name": "Joke-area",
            "description": "Operacje na wiadomościach i członkach"
        },
    ]
)

app.include_router(jokes_router)
app.include_router(diax_router)