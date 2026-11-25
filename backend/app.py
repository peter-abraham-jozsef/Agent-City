import os
import httpx
from fastapi import FastAPI,HTTPException
from backend.db import ChatRequest
app=FastAPI()

@app.post("/api/chat")
async def chat(req:ChatRequest):
    key=os.environ.get("DEEPSEEK_API_KEY")
    if not key:
        raise HTTPException(500,"DEEPSEEK_API_KEY not set")
    async with httpx.AsyncClient(timeout=60) as client:
        r=await client.post(
            "https://api.deepseek.com/chat/completions",
            headers={"Authorisation":f"Bearer {key}"},
            json={
                "model":"deepseek-flash",
                "messages":[m.model_dump() for m in req.messages],
            },
        )
    if r.status_code !=200:
        raise HTTPException(r.status_code,r.text)
    
    return {"text": r.json()["choices"][0]["message"]["content"]}