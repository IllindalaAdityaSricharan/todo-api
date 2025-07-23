from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, Field
from ..models.todo import Priority

class TodoBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    description: Optional[str] = Field(None, max_length=1000)
    priority: Priority = Priority.MEDIUM
    due_date: Optional[datetime] = None

class TodoCreate(TodoBase):
    pass

class TodoUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=200)
    description: Optional[str] = Field(None, max_length=1000)
    completed: Optional[bool] = None
    priority: Optional[Priority] = None
    due_date: Optional[datetime] = None

class TodoInDB(TodoBase):
    id: str
    completed: bool
    user_id: str
    created_at: datetime
    updated_at: datetime
    completed_at: Optional[datetime] = None

class Todo(TodoInDB):
    pass

class TodoList(BaseModel):
    todos: List[Todo]
    total: int
    page: int
    size: int
    pages: int

class TodoStats(BaseModel):
    total: int
    completed: int
    pending: int
    overdue: int
    by_priority: dict
