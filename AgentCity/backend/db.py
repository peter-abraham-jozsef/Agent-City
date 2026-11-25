from sqlmodel import SQLModel

class Message(SQLModel):
    role:str
    content:str
class ChatRequest(SQLModel):
    messages:list[Message]

