#!/usr/bin/env python3
"""
User Management Script for Stock Trading Platform
Usage:
  python manage_users.py create <email> <username> <password>
  python manage_users.py reset-password <username> <new_password>
  python manage_users.py list
  python manage_users.py delete <username>
"""

import asyncio
import sys
import bcrypt
from sqlalchemy import select
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import sessionmaker

from models import User, Account, AccountType
from models.database import Base


DATABASE_URL = "sqlite+aiosqlite:///./financials.db"

engine = create_async_engine(DATABASE_URL, echo=False)
async_session = sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)


def get_password_hash(password: str) -> str:
    """Hash a password using bcrypt"""
    salt = bcrypt.gensalt()
    hashed = bcrypt.hashpw(password.encode('utf-8'), salt)
    return hashed.decode('utf-8')


async def create_user(email: str, username: str, password: str, full_name: str = None):
    """Create a new user with a paper trading account"""
    async with async_session() as session:
        # Check if user exists
        result = await session.execute(
            select(User).where(
                (User.email == email) | (User.username == username)
            )
        )
        existing = result.scalar_one_or_none()

        if existing:
            print(f"❌ User with email '{email}' or username '{username}' already exists")
            return False

        # Create user
        user = User(
            email=email,
            username=username,
            hashed_password=get_password_hash(password),
            full_name=full_name or username,
            is_active=True,
            is_verified=True
        )

        session.add(user)
        await session.flush()

        # Create paper trading account
        account = Account(
            user_id=user.id,
            account_type=AccountType.PAPER,
            balance=100000.0,
            buying_power=100000.0,
            cash=100000.0
        )

        session.add(account)
        await session.commit()

        print(f"✅ User created successfully:")
        print(f"   Email: {email}")
        print(f"   Username: {username}")
        print(f"   Account Type: Paper Trading")
        print(f"   Starting Balance: $100,000")
        return True


async def reset_password(username: str, new_password: str):
    """Reset a user's password"""
    async with async_session() as session:
        result = await session.execute(
            select(User).where(User.username == username)
        )
        user = result.scalar_one_or_none()

        if not user:
            print(f"❌ User '{username}' not found")
            return False

        user.hashed_password = get_password_hash(new_password)
        await session.commit()

        print(f"✅ Password updated for user '{username}'")
        return True


async def list_users():
    """List all users"""
    async with async_session() as session:
        result = await session.execute(select(User))
        users = result.scalars().all()

        if not users:
            print("No users found")
            return

        print("\n📋 Users:")
        print("=" * 80)
        for user in users:
            print(f"ID: {user.id}")
            print(f"Username: {user.username}")
            print(f"Email: {user.email}")
            print(f"Full Name: {user.full_name}")
            print(f"Active: {user.is_active}")
            print(f"Verified: {user.is_verified}")
            print(f"Created: {user.created_at}")
            print("-" * 80)


async def delete_user(username: str):
    """Delete a user"""
    async with async_session() as session:
        result = await session.execute(
            select(User).where(User.username == username)
        )
        user = result.scalar_one_or_none()

        if not user:
            print(f"❌ User '{username}' not found")
            return False

        await session.delete(user)
        await session.commit()

        print(f"✅ User '{username}' deleted")
        return True


async def main():
    if len(sys.argv) < 2:
        print(__doc__)
        sys.exit(1)

    command = sys.argv[1]

    if command == "create":
        if len(sys.argv) < 5:
            print("Usage: python manage_users.py create <email> <username> <password> [full_name]")
            sys.exit(1)
        email = sys.argv[2]
        username = sys.argv[3]
        password = sys.argv[4]
        full_name = sys.argv[5] if len(sys.argv) > 5 else None
        await create_user(email, username, password, full_name)

    elif command == "reset-password":
        if len(sys.argv) < 4:
            print("Usage: python manage_users.py reset-password <username> <new_password>")
            sys.exit(1)
        username = sys.argv[2]
        new_password = sys.argv[3]
        await reset_password(username, new_password)

    elif command == "list":
        await list_users()

    elif command == "delete":
        if len(sys.argv) < 3:
            print("Usage: python manage_users.py delete <username>")
            sys.exit(1)
        username = sys.argv[2]
        await delete_user(username)

    else:
        print(f"Unknown command: {command}")
        print(__doc__)
        sys.exit(1)


if __name__ == "__main__":
    asyncio.run(main())
