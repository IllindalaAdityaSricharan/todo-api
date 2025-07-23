from datetime import datetime
from typing import Optional
from bson import ObjectId
from pymongo.errors import DuplicateKeyError
from ..core.database import get_database
from ..core.security import get_password_hash, verify_password
from ..models.user import User
from ..schemas.user import UserCreate, UserUpdate

class UserService:
    def __init__(self):
        self.collection_name = "users"

    async def create_user(self, user_data: UserCreate) -> Optional[User]:
        """Create a new user"""
        db = await get_database()
        
        # Hash the password
        hashed_password = get_password_hash(user_data.password)
        
        # Create user document
        user_dict = {
            "username": user_data.username,
            "email": user_data.email,
            "full_name": user_data.full_name,
            "hashed_password": hashed_password,
            "is_active": True,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        }
        
        try:
            result = await db[self.collection_name].insert_one(user_dict)
            user_dict["_id"] = result.inserted_id
            return User(**user_dict)
        except DuplicateKeyError:
            return None

    async def get_user_by_username(self, username: str) -> Optional[User]:
        """Get user by username"""
        db = await get_database()
        user_doc = await db[self.collection_name].find_one({"username": username})
        if user_doc:
            return User(**user_doc)
        return None

    async def get_user_by_email(self, email: str) -> Optional[User]:
        """Get user by email"""
        db = await get_database()
        user_doc = await db[self.collection_name].find_one({"email": email})
        if user_doc:
            return User(**user_doc)
        return None

    async def get_user_by_id(self, user_id: str) -> Optional[User]:
        """Get user by ID"""
        db = await get_database()
        if not ObjectId.is_valid(user_id):
            return None
        
        user_doc = await db[self.collection_name].find_one({"_id": ObjectId(user_id)})
        if user_doc:
            return User(**user_doc)
        return None

    async def authenticate_user(self, username: str, password: str) -> Optional[User]:
        """Authenticate user with username and password"""
        user = await self.get_user_by_username(username)
        if not user:
            return None
        if not verify_password(password, user.hashed_password):
            return None
        return user

    async def update_user(self, user_id: str, user_data: UserUpdate) -> Optional[User]:
        """Update user information"""
        db = await get_database()
        if not ObjectId.is_valid(user_id):
            return None

        update_data = {k: v for k, v in user_data.dict().items() if v is not None}
        if not update_data:
            return await self.get_user_by_id(user_id)

        update_data["updated_at"] = datetime.utcnow()

        try:
            result = await db[self.collection_name].update_one(
                {"_id": ObjectId(user_id)},
                {"$set": update_data}
            )
            if result.modified_count:
                return await self.get_user_by_id(user_id)
        except DuplicateKeyError:
            pass
        
        return None

    async def delete_user(self, user_id: str) -> bool:
        """Delete user"""
        db = await get_database()
        if not ObjectId.is_valid(user_id):
            return False

        result = await db[self.collection_name].delete_one({"_id": ObjectId(user_id)})
        return result.deleted_count > 0

user_service = UserService()
