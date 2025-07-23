from datetime import datetime
from typing import List, Optional, Dict, Any
from bson import ObjectId
from ..core.database import get_database
from ..models.todo import Todo, Priority
from ..schemas.todo import TodoCreate, TodoUpdate, TodoList, TodoStats
import math

class TodoService:
    def __init__(self):
        self.collection_name = "todos"

    async def create_todo(self, user_id: str, todo_data: TodoCreate) -> Optional[Todo]:
        """Create a new todo"""
        db = await get_database()
        
        todo_dict = {
            "title": todo_data.title,
            "description": todo_data.description,
            "completed": False,
            "priority": todo_data.priority,
            "due_date": todo_data.due_date,
            "user_id": ObjectId(user_id),
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow(),
            "completed_at": None
        }
        
        result = await db[self.collection_name].insert_one(todo_dict)
        todo_dict["_id"] = result.inserted_id
        return Todo(**todo_dict)

    async def get_todo_by_id(self, todo_id: str, user_id: str) -> Optional[Todo]:
        """Get todo by ID for a specific user"""
        db = await get_database()
        if not ObjectId.is_valid(todo_id):
            return None
        
        todo_doc = await db[self.collection_name].find_one({
            "_id": ObjectId(todo_id),
            "user_id": ObjectId(user_id)
        })
        
        if todo_doc:
            return Todo(**todo_doc)
        return None

    async def get_user_todos(
        self, 
        user_id: str, 
        skip: int = 0, 
        limit: int = 10,
        completed: Optional[bool] = None,
        priority: Optional[Priority] = None,
        search: Optional[str] = None
    ) -> TodoList:
        """Get paginated todos for a user with filters"""
        db = await get_database()
        
        # Build query filter
        query = {"user_id": ObjectId(user_id)}
        
        if completed is not None:
            query["completed"] = completed
            
        if priority is not None:
            query["priority"] = priority
            
        if search:
            query["$or"] = [
                {"title": {"$regex": search, "$options": "i"}},
                {"description": {"$regex": search, "$options": "i"}}
            ]
        
        # Get total count
        total = await db[self.collection_name].count_documents(query)
        
        # Get paginated results
        cursor = db[self.collection_name].find(query)\
            .sort("created_at", -1)\
            .skip(skip)\
            .limit(limit)
        
        todos = []
        async for todo_doc in cursor:
            todos.append(Todo(**todo_doc))
        
        pages = math.ceil(total / limit) if limit > 0 else 1
        page = (skip // limit) + 1 if limit > 0 else 1
        
        return TodoList(
            todos=todos,
            total=total,
            page=page,
            size=len(todos),
            pages=pages
        )

    async def update_todo(self, todo_id: str, user_id: str, todo_data: TodoUpdate) -> Optional[Todo]:
        """Update a todo"""
        db = await get_database()
        if not ObjectId.is_valid(todo_id):
            return None

        update_data = {k: v for k, v in todo_data.dict().items() if v is not None}
        if not update_data:
            return await self.get_todo_by_id(todo_id, user_id)

        update_data["updated_at"] = datetime.utcnow()
        
        # Set completed_at when marking as completed
        if "completed" in update_data and update_data["completed"]:
            update_data["completed_at"] = datetime.utcnow()
        elif "completed" in update_data and not update_data["completed"]:
            update_data["completed_at"] = None

        result = await db[self.collection_name].update_one(
            {"_id": ObjectId(todo_id), "user_id": ObjectId(user_id)},
            {"$set": update_data}
        )
        
        if result.modified_count:
            return await self.get_todo_by_id(todo_id, user_id)
        return None

    async def delete_todo(self, todo_id: str, user_id: str) -> bool:
        """Delete a todo"""
        db = await get_database()
        if not ObjectId.is_valid(todo_id):
            return False

        result = await db[self.collection_name].delete_one({
            "_id": ObjectId(todo_id),
            "user_id": ObjectId(user_id)
        })
        return result.deleted_count > 0

    async def get_todo_stats(self, user_id: str) -> TodoStats:
        """Get todo statistics for a user"""
        db = await get_database()
        
        pipeline = [
            {"$match": {"user_id": ObjectId(user_id)}},
            {
                "$group": {
                    "_id": None,
                    "total": {"$sum": 1},
                    "completed": {"$sum": {"$cond": ["$completed", 1, 0]}},
                    "overdue": {
                        "$sum": {
                            "$cond": [
                                {
                                    "$and": [
                                        {"$ne": ["$due_date", None]},
                                        {"$lt": ["$due_date", datetime.utcnow()]},
                                        {"$eq": ["$completed", False]}
                                    ]
                                },
                                1,
                                0
                            ]
                        }
                    }
                }
            }
        ]
        
        result = await db[self.collection_name].aggregate(pipeline).to_list(1)
        stats = result[0] if result else {"total": 0, "completed": 0, "overdue": 0}
        
        # Get priority breakdown
        priority_pipeline = [
            {"$match": {"user_id": ObjectId(user_id)}},
            {"$group": {"_id": "$priority", "count": {"$sum": 1}}}
        ]
        
        priority_results = await db[self.collection_name].aggregate(priority_pipeline).to_list(None)
        by_priority = {item["_id"]: item["count"] for item in priority_results}
        
        return TodoStats(
            total=stats["total"],
            completed=stats["completed"],
            pending=stats["total"] - stats["completed"],
            overdue=stats["overdue"],
            by_priority=by_priority
        )

    async def mark_todo_complete(self, todo_id: str, user_id: str) -> Optional[Todo]:
        """Mark a todo as completed"""
        return await self.update_todo(
            todo_id, 
            user_id, 
            TodoUpdate(completed=True)
        )

    async def mark_todo_incomplete(self, todo_id: str, user_id: str) -> Optional[Todo]:
        """Mark a todo as incomplete"""
        return await self.update_todo(
            todo_id, 
            user_id, 
            TodoUpdate(completed=False)
        )

todo_service = TodoService()
