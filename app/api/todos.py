from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query
from ..services.todo_service import todo_service
from ..schemas.todo import TodoCreate, TodoUpdate, Todo, TodoList, TodoStats
from ..models.todo import Priority
from ..models.user import User
from ..utils.dependencies import get_current_active_user

router = APIRouter()

@router.post("/", response_model=Todo, status_code=status.HTTP_201_CREATED)
async def create_todo(
    todo_data: TodoCreate,
    current_user: User = Depends(get_current_active_user)
):
    """Create a new todo"""
    todo = await todo_service.create_todo(str(current_user.id), todo_data)
    return Todo(
        id=str(todo.id),
        title=todo.title,
        description=todo.description,
        completed=todo.completed,
        priority=todo.priority,
        due_date=todo.due_date,
        user_id=str(todo.user_id),
        created_at=todo.created_at,
        updated_at=todo.updated_at,
        completed_at=todo.completed_at
    )

@router.get("/", response_model=TodoList)
async def get_todos(
    skip: int = Query(0, ge=0, description="Number of todos to skip"),
    limit: int = Query(10, ge=1, le=100, description="Number of todos to return"),
    completed: Optional[bool] = Query(None, description="Filter by completion status"),
    priority: Optional[Priority] = Query(None, description="Filter by priority"),
    search: Optional[str] = Query(None, description="Search in title and description"),
    current_user: User = Depends(get_current_active_user)
):
    """Get user's todos with filtering and pagination"""
    return await todo_service.get_user_todos(
        user_id=str(current_user.id),
        skip=skip,
        limit=limit,
        completed=completed,
        priority=priority,
        search=search
    )

@router.get("/stats", response_model=TodoStats)
async def get_todo_stats(current_user: User = Depends(get_current_active_user)):
    """Get todo statistics for the current user"""
    return await todo_service.get_todo_stats(str(current_user.id))

@router.get("/{todo_id}", response_model=Todo)
async def get_todo(
    todo_id: str,
    current_user: User = Depends(get_current_active_user)
):
    """Get a specific todo by ID"""
    todo = await todo_service.get_todo_by_id(todo_id, str(current_user.id))
    if not todo:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Todo not found"
        )
    
    return Todo(
        id=str(todo.id),
        title=todo.title,
        description=todo.description,
        completed=todo.completed,
        priority=todo.priority,
        due_date=todo.due_date,
        user_id=str(todo.user_id),
        created_at=todo.created_at,
        updated_at=todo.updated_at,
        completed_at=todo.completed_at
    )

@router.put("/{todo_id}", response_model=Todo)
async def update_todo(
    todo_id: str,
    todo_data: TodoUpdate,
    current_user: User = Depends(get_current_active_user)
):
    """Update a todo"""
    todo = await todo_service.update_todo(todo_id, str(current_user.id), todo_data)
    if not todo:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Todo not found"
        )
    
    return Todo(
        id=str(todo.id),
        title=todo.title,
        description=todo.description,
        completed=todo.completed,
        priority=todo.priority,
        due_date=todo.due_date,
        user_id=str(todo.user_id),
        created_at=todo.created_at,
        updated_at=todo.updated_at,
        completed_at=todo.completed_at
    )

@router.delete("/{todo_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_todo(
    todo_id: str,
    current_user: User = Depends(get_current_active_user)
):
    """Delete a todo"""
    success = await todo_service.delete_todo(todo_id, str(current_user.id))
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Todo not found"
        )

@router.patch("/{todo_id}/complete", response_model=Todo)
async def mark_todo_complete(
    todo_id: str,
    current_user: User = Depends(get_current_active_user)
):
    """Mark a todo as completed"""
    todo = await todo_service.mark_todo_complete(todo_id, str(current_user.id))
    if not todo:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Todo not found"
        )
    
    return Todo(
        id=str(todo.id),
        title=todo.title,
        description=todo.description,
        completed=todo.completed,
        priority=todo.priority,
        due_date=todo.due_date,
        user_id=str(todo.user_id),
        created_at=todo.created_at,
        updated_at=todo.updated_at,
        completed_at=todo.completed_at
    )

@router.patch("/{todo_id}/incomplete", response_model=Todo)
async def mark_todo_incomplete(
    todo_id: str,
    current_user: User = Depends(get_current_active_user)
):
    """Mark a todo as incomplete"""
    todo = await todo_service.mark_todo_incomplete(todo_id, str(current_user.id))
    if not todo:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Todo not found"
        )
    
    return Todo(
        id=str(todo.id),
        title=todo.title,
        description=todo.description,
        completed=todo.completed,
        priority=todo.priority,
        due_date=todo.due_date,
        user_id=str(todo.user_id),
        created_at=todo.created_at,
        updated_at=todo.updated_at,
        completed_at=todo.completed_at
    )
